import type React from 'react';

export interface InfoScreenProps {
  icon: React.ReactNode;
  title: string;
  description?: string;
  hint?: string;
  button?: React.ReactNode;
}

const InfoScreen: React.FC<InfoScreenProps> = ({ icon, title, description, hint, button }) => {
  return (
    <div className='grow h-full w-full max-w-md p-3 flex items-center justify-center flex-col'>
      {icon}
      <span className='mt-8 text-2xl text-secondary-text text-center'>{title}</span>
      {description && <span className='mt-4 text-lg text-center'>{description}</span>}
      {hint && <span className='mt-4 text-base text-muted text-center'>{hint}</span>}
      {button && <div className='mt-4'>{button}</div>}
    </div>
  );
};

export default InfoScreen;
