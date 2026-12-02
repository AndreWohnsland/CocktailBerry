import type React from 'react';
import { useTranslation } from 'react-i18next';
import { AiFillCloseCircle } from 'react-icons/ai';
import { FaRegClock } from 'react-icons/fa';
import { FaGear } from 'react-icons/fa6';
import { MdPayment } from 'react-icons/md';
import { useNavigate } from 'react-router';
import { ignoreIssues, useIssues } from '../api/options';
import { useRestrictedMode } from '../providers/RestrictedModeProvider';
import { executeAndShow, hasStartupIssues } from '../utils';
import ActionCard from './common/ActionCard';
import ErrorComponent from './common/ErrorComponent';
import LoadingData from './common/LoadingData';

const IssuePage: React.FC = () => {
  const { data: issues, error, isLoading, refetch } = useIssues();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { restrictedModeActive } = useRestrictedMode();

  const applyResetIssue = async () => {
    await executeAndShow(ignoreIssues);
    await refetch();
  };

  const goToTime = async () => {
    await ignoreIssues();
    await refetch();
    navigate('/options/time');
  };

  const goToConfig = async () => {
    await ignoreIssues();
    await refetch();
    navigate('/options/configuration');
  };

  if (isLoading) return <LoadingData />;
  if (error) return <ErrorComponent text={error.message} />;

  const hasIssues = hasStartupIssues(issues);

  return (
    <div className='w-full max-w-xl flex flex-col gap-3 p-3 sm:pt-4'>
      {/* the page header stays visible in restricted mode and already carries the title */}
      {!restrictedModeActive && (
        <h1 className='hidden topbar:block text-title font-bold'>{t('issues.systemIssues')}</h1>
      )}
      {hasIssues && (
        <ActionCard
          header={t('issues.infoHeader')}
          sections={[t('issues.info')]}
          actionText={t('issues.reset')}
          onActionClick={applyResetIssue}
          actionIcon={AiFillCloseCircle}
          actionStyle='danger'
        />
      )}

      {issues?.internet.has_issue && (
        <ActionCard
          header={t('issues.InternetConnectionIssue')}
          sections={[t('issues.noInternetConnection')]}
          actionText={t('issues.adjustTime')}
          onActionClick={goToTime}
          actionIcon={FaRegClock}
        />
      )}
      {issues?.deprecated.has_issue && (
        <ActionCard header={t('issues.deprecationWaring')} sections={[t('issues.systemPythonDeprecated')]} />
      )}
      {issues?.config.has_issue && (
        <ActionCard
          header={t('issues.configIssue')}
          sections={[t('issues.configSetToDefault'), issues.config.message]}
          actionText={t('issues.goToConfig')}
          onActionClick={goToConfig}
          actionIcon={FaGear}
        />
      )}
      {issues?.payment.has_issue && (
        <ActionCard
          header={t('issues.paymentIssue')}
          sections={[t('issues.paymentDisabled'), issues.payment.message]}
          actionText={t('issues.goToConfig')}
          onActionClick={goToConfig}
          actionIcon={MdPayment}
        />
      )}
      {!hasIssues && <p className='text-muted'>{t('issues.noIssues')}</p>}
    </div>
  );
};

export default IssuePage;
