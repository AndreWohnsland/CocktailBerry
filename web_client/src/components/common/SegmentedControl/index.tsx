interface SegmentedControlOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedControlProps<T extends string> {
  options: SegmentedControlOption<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  className?: string;
}

const SegmentedControl = <T extends string>({
  options,
  value,
  onChange,
  label,
  className,
}: SegmentedControlProps<T>) => {
  return (
    <fieldset
      aria-label={label}
      className={`grid grid-flow-col auto-cols-fr gap-1 p-1 rounded-xl bg-surface border border-border ${className ?? ''}`}
    >
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            type='button'
            key={option.value}
            aria-pressed={selected}
            onClick={() => onChange(option.value)}
            className={`min-h-control min-w-0 px-2 rounded-lg truncate pressable ${
              selected ? 'bg-secondary text-on-secondary font-bold' : 'text-content-strong font-semibold'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </fieldset>
  );
};

export default SegmentedControl;
