import type React from 'react';

interface FieldProps {
  label: string;
  htmlFor: string;
  className?: string;
  children: React.ReactNode;
}

const Field = ({ label, htmlFor, className, children }: FieldProps) => {
  return (
    <label htmlFor={htmlFor} className={`flex flex-col gap-0.5 w-full text-left ${className ?? ''}`}>
      <span className='text-caption text-muted'>{label}</span>
      {children}
    </label>
  );
};

export default Field;
