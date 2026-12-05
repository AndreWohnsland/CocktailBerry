interface ObjectDisplayProps {
  children: React.ReactNode[];
}

/** The fields of one object side by side. The number per row follows the width: a field keeps room for its label and control, but at least two fit in a row. */
const ObjectDisplay = ({ children }: ObjectDisplayProps) => {
  return (
    <div className='grid grid-cols-[repeat(auto-fit,minmax(min(9.5rem,calc(50%-0.375rem)),1fr))] items-end gap-x-3 gap-y-2 w-full'>
      {children}
    </div>
  );
};

export default ObjectDisplay;
