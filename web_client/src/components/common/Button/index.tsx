import type { IconType } from 'react-icons';

interface ButtonBaseProps {
  label: string | number;
  textSize?: 'sm' | 'md' | 'lg';
  icon?: IconType;
  iconSize?: number;
  className?: string;
  disabled?: boolean;
  onClick?: () => void;
  'aria-label'?: string;
  type?: 'button' | 'submit' | 'reset';
}

// Three looks: outline, filled for the main action, danger outline for destructive ones.
type ButtonProps = ButtonBaseProps & ({ style?: 'primary'; filled?: boolean } | { style: 'danger'; filled?: never });

const Button = ({
  label,
  style = 'primary',
  className,
  icon: Icon,
  iconSize = 20,
  textSize = 'sm',
  disabled = false,
  filled = false,
  type = 'button',
  ...props
}: ButtonProps) => {
  const textMapping = {
    sm: 'text-body',
    md: 'text-label',
    lg: 'text-title',
  };
  const textSizeClass = textMapping[textSize];
  // literal class names: Tailwind only generates the utilities it finds as full strings in the source
  const primaryClass = filled ? 'button-primary-filled' : 'button-primary';
  const lookClass = style === 'danger' ? 'button-danger' : primaryClass;
  const extraClasses = [lookClass, disabled && 'disabled', textSizeClass, className].filter(Boolean).join(' ');
  return (
    <button
      type={type}
      className={`p-2 flex items-center justify-center ${extraClasses}`}
      disabled={disabled}
      {...props}
    >
      {Icon && <Icon className={`shrink-0 ${label ? 'mr-2' : ''}`} size={iconSize} />}
      {label}
    </button>
  );
};

export default Button;
