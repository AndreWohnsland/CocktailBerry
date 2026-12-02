import { useTranslation } from 'react-i18next';
import SegmentedControl from '../common/SegmentedControl';

export type Strength = 'virgin' | 'low' | 'normal' | 'high';

const ORDER: Strength[] = ['virgin', 'low', 'normal', 'high'];

interface StrengthControlProps {
  /** The strengths the cocktail offers besides normal. */
  available: Strength[];
  value: Strength;
  onChange: (strength: Strength) => void;
}

const StrengthControl = ({ available, value, onChange }: StrengthControlProps) => {
  const { t } = useTranslation();
  const label = t('cocktails.strength.label');
  const options = ORDER.filter((strength) => strength === 'normal' || available.includes(strength)).map((strength) => ({
    value: strength,
    label: t(`cocktails.strength.${strength}`),
  }));

  return (
    <div className='flex flex-col gap-1.5'>
      <span aria-hidden className='text-caption text-muted'>
        {label}
      </span>
      <SegmentedControl options={options} value={value} onChange={onChange} label={label} />
    </div>
  );
};

export default StrengthControl;
