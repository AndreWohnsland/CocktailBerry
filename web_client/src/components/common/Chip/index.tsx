const TONE_CLASS = {
  muted: 'border-muted text-muted',
  secondary: 'border-secondary text-secondary-text',
  danger: 'border-danger-text text-danger-text',
  highlight: 'border-secondary bg-secondary text-on-secondary',
  onPhoto: 'border-transparent bg-background text-content',
} as const;

interface ChipProps {
  tone?: keyof typeof TONE_CLASS;
  children: string;
}

/** Short status or category word. The tone only supports the text, it never carries the meaning alone. */
const Chip = ({ tone = 'muted', children }: ChipProps) => {
  return (
    <span
      className={`inline-flex items-center shrink-0 h-6 px-2.5 rounded-full border-[1.5px] text-caption font-bold whitespace-nowrap ${TONE_CLASS[tone]}`}
    >
      {children}
    </span>
  );
};

export default Chip;
