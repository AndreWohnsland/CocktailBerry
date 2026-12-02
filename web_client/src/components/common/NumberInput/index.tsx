import { useId } from 'react';
import Field from '../Field';

interface NumberInputBaseProps {
  value: number;
  label?: string;
  /** Names the input where no visible label does, for example in a table row. */
  'aria-label'?: string;
  prefix?: string;
  suffix?: string;
  id?: string;
  step?: number | string;
  className?: string;
  fillParent?: boolean;
}

type NumberInputProps =
  | (NumberInputBaseProps & { readOnly: true; handleInputChange?: never })
  | (NumberInputBaseProps & { readOnly?: false; handleInputChange: (value: number) => void });

const NumberInput = ({
  value,
  label,
  'aria-label': ariaLabel,
  prefix,
  suffix,
  id,
  step,
  readOnly,
  className,
  fillParent = false,
  handleInputChange,
}: NumberInputProps) => {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const inputRow = (
    <div className={`input-base input-shell ${fillParent ? 'h-full' : ''} ${label ? '' : (className ?? '')}`}>
      {prefix && <span className='text-muted'>{prefix}</span>}
      <input
        type='number'
        id={inputId}
        aria-label={ariaLabel}
        value={value.toString()}
        step={step}
        readOnly={readOnly}
        onChange={(e) => {
          const numericValue = Number.parseFloat(e.target.value);
          handleInputChange?.(Number.isNaN(numericValue) ? 0 : numericValue);
        }}
      />
      {suffix && <span className='text-muted'>{suffix}</span>}
    </div>
  );
  if (!label) return inputRow;
  return (
    <Field label={label} htmlFor={inputId} className={className}>
      {inputRow}
    </Field>
  );
};

export default NumberInput;
