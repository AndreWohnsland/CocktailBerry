import type React from 'react';
import { useTranslation } from 'react-i18next';
import { FaExclamationTriangle } from 'react-icons/fa';
import { formatNumber } from '../../../numberFormat';

export interface MetricProps {
  name: string;
  value: number;
  unit?: string;
  fractionDigits?: number;
  threshold?: number;
}

const resolveFractionDigits = (value: number, fractionDigits?: number) => {
  if (fractionDigits !== undefined) return fractionDigits;
  return value >= 100 ? 0 : 1;
};

const Metric: React.FC<MetricProps> = ({
  name,
  value,
  unit = '',
  fractionDigits,
  threshold = Number.POSITIVE_INFINITY,
}) => {
  const { i18n } = useTranslation();
  const exceeded = value > threshold;
  return (
    <div
      className={`flex flex-col items-center p-2 rounded-lg border-2 text-center ${
        exceeded ? 'border-danger-text text-danger-text' : 'border-transparent bg-track text-content-strong'
      }`}
    >
      <span className='capitalize text-caption text-muted'>{name}</span>
      <span className='flex items-center gap-1.5 text-label font-bold'>
        {exceeded && <FaExclamationTriangle size={14} aria-hidden='true' />}
        {`${formatNumber(value, i18n.language, resolveFractionDigits(value, fractionDigits))}${unit}`}
      </span>
    </div>
  );
};

export default Metric;
