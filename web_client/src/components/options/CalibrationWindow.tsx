import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { calibrateBottle, updateBottleConfig } from '../../api/bottles';
import { updateIngredient, useIngredients } from '../../api/ingredients';
import { readScale, tareScale, useScaleStatus } from '../../api/scale';
import { useConfig } from '../../providers/ConfigProvider';
import type { Ingredient } from '../../types/models';
import { executeAndShow } from '../../utils';
import Button from '../common/Button';
import DropDown from '../common/DropDown';
import Field from '../common/Field';
import ItemCard from '../common/ItemCard';
import NumberInput from '../common/NumberInput';
import ProgressModal from '../common/ProgressModal';
import StepperControl from '../common/StepperControl';
import Switch from '../common/Switch';

const MAX_DEVIATION_FACTOR = 20;

type CalibrationStep = 'target' | 'measure';

const CalibrationWindow = () => {
  const [step, setStep] = useState<CalibrationStep>('target');
  const [channel, setChannel] = useState(1);
  const [amount, setAmount] = useState(10);
  const [targetVolume, setTargetVolume] = useState(0);
  const [measuredVolume, setMeasuredVolume] = useState(0);
  const [selectedIngredientId, setSelectedIngredientId] = useState<string>('');
  const [scaleAssist, setScaleAssist] = useState(true);
  const [isProgressModalOpen, setIsProgressModalOpen] = useState(false);
  const [pendingAmount, setPendingAmount] = useState(0);
  const [pendingPump, setPendingPump] = useState(1);
  const { config, refetchConfig } = useConfig();
  const { data: ingredients = [], refetch: refetchIngredients } = useIngredients(false);
  const { data: scaleStatus } = useScaleStatus();
  const { t } = useTranslation();

  const hasScale = scaleStatus?.data ?? false;

  const currentFlow = config?.PUMP_CONFIG?.[channel - 1]?.volume_flow || 0;
  const selectedIngredient: Ingredient | null =
    ingredients.find((i) => i.id.toString() === selectedIngredientId) ?? null;

  const calculateDeviationFactor = (): number | null => {
    const measured = measuredVolume;
    if (!measured || measured <= 0 || targetVolume <= 0) {
      return null;
    }

    const deviationFactor = measured / targetVolume;
    if (deviationFactor > MAX_DEVIATION_FACTOR || deviationFactor < 1 / MAX_DEVIATION_FACTOR) {
      return null;
    }

    return deviationFactor;
  };

  const deviationFactor = calculateDeviationFactor();
  const newFlow = deviationFactor ? Math.round(currentFlow * deviationFactor * 10) / 10 : null;
  const newPumpSpeed = deviationFactor ? Math.round(100 * deviationFactor) : null;

  const isIngredientCalibration = selectedIngredientId !== '';
  const hasValidCalibration = isIngredientCalibration ? newPumpSpeed !== null : newFlow !== null;

  const getCalibrationMessage = () => {
    if (isIngredientCalibration) {
      if (newPumpSpeed) return t('calibration.newPumpSpeed', { speed: newPumpSpeed });
      if (measuredVolume) return t('calibration.deviationTooLarge');
      return t('calibration.enterMeasuredAmount');
    }
    if (newFlow) return t('calibration.newVolumeFlow', { flow: newFlow });
    if (measuredVolume) return t('calibration.deviationTooLarge');
    return t('calibration.enterMeasuredAmount');
  };

  const ingredientDropdownOptions = [
    { value: '', label: '-' },
    ...[...ingredients]
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((i) => ({ value: i.id.toString(), label: i.name })),
  ];

  const handleStartPumping = async () => {
    // first spend of a session tares the scale, so multiple spends accumulate on it
    if (hasScale && scaleAssist && targetVolume === 0) {
      const tared = await executeAndShow(() => tareScale(5));
      if (!tared) return;
    }
    const success = await executeAndShow(() => calibrateBottle(channel, amount));
    if (!success) return;
    setPendingAmount(amount);
    setPendingPump(channel);
    setIsProgressModalOpen(true);
  };

  const handleProgressClose = (status: string) => {
    setIsProgressModalOpen(false);
    if (status === 'FINISHED') {
      setTargetVolume((prev) => prev + pendingAmount);
    }
    setPendingAmount(0);
  };

  const handleNext = () => {
    setStep('measure');
  };

  const handleReadScale = async () => {
    const result = await readScale();
    setMeasuredVolume(result.data);
  };

  const handleContinuePumping = () => {
    setStep('target');
  };

  const handleApplyNewFlow = async () => {
    if (newFlow === null) return;

    await executeAndShow(() => updateBottleConfig(channel, newFlow));
    await refetchConfig();
    handleReset();
  };

  const handleApplyIngredientPumpSpeed = async () => {
    if (newPumpSpeed === null || !selectedIngredient) return;

    await executeAndShow(() =>
      updateIngredient({
        id: selectedIngredient.id,
        name: selectedIngredient.name,
        alcohol: selectedIngredient.alcohol,
        bottle_volume: selectedIngredient.bottle_volume,
        fill_level: selectedIngredient.fill_level,
        cost: selectedIngredient.cost,
        pump_speed: newPumpSpeed,
        hand: selectedIngredient.hand,
        unit: selectedIngredient.unit,
        disallow_pump_back: selectedIngredient.disallow_pump_back,
      }),
    );
    await refetchIngredients();
    handleReset();
  };

  const handleApplyCalibration = async () => {
    if (isIngredientCalibration) {
      await handleApplyIngredientPumpSpeed();
    } else {
      await handleApplyNewFlow();
    }
  };

  const handleReset = () => {
    setStep('target');
    setTargetVolume(0);
    setMeasuredVolume(0);
    setSelectedIngredientId('');
    setScaleAssist(true);
  };

  return (
    <div className='flex flex-col gap-3 w-full max-w-xl p-3'>
      <ProgressModal
        isOpen={isProgressModalOpen}
        onRequestClose={() => setIsProgressModalOpen(false)}
        progress={0}
        displayName={t('calibration.progressTitle', { amount: pendingAmount, pump: pendingPump })}
        triggerOnClose={handleProgressClose}
      />

      <ItemCard
        title={t('calibration.targetAmount', { amount: targetVolume })}
        actions={<Button label={t('calibration.reset')} className='px-4' onClick={handleReset} />}
      />

      {step === 'target' && (
        <>
          <ItemCard
            title={t('calibration.pump')}
            actions={
              <StepperControl
                label={t('calibration.pump')}
                value={channel}
                onIncrement={() => setChannel(Math.min(channel + 1, config.MAKER_NUMBER_BOTTLES))}
                onDecrement={() => setChannel(Math.max(1, channel - 1))}
                disabled={targetVolume > 0}
              />
            }
          />
          <ItemCard
            title={t('calibration.amount')}
            actions={
              <StepperControl
                label={t('calibration.amount')}
                value={amount}
                unit='ml'
                onIncrement={() => setAmount(amount + 10)}
                onDecrement={() => setAmount(Math.max(10, amount - 10))}
              />
            }
          />
          {hasScale && (
            <ItemCard>
              <Switch
                value={scaleAssist}
                label={t('calibration.useScaleAssist')}
                handleInputChange={setScaleAssist}
                disabled={targetVolume > 0}
              />
            </ItemCard>
          )}
          {targetVolume > 0 && <Button label={t('calibration.next')} textSize='md' onClick={handleNext} />}
          <Button filled label={t('start')} textSize='md' onClick={handleStartPumping} />
        </>
      )}

      {step === 'measure' && (
        <>
          <ItemCard>
            <Field label={t('calibration.measuredAmount')} htmlFor='measured-volume'>
              <NumberInput
                id='measured-volume'
                value={measuredVolume}
                handleInputChange={(v) => setMeasuredVolume(v)}
                suffix='ml'
              />
            </Field>
            {hasScale && scaleAssist && <Button label={t('scaleCalibration.readWeight')} onClick={handleReadScale} />}
            <DropDown
              label={t('calibration.ingredientCalibration')}
              value={selectedIngredientId}
              allowedValues={ingredientDropdownOptions}
              handleInputChange={(v) => setSelectedIngredientId(v)}
            />
            <p className='text-caption text-muted'>{t('calibration.ingredientCalibrationTooltip')}</p>
          </ItemCard>
          <p className='text-center text-label font-semibold text-secondary-text'>{getCalibrationMessage()}</p>
          <Button label={t('calibration.continuePumping')} textSize='md' onClick={handleContinuePumping} />
          <Button
            filled
            label={t('calibration.apply')}
            textSize='md'
            onClick={handleApplyCalibration}
            disabled={!hasValidCalibration}
          />
        </>
      )}
    </div>
  );
};

export default CalibrationWindow;
