import type { IconType } from 'react-icons';
import Button from '../Button';
import ItemCard from '../ItemCard';

interface ActionCardProps {
  header?: string;
  sections: string[];
  actionText?: string;
  onActionClick?: () => void;
  actionIcon?: IconType;
  actionStyle?: 'primary' | 'danger';
}

const ActionCard = ({
  header,
  sections,
  actionText,
  onActionClick,
  actionIcon: Icon,
  actionStyle = 'primary',
}: ActionCardProps) => {
  return (
    <ItemCard title={header} className='w-full'>
      {sections.map((section, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: Controlled here
        <p key={index} className='wrap-break-word'>
          {section}
        </p>
      ))}
      {onActionClick && (
        <Button
          {...(actionStyle === 'danger' ? { style: 'danger' } : { filled: true })}
          icon={Icon}
          iconSize={22}
          label={actionText ?? ''}
          className='w-full'
          onClick={onActionClick}
        />
      )}
    </ItemCard>
  );
};

export default ActionCard;
