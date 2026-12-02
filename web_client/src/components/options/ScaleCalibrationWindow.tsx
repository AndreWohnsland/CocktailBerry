import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { calibrateScale, readScale, tareScale, useScaleStatus } from '../../api/scale';
import { executeAndShow } from '../../utils';
import Button from '../common/Button';
import Field from '../common/Field';
import ItemCard from '../common/ItemCard';
import NumberInput from '../common/NumberInput';

type CalibrationStep = 'tare' | 'weigh' | 'result';

const ScaleCalibrationWindow = () => {
  const [step, setStep] = useState<CalibrationStep>('tare');
  const [knownWeight, setKnownWeight] = useState(100);
  const [currentReading, setCurrentReading] = useState<number | null>(null);
  const [calibrationFactor, setCalibrationFactor] = useState<number | null>(null);
  const [zeroOffset, setZeroOffset] = useState<number>(0);
  const { data: scaleStatus, isLoading } = useScaleStatus();
  const knownWeightId = useId();
  const { t } = useTranslation();

  const hasScale = scaleStatus?.data ?? false;

  const handleTare = async () => {
    const success = await executeAndShow(async () => {
      const result = await tareScale(5);
      setZeroOffset(result.data);
      return t('scaleCalibration.tareSuccess');
    });
    if (success) {
      setStep('weigh');
    }
  };

  const handleReadWeight = async () => {
    const result = await readScale();
    setCurrentReading(result.data);
  };

  const handleCalibrate = async () => {
    const result = await calibrateScale(knownWeight, zeroOffset);
    setCalibrationFactor(result.data);
    setStep('result');
    return t('scaleCalibration.calibrationDone');
  };

  const handleReset = () => {
    setStep('tare');
    setCurrentReading(null);
    setCalibrationFactor(null);
    setZeroOffset(0);
  };

  if (isLoading) {
    return <div className='p-4 text-muted'>{t('scaleCalibration.loading')}</div>;
  }

  if (!hasScale) {
    return (
      <div className='w-full max-w-xl p-3 pt-4'>
        <ItemCard description={t('scaleCalibration.notAvailable')} />
      </div>
    );
  }

  return (
    <div className='flex flex-col gap-4 w-full max-w-xl p-3 pt-4'>
      <ItemCard title={`1. ${t('scaleCalibration.tare')}`} highlighted={step === 'tare'}>
        {step === 'tare' && (
          <>
            <p>{t('scaleCalibration.tareInstruction')}</p>
            <Button filled label={t('scaleCalibration.tare')} onClick={handleTare} />
          </>
        )}
      </ItemCard>

      <ItemCard title={`2. ${t('scaleCalibration.calibrate')}`} highlighted={step === 'weigh'}>
        {step === 'weigh' && (
          <>
            <p>{t('scaleCalibration.placeWeightInstruction')}</p>
            <div className='flex flex-col items-center'>
              <span className='text-caption text-muted'>{t('scaleCalibration.currentReading')}</span>
              <span className='text-5xl font-bold text-secondary-text'>{currentReading || '-.-'} g</span>
            </div>
            <Field label={t('scaleCalibration.knownWeight')} htmlFor={knownWeightId}>
              <NumberInput id={knownWeightId} value={knownWeight} handleInputChange={setKnownWeight} suffix='g' />
            </Field>
            <div className='grid grid-cols-2 gap-2'>
              <Button label={t('scaleCalibration.readWeight')} onClick={handleReadWeight} />
              <Button label={t('scaleCalibration.backToTare')} onClick={handleReset} />
              <Button
                filled
                label={t('scaleCalibration.calibrate')}
                className='col-span-2'
                onClick={() => executeAndShow(handleCalibrate)}
              />
            </div>
          </>
        )}
      </ItemCard>

      {step === 'result' && (
        <ItemCard title={t('scaleCalibration.calibrationDone')}>
          {calibrationFactor !== null && (
            <p>{t('scaleCalibration.newFactor', { factor: calibrationFactor.toFixed(4) })}</p>
          )}
          <p>{t('scaleCalibration.newZeroOffset', { offset: zeroOffset.toFixed(2) })}</p>
          <Button label={t('scaleCalibration.recalibrate')} onClick={handleReset} />
        </ItemCard>
      )}
    </div>
  );
};

export default ScaleCalibrationWindow;
