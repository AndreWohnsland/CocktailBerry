import type React from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FaCheck, FaRegSquare } from 'react-icons/fa';
import { FaScaleUnbalanced } from 'react-icons/fa6';
import { readScale, tareScale } from '../../../api/scale';
import type { HandAddMeasure as HandAddItem } from '../../../types/models';
import Button from '../../common/Button';

// the completion view (all-done and/or message) always auto-closes after this, regardless of what it shows
const COMPLETION_LINGER_MS = 10_000;
const SCALE_POLL_MS = 250;
// while the user is actively resolving hand-adds, close on walk-away; longer when the scale is involved
const MEASURE_WALKAWAY_MS = 120_000;
const MANUAL_WALKAWAY_MS = 60_000;

interface PreparationFinalizeProps {
  handAdds: HandAddItem[];
  onFinish: () => void;
  /** Called once every hand-add is resolved; the caller then shows the success check beside the name. */
  onAllResolved?: () => void;
  /** Optional extra info (e.g. payment balance), already newline->br converted; shown in the completion view. */
  message?: string | null;
  /** False when the preparation was cancelled or failed; the completion view then shows no check. */
  succeeded?: boolean;
  /** Experimental-maker display scaling for ml amounts (visual only); defaults to no scaling. */
  expFactor?: number;
  expUnit?: string;
}

// one width for every row action, so the column lines up whatever state a row is in
const ACTION_CLASS = 'w-32 shrink-0';

const AddedMarker: React.FC = () => {
  const { t } = useTranslation();
  return (
    <span
      className={`${ACTION_CLASS} min-h-action flex items-center justify-center gap-1.5 font-bold text-secondary-text`}
    >
      <FaCheck aria-hidden size={16} className='pop-in' />
      {t('cocktails.handAdd.added')}
    </span>
  );
};

interface HandAddRowProps {
  name: string;
  amount: string;
  isDone: boolean;
  /** Live reading while this row is on the scale. */
  weighing?: { grams: number; target: number };
  action: React.ReactNode;
}

const HandAddRow: React.FC<HandAddRowProps> = ({ name, amount, isDone, weighing, action }) => (
  <li
    className={`min-h-16 sm:min-h-18 flex items-center gap-3 rounded-xl border bg-surface py-2 pr-2 pl-3.5 ${weighing ? 'border-primary' : ''}`}
  >
    {weighing ? (
      <div className='grow min-w-0 flex flex-col gap-1.5'>
        <div className='flex items-baseline justify-between gap-2'>
          <span className='text-label font-bold truncate'>{name}</span>
          <span className='text-label font-bold text-secondary-text whitespace-nowrap'>
            {Math.round(weighing.grams)} / {weighing.target} g
          </span>
        </div>
        <div aria-hidden className='h-2.5 rounded-full bg-track overflow-hidden'>
          <div
            className='h-full rounded-full bg-primary'
            style={{ width: `${Math.max(0, Math.min(100, (weighing.grams / weighing.target) * 100))}%` }}
          />
        </div>
      </div>
    ) : (
      <div className={`grow min-w-0 flex flex-col gap-0.5 ${isDone ? 'text-muted line-through' : ''}`}>
        <span className='text-label font-bold'>{name}</span>
        <span className={`text-caption ${isDone ? '' : 'font-bold text-secondary-text'}`}>{amount}</span>
      </div>
    )}
    {isDone ? <AddedMarker /> : action}
  </li>
);

/**
 * Post-preparation completion view. Owns the whole terminal display for a finished cocktail:
 *
 * - With hand-adds: weighable rows get a weigh button + live weight, by-hand rows get a confirm
 *   button, and rows resolve in any order (walk-away safety timeout while measuring). Once all rows
 *   resolve, the completion view shows ("all done" + the optional message below it).
 * - Without hand-adds: the completion view renders directly (just the message).
 *
 * The completion view always auto-closes after COMPLETION_LINGER_MS; the modal-footer Finish closes
 * sooner. Rendered by ProgressModal only when there is a message and/or hand-adds.
 */
const PreparationFinalize: React.FC<PreparationFinalizeProps> = ({
  handAdds,
  onFinish,
  onAllResolved,
  message = null,
  succeeded = true,
  expFactor = 1,
  expUnit = 'ml',
}) => {
  const { t } = useTranslation();
  const [doneIndices, setDoneIndices] = useState<Set<number>>(new Set());
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [grams, setGrams] = useState(0);
  const finishedRef = useRef(false);
  // ref so the timeout effects don't resubscribe each render (onFinish is a fresh closure)
  const onFinishRef = useRef(onFinish);
  onFinishRef.current = onFinish;
  const onAllResolvedRef = useRef(onAllResolved);
  onAllResolvedRef.current = onAllResolved;

  // display only: ml is scaled by the experimental maker factor/unit; the measure math uses raw ml
  const formatAmount = (amountMl: number, unit: string): string => {
    const isMl = unit === 'ml';
    const value = isMl ? amountMl * expFactor : amountMl;
    const displayUnit = isMl ? expUnit : unit;
    const threshold = isMl ? 8 : 0;
    const rounded = value >= threshold ? Math.round(value) : Math.round(value * 10) / 10;
    return `${rounded} ${displayUnit}`;
  };

  const measurableIndices = handAdds.map((ha, i) => (ha.measurable ? i : -1)).filter((i) => i >= 0);
  const manualIndices = handAdds.map((ha, i) => (ha.measurable ? -1 : i)).filter((i) => i >= 0);
  const pendingMeasurable = measurableIndices.filter((i) => !doneIndices.has(i));
  const pendingManual = manualIndices.filter((i) => !doneIndices.has(i));
  const hasMeasurable = measurableIndices.length > 0;
  // all hand-adds resolved → ready to show the completion view
  const allResolved =
    activeIndex === null && handAdds.length > 0 && pendingMeasurable.length === 0 && pendingManual.length === 0;
  // completion view: either there were no hand-adds (message-only), or every row is resolved
  const inCompletion = handAdds.length === 0 || allResolved;

  const triggerFinish = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    onFinishRef.current();
  }, []);

  // completion view auto-closes after a uniform linger (covers all-done, all-done+message, message-only)
  useEffect(() => {
    if (!inCompletion) return;
    onAllResolvedRef.current?.();
    const id = setTimeout(triggerFinish, COMPLETION_LINGER_MS);
    return () => clearTimeout(id);
  }, [inCompletion, triggerFinish]);

  // walk-away safety while still resolving hand-adds (interactive phase only)
  useEffect(() => {
    if (handAdds.length === 0 || allResolved) return;
    const id = setTimeout(triggerFinish, hasMeasurable ? MEASURE_WALKAWAY_MS : MANUAL_WALKAWAY_MS);
    return () => clearTimeout(id);
  }, [handAdds.length, allResolved, hasMeasurable, triggerFinish]);

  // poll the scale while a measurement is active
  useEffect(() => {
    if (activeIndex === null) return;
    const active = handAdds[activeIndex];
    if (!active) return;
    const target = active.amount;
    let cancelled = false;
    const id = setInterval(async () => {
      let current: number;
      try {
        current = (await readScale()).data;
      } catch {
        return;
      }
      if (cancelled) return;
      setGrams(current);
      if (target > 0 && current >= target) {
        setDoneIndices((prev) => new Set(prev).add(activeIndex));
        setActiveIndex(null);
        setGrams(0);
      }
    }, SCALE_POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, [activeIndex, handAdds]);

  const startMeasure = async (index: number) => {
    if (activeIndex !== null) return;
    try {
      await tareScale();
    } catch {
      return;
    }
    setGrams(0);
    setActiveIndex(index);
  };

  const cancelMeasure = () => {
    setActiveIndex(null);
    setGrams(0);
  };

  const confirmManual = (index: number) => {
    setDoneIndices((prev) => new Set(prev).add(index));
  };

  return (
    // the Finish button is rendered by ProgressModal, not here
    <div className='w-full'>
      {inCompletion ? (
        // plain block flow, so the check and the texts follow the alignment of the surrounding layout
        <div className='space-y-4'>
          {/* after hand-adds the caller shows the check beside the name, where the thumbnail layout has room for it */}
          {succeeded && handAdds.length === 0 && (
            <span className='pop-in inline-flex size-14 items-center justify-center rounded-full bg-secondary text-on-secondary'>
              <FaCheck aria-hidden size={26} />
            </span>
          )}
          {handAdds.length > 0 && <p className='text-label'>{t('cocktails.handAdd.allDone')}</p>}
          {message && (
            <p
              className='text-label'
              // biome-ignore lint/security/noDangerouslySetInnerHtml: it is from our backend, so its okay for now
              dangerouslySetInnerHTML={{ __html: message }}
            />
          )}
        </div>
      ) : (
        <>
          <p className='text-muted mb-4'>{t('cocktails.handAdd.intro')}</p>
          <ul className='flex flex-col gap-2 sm:gap-2.5'>
            {measurableIndices.map((i) => {
              const ha = handAdds[i];
              const isActive = activeIndex === i;
              return (
                <HandAddRow
                  key={`m-${ha.name}-${i}`}
                  name={ha.name}
                  amount={formatAmount(ha.amount, ha.unit)}
                  isDone={doneIndices.has(i)}
                  weighing={isActive ? { grams, target: ha.amount } : undefined}
                  action={
                    isActive ? (
                      <Button
                        label={t('cocktails.handAdd.stop')}
                        style='danger'
                        className={ACTION_CLASS}
                        onClick={cancelMeasure}
                      />
                    ) : (
                      <Button
                        icon={FaScaleUnbalanced}
                        label={t('cocktails.handAdd.weigh')}
                        filled
                        className={ACTION_CLASS}
                        onClick={() => startMeasure(i)}
                        disabled={activeIndex !== null}
                      />
                    )
                  }
                />
              );
            })}
            {manualIndices.map((i) => {
              const ha = handAdds[i];
              return (
                <HandAddRow
                  key={`t-${ha.name}-${i}`}
                  name={ha.name}
                  amount={formatAmount(ha.amount, ha.unit)}
                  isDone={doneIndices.has(i)}
                  action={
                    <Button
                      icon={FaRegSquare}
                      label={t('cocktails.handAdd.done')}
                      className={ACTION_CLASS}
                      onClick={() => confirmManual(i)}
                    />
                  }
                />
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
};

export default PreparationFinalize;
