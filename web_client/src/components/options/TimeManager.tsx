import type React from 'react';
import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { updateDateTime } from '../../api/options';
import { confirmAndExecute } from '../../utils';
import Button from '../common/Button';
import Field from '../common/Field';

const TimeManager: React.FC = () => {
  const [date, setDate] = useState<string>('');
  const [time, setTime] = useState<string>('');
  const dateId = useId();
  const timeId = useId();
  const { t } = useTranslation();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dataValid()) return;
    console.log('Setting time to:', date, time);
    confirmAndExecute(t('timeManager.adjustTimeConfirmation'), () => updateDateTime(date, time));
  };

  const dataValid = () => {
    return date !== '' && time !== '';
  };

  return (
    <form onSubmit={handleSubmit} className='flex flex-col gap-4 w-full max-w-xl p-3 pt-4'>
      <Field label={t('date')} htmlFor={dateId}>
        <input
          id={dateId}
          type='date'
          value={date}
          onChange={(e) => setDate(e.target.value)}
          required
          className='input-base'
        />
      </Field>
      <Field label={t('time')} htmlFor={timeId}>
        <input
          id={timeId}
          type='time'
          value={time}
          onChange={(e) => setTime(e.target.value)}
          required
          className='input-base'
        />
      </Field>
      <Button type='submit' filled label={t('submit')} disabled={!dataValid()} />
    </form>
  );
};

export default TimeManager;
