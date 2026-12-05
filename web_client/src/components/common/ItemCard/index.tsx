import type { ReactNode } from 'react';
import type { IconType } from 'react-icons';

interface ItemCardProps {
  title?: string;
  icon?: IconType;
  subtitle?: string;
  description?: string;
  highlighted?: boolean;
  actions?: ReactNode;
  className?: string;
  children?: ReactNode;
}

const ItemCard = ({
  title,
  icon: Icon,
  subtitle,
  description,
  highlighted = false,
  actions,
  className,
  children,
}: ItemCardProps) => {
  return (
    <div
      className={`flex flex-col gap-3 min-w-0 p-3.5 rounded-xl bg-surface border ${highlighted ? 'border-secondary' : 'border-border'} ${className ?? ''}`}
    >
      {(title || actions) && (
        <div className='flex justify-between items-center gap-2'>
          <div className='flex flex-col min-w-0 wrap-anywhere'>
            {title && (
              <h3 className='flex items-center gap-2 text-label font-bold'>
                {Icon && <Icon aria-hidden className='shrink-0' />}
                {title}
              </h3>
            )}
            {subtitle && <span className='text-caption text-muted'>{subtitle}</span>}
          </div>
          {actions && <div className='flex items-center gap-2 shrink-0'>{actions}</div>}
        </div>
      )}
      {description && <p>{description}</p>}
      {children}
    </div>
  );
};

export default ItemCard;
