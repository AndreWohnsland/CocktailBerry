import { useTranslation } from 'react-i18next';
import { FaUserTie } from 'react-icons/fa6';
import { MdLogout } from 'react-icons/md';
import { logoutWaiter } from '../../../api/waiters';
import type { CurrentWaiterState } from '../../../types/models';
import Button from '../Button';
import SessionBadge from '../SessionBadge';

interface WaiterDisplayProps {
  waiter: CurrentWaiterState | null;
}

const WaiterDisplay: React.FC<WaiterDisplayProps> = ({ waiter }) => {
  const { t } = useTranslation();

  if (!waiter?.nfc_id) {
    return <SessionBadge icon={FaUserTie}>{t('waiter.noWaiter')}</SessionBadge>;
  }

  return (
    <div className='grow min-w-0 flex items-center gap-2'>
      <SessionBadge icon={FaUserTie}>
        <span className='truncate'>{waiter.waiter?.name ?? t('waiter.unknown', { nfcId: waiter.nfc_id })}</span>
      </SessionBadge>
      <Button
        icon={MdLogout}
        label={t('waiter.logout')}
        onClick={logoutWaiter}
        className='shrink-0 h-control min-h-0 px-3 rounded-xl! whitespace-nowrap'
      />
    </div>
  );
};

export default WaiterDisplay;
