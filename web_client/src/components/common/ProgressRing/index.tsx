import type React from 'react';

interface ProgressRingProps {
  percent: number;
  label: string;
  className?: string;
  children: React.ReactNode;
}

const ProgressRing = ({ percent, label, className, children }: ProgressRingProps) => {
  return (
    <div
      role='progressbar'
      aria-label={label}
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      className={`progress-ring aspect-square rounded-full p-3 ${className ?? ''}`}
      style={{ '--fill': `${percent}%` } as React.CSSProperties}
    >
      <div className='size-full rounded-full overflow-hidden border-4 border-background bg-background'>{children}</div>
    </div>
  );
};

export default ProgressRing;
