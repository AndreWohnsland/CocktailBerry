import { useId, useState } from 'react';
import Field from '../Field';

interface DropDownOption {
  value: string;
  label: string;
}

interface DropDownProps {
  value: string;
  label?: string;
  /** Names the select where no visible label does, for example in a table row. */
  'aria-label'?: string;
  allowedValues: string[] | Record<string, string> | DropDownOption[];
  handleInputChange: (value: string) => void;
  className?: string;
  id?: string;
  placeholder?: string;
}

const isDropDownOptionArray = (values: unknown[]): values is DropDownOption[] => {
  return (
    values.length > 0 &&
    typeof values[0] === 'object' &&
    values[0] !== null &&
    'value' in values[0] &&
    'label' in values[0]
  );
};

const DropDown = ({
  value,
  label,
  'aria-label': ariaLabel,
  allowedValues,
  handleInputChange,
  className,
  id,
  placeholder,
}: DropDownProps) => {
  const generatedId = useId();
  const selectId = id ?? generatedId;
  // browsers treat a tapped select like keyboard focus and keep the focus ring after the picker closes;
  // the ring is for keyboard users, so it stays off until a key is pressed
  const [openedByPointer, setOpenedByPointer] = useState(false);
  let options: DropDownOption[];

  if (Array.isArray(allowedValues)) {
    if (isDropDownOptionArray(allowedValues)) {
      options = allowedValues;
    } else {
      options = allowedValues.map((v) => ({ value: v, label: v }));
    }
  } else {
    options = Object.entries(allowedValues).map(([val, label]) => ({ value: val, label }));
  }

  const select = (
    <select
      id={selectId}
      aria-label={ariaLabel}
      value={value}
      onChange={(e) => handleInputChange(e.target.value)}
      data-pointer={openedByPointer || undefined}
      onPointerDown={() => setOpenedByPointer(true)}
      onKeyDown={() => setOpenedByPointer(false)}
      onBlur={() => setOpenedByPointer(false)}
      className={`select-base ${className ?? ''}`}
    >
      {placeholder && (
        <option value='' disabled>
          {placeholder}
        </option>
      )}
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  );
  if (!label) return select;
  return (
    <Field label={label} htmlFor={selectId}>
      {select}
    </Field>
  );
};

export default DropDown;
