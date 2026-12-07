import type React from 'react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { IconType } from 'react-icons';
import { FaCocktail, FaUndo } from 'react-icons/fa';
import { FaCoins, FaLemon } from 'react-icons/fa6';
import { resetDataInsights, useConsumeData } from '../../api/options';
import { formatCost, formatNumber, formatVolume } from '../../numberFormat';
import { confirmAndExecute } from '../../utils';
import Button from '../common/Button';
import DropDown from '../common/DropDown';
import ErrorComponent from '../common/ErrorComponent';
import ItemCard from '../common/ItemCard';
import LoadingData from '../common/LoadingData';
import RowBar from '../common/RowBar';

const ConsumeGroup: React.FC<{
  title: string;
  icon: IconType;
  data: Record<string, number>;
  format: (value: number) => string;
}> = ({ title, icon, data, format }) => {
  const sortedEntries = Object.entries(data).sort((a, b) => b[1] - a[1]);
  const maxValue = Math.max(...Object.values(data));
  const sumValues = Object.values(data).reduce((acc, curr) => acc + curr, 0);

  return (
    <ItemCard
      title={title}
      icon={icon}
      actions={<span className='font-bold text-secondary-text'>{format(sumValues)}</span>}
    >
      <div className='flex flex-col gap-1.5'>
        {sortedEntries.map(([key, value]) => (
          <RowBar key={key} name={key} value={format(value)} sharePercent={(value / maxValue) * 100} />
        ))}
      </div>
    </ItemCard>
  );
};

const ConsumeWindow: React.FC = () => {
  const { data, isLoading, error, refetch } = useConsumeData();
  // Initialize with 'AT RESET' which is the default selection
  const [selectedDataType, setSelectedDataType] = useState<string>('AT RESET');
  const { t, i18n } = useTranslation();

  if (isLoading) return <LoadingData />;
  if (error) return <ErrorComponent text={error.message} />;

  const resetData = () => {
    confirmAndExecute(t('data.resetTheData'), resetDataInsights).then((success) => {
      if (success) {
        refetch();
        setSelectedDataType('AT RESET');
      }
    });
  };

  const createSelectionUserText = (value: string) => {
    if (value === 'AT RESET') {
      return t('data.atReset');
    } else if (value === 'ALL') {
      return t('data.allTime');
    } else if (/^\d{8}$/.test(value)) {
      // Format YYYYMMDD to YYYY.MM.DD
      const year = value.slice(0, 4);
      const month = value.slice(4, 6);
      const day = value.slice(6, 8);
      return t('data.dateFormat', { year, month, day });
    } else {
      return value;
    }
  };

  const consumeData = data?.data;

  if (!consumeData) {
    return <div>{t('data.noData')}</div>;
  }

  const selectedData = consumeData[selectedDataType];
  const canReset = selectedDataType === 'AT RESET' && Object.keys(consumeData['AT RESET'].recipes ?? {}).length > 0;

  return (
    <div className='flex flex-col gap-4 w-full max-w-5xl p-3'>
      <div className='flex items-end justify-between gap-2 w-full'>
        <DropDown
          className='max-w-sm'
          label={t('data.data')}
          value={selectedDataType}
          allowedValues={Object.keys(consumeData).map((k) => ({ value: k, label: createSelectionUserText(k) }))}
          handleInputChange={setSelectedDataType}
        />
        {/* always takes its place, so the dropdown keeps its width for every selection */}
        <Button
          style='danger'
          icon={FaUndo}
          label={t('data.reset')}
          className={`shrink-0 min-h-control px-3 ${canReset ? '' : 'invisible'}`}
          onClick={resetData}
        />
      </div>
      <div className='grid items-start gap-4 md:grid-cols-2'>
        <ConsumeGroup
          title={t('data.recipes')}
          icon={FaCocktail}
          data={selectedData.recipes}
          format={(count) => `${formatNumber(count, i18n.language)}x`}
        />
        <ConsumeGroup
          title={t('data.ingredients')}
          icon={FaLemon}
          data={selectedData.ingredients}
          format={(ml) => formatVolume(ml, i18n.language)}
        />
        {selectedData.cost && (
          <ConsumeGroup
            title={t('data.cost')}
            icon={FaCoins}
            data={selectedData.cost}
            format={(cents) => formatCost(cents, i18n.language)}
          />
        )}
      </div>
    </div>
  );
};

export default ConsumeWindow;
