import type React from 'react';
import { useTranslation } from 'react-i18next';
import { MdChildCare, MdPerson } from 'react-icons/md';
import type { PaymentUserData } from '../../../types/models';
import SessionBadge from '../SessionBadge';

interface UserDisplayProps {
  user: PaymentUserData | null;
}

const UserDisplay: React.FC<UserDisplayProps> = ({ user }) => {
  const { t } = useTranslation();

  if (!user) {
    return <SessionBadge icon={MdPerson}>{t('userDisplay.noUser')}</SessionBadge>;
  }

  return (
    <SessionBadge icon={user.is_adult ? MdPerson : MdChildCare}>
      <span className='grow text-caption font-normal text-muted'>{t('userDisplay.balance')}</span>
      <span className='text-secondary-text whitespace-nowrap'>
        {t('userDisplay.userBalance', { balance: user.balance })}
      </span>
    </SessionBadge>
  );
};

export default UserDisplay;
