import type React from 'react';

interface ProgressRingProps {
  percent: number;
  /** Accessible name; without one the ring is decoration beside a value that is already shown as text. */
  label?: string;
  className?: string;
  children: React.ReactNode;
}

const ProgressRing = ({ percent, label, className, children }: ProgressRingProps) => {
  const progressbar = label !== undefined && {
    role: 'progressbar',
    'aria-label': label,
    'aria-valuenow': percent,
    'aria-valuemin': 0,
    'aria-valuemax': 100,
  };
  return (
    <div
      {...progressbar}
      className={`progress-ring aspect-square rounded-full ${className ?? ''}`}
      style={{ '--fill': `${percent}%` } as React.CSSProperties}
    >
      {children}
    </div>
  );
};

export default ProgressRing;
