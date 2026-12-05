import { useId } from 'react';
import Field from '../Field';

interface TextInputProps {
  value: string;
  label?: string;
  prefix?: string;
  suffix?: string;
  placeholder?: string;
  type?: 'text' | 'password';
  className?: string;
  handleInputChange: (value: string) => void;
}

const TextInput = ({
  value,
  label,
  prefix,
  suffix,
  placeholder,
  type,
  className,
  handleInputChange,
}: TextInputProps) => {
  const id = useId();
  const inputRow = (
    <div className={`input-base input-shell ${label ? '' : (className ?? '')}`}>
      {prefix && <span className='text-muted'>{prefix}</span>}
      <input
        id={id}
        type={type || 'text'}
        value={value}
        onChange={(e) => handleInputChange(e.target.value)}
        placeholder={placeholder}
      />
      {suffix && <span className='text-muted'>{suffix}</span>}
    </div>
  );
  if (!label) return inputRow;
  return (
    <Field label={label} htmlFor={id} className={className}>
      {inputRow}
    </Field>
  );
};

export default TextInput;
