import type React from 'react';
import { FaExclamationTriangle } from 'react-icons/fa';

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

const formatMetricValue = (value: number, unit = '', fractionDigits?: number) => {
  const fd = resolveFractionDigits(value, fractionDigits);
  return `${value.toLocaleString(undefined, { minimumFractionDigits: fd, maximumFractionDigits: fd })}${unit}`;
};

const Metric: React.FC<MetricProps> = ({
  name,
  value,
  unit = '',
  fractionDigits,
  threshold = Number.POSITIVE_INFINITY,
}) => {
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
        {formatMetricValue(value, unit, fractionDigits)}
      </span>
    </div>
  );
};

export default Metric;
