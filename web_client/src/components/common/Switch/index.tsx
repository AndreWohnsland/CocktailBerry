interface SwitchProps {
  value: boolean;
  label: string;
  handleInputChange: (value: boolean) => void;
  disabled?: boolean;
}

/** On/off row: the whole row is the label, so a tap anywhere on it toggles. */
const Switch = ({ value, label, handleInputChange, disabled = false }: SwitchProps) => {
  return (
    <label
      className={`relative flex items-center justify-between gap-3 w-full min-h-action ${disabled ? 'disabled' : ''}`}
    >
      <span className='min-w-0 text-left wrap-break-word'>{label}</span>
      <input
        type='checkbox'
        role='switch'
        aria-checked={value}
        checked={value}
        onChange={(e) => handleInputChange(e.target.checked)}
        disabled={disabled}
        className='peer sr-only'
      />
      <span
        aria-hidden='true'
        className='flex items-center shrink-0 w-13 h-7.5 px-0.75 rounded-full border-2 border-muted transition-colors duration-150 peer-checked:border-secondary peer-checked:bg-secondary peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-secondary after:size-5 after:rounded-full after:bg-muted after:transition-[translate,background-color] after:duration-150 after:ease-out motion-reduce:after:transition-none peer-checked:after:translate-x-5.5 peer-checked:after:bg-on-secondary'
      />
    </label>
  );
};

export default Switch;
