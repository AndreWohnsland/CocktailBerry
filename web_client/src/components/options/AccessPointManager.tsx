import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from 'react-query';
import { updateAccessPoint, useAccessPoint } from '../../api/options';
import { confirmAndExecute } from '../../utils';
import Button from '../common/Button';
import ErrorComponent from '../common/ErrorComponent';
import ItemCard from '../common/ItemCard';
import LoadingData from '../common/LoadingData';
import Switch from '../common/Switch';
import TextInput from '../common/TextInput';
import PhoneSubmitBar from '../layout/PhoneSubmitBar';

const AP_ADDRESS = 'http://10.42.0.1';
const SSID_LENGTH = [1, 32];
const PASSWORD_LENGTH = [8, 63];

const AccessPointManager = () => {
  const { data: status, isLoading, error } = useAccessPoint();
  const queryClient = useQueryClient();
  const [enabled, setEnabled] = useState(false);
  const [ssid, setSsid] = useState('');
  const [password, setPassword] = useState('');
  const { t } = useTranslation();

  useEffect(() => {
    if (!status) return;
    setEnabled(status.enabled);
    setSsid(status.ssid);
    setPassword(status.password);
  }, [status]);

  const dataValid =
    ssid.length >= SSID_LENGTH[0] &&
    ssid.length <= SSID_LENGTH[1] &&
    password.length >= PASSWORD_LENGTH[0] &&
    password.length <= PASSWORD_LENGTH[1];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await confirmAndExecute(t('accessPoint.confirm'), () =>
      updateAccessPoint({ enabled, ssid, password }),
    );
    if (success) queryClient.invalidateQueries('accessPoint');
  };

  if (isLoading) return <LoadingData />;
  if (error) return <ErrorComponent text={error.message} />;

  return (
    <form onSubmit={handleSubmit} className='flex flex-col gap-4 max-sm:grow w-full max-w-xl p-3 pt-4'>
      <ItemCard>
        <Switch value={enabled} label={t('accessPoint.enabled')} handleInputChange={setEnabled} />
      </ItemCard>
      <TextInput label={t('accessPoint.ssid')} value={ssid} handleInputChange={setSsid} />
      <div className='flex flex-col gap-1.5'>
        <TextInput label={t('accessPoint.password')} value={password} handleInputChange={setPassword} />
        <p className='text-caption text-muted'>
          {t('accessPoint.passwordHint', { min: PASSWORD_LENGTH[0], max: PASSWORD_LENGTH[1] })}
        </p>
      </div>
      {status?.qr_code && (
        <ItemCard>
          <div className='flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left'>
            <img
              src={`data:image/png;base64,${status.qr_code}`}
              alt={t('accessPoint.qrCode')}
              className='size-48 shrink-0 rounded-lg [image-rendering:pixelated]'
            />
            <div className='flex flex-col gap-1'>
              <p>{t('accessPoint.qrHint')}</p>
              <p className='text-caption text-muted'>{t('accessPoint.address')}</p>
              <p className='text-label font-bold'>{AP_ADDRESS}</p>
            </div>
          </div>
        </ItemCard>
      )}
      <PhoneSubmitBar>
        <Button type='submit' filled label={t('accessPoint.apply')} disabled={!dataValid} />
      </PhoneSubmitBar>
    </form>
  );
};

export default AccessPointManager;
