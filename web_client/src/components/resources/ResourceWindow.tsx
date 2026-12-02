import type React from 'react';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useResourceInfo, useResourceStats } from '../../api/options';
import DropDown from '../common/DropDown';
import ErrorComponent from '../common/ErrorComponent';
import LoadingData from '../common/LoadingData';
import ResourceStatsChart from '../common/ResourceStatsChart';

const ResourceWindow: React.FC = () => {
  const { data, isLoading, error } = useResourceInfo();
  const [selectedSession, setSelectedSession] = useState<number | null>(null);
  const {
    data: stats,
    isLoading: statsLoading,
    error: statsError,
    refetch: refetchStats,
  } = useResourceStats(selectedSession ?? 0);
  const { t } = useTranslation();

  useEffect(() => {
    if (data && data.length > 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSelectedSession(data[0].session_id);
    }
  }, [data]);

  useEffect(() => {
    if (selectedSession !== null) {
      refetchStats();
    }
  }, [selectedSession, refetchStats]);

  if (isLoading) return <LoadingData />;
  if (error) return <ErrorComponent text={error.message} />;

  if (!data || data.length === 0) {
    return <div>{t('data.noData')}</div>;
  }

  return (
    <div className='flex flex-col gap-4 w-full max-w-5xl p-3 pt-4'>
      <div className='w-full max-w-xl'>
        <DropDown
          label={t('resources.startTime')}
          value={String(selectedSession ?? '')}
          allowedValues={data.map((session) => ({
            value: String(session.session_id),
            label: `${session.start_time} (${session.session_id})`,
          }))}
          handleInputChange={(value) => setSelectedSession(Number(value))}
        />
      </div>
      <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
        {statsLoading && <LoadingData />}
        {statsError && <ErrorComponent text={statsError.message} />}
        {stats && (
          <>
            <ResourceStatsChart
              title={t('resources.ramMetrics')}
              min={stats.min_ram}
              max={stats.max_ram}
              mean={stats.mean_ram}
              raw={stats.raw_ram}
            />
            <ResourceStatsChart
              title={t('resources.cpuMetrics')}
              min={stats.min_cpu}
              max={stats.max_cpu}
              mean={stats.mean_cpu}
              raw={stats.raw_cpu}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default ResourceWindow;
