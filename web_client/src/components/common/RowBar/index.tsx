import type React from 'react';

interface RowBarProps {
  name: string;
  value: string | number;
  sharePercent: number;
  className?: string;
}

const RowBar = ({ name, value, sharePercent, className }: RowBarProps) => {
  return (
    <div
      className={`row-bar min-h-control rounded-lg px-3 flex items-center justify-between gap-2 text-content-strong ${className ?? ''}`}
      style={{ '--fill': `${sharePercent}%` } as React.CSSProperties}
    >
      <span className='font-semibold min-w-0 wrap-break-word'>{name}</span>
      <span className='font-bold whitespace-nowrap'>{value}</span>
    </div>
  );
};

export default RowBar;
