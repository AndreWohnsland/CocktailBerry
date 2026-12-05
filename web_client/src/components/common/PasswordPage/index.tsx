import type React from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { MdLock } from 'react-icons/md';
import { errorToast } from '../../../utils';
import Button from '../Button';
import TextInput from '../TextInput';

export interface PasswordPageProps {
  passwordName: string;
  setAuthenticated: (password: number) => void;
  authMethod: (password: number) => Promise<{ message: string }>;
  showNfcHint?: boolean;
}

const PasswordPage: React.FC<PasswordPageProps> = ({ passwordName, setAuthenticated, authMethod, showNfcHint }) => {
  const [password, setPassword] = useState('');
  const { t } = useTranslation();

  const handlePasswordSubmit = () => {
    const usedPassword = Number(password);
    authMethod(usedPassword)
      .then(() => {
        setAuthenticated(usedPassword);
      })
      .catch((err) => {
        errorToast(err);
      });
  };

  return (
    <div className='grow w-full max-w-md p-3 flex flex-col justify-center'>
      <div className='flex flex-col items-center gap-3 p-4 rounded-2xl bg-surface border border-border text-center'>
        <MdLock size={32} aria-hidden='true' />
        <h2 className='text-title font-bold'>{t('password.passwordNeeded', { passwordName })}</h2>
        <p className='text-muted'>
          {t('password.staffOnly')} {t('password.askForAccess')}
        </p>
        <form
          className='flex flex-col gap-5 w-full mt-1'
          onSubmit={(e) => {
            e.preventDefault();
            handlePasswordSubmit();
          }}
        >
          <div className='flex flex-col gap-1'>
            <TextInput
              type='password'
              value={password}
              handleInputChange={setPassword}
              placeholder={t('password.enterPassword')}
            />
            {showNfcHint && <p className='text-caption text-muted'>{t('password.nfcHint')}</p>}
          </div>
          <Button label={t('submit')} filled type='submit' className='w-full' />
        </form>
      </div>
    </div>
  );
};

export default PasswordPage;
