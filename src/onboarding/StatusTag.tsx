interface StatusTagProps {
  label: string;
  tone?: 'positive' | 'warning' | 'error' | 'neutral';
  className?: string;
}

const TONE_CLASSES: Record<NonNullable<StatusTagProps['tone']>, string> = {
  positive: 'bg-positive-container text-on-positive-container border-outline',
  warning: 'bg-warning-container text-on-warning-container border-terracotta/50',
  error: 'bg-error-container text-on-error-container border-error/40',
  neutral: 'bg-surface-subtle text-on-surface-muted border-outline',
};

export function StatusTag({ label, tone = 'neutral', className = '' }: StatusTagProps) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded border text-[12px] leading-[14px] font-semibold whitespace-nowrap shrink-0 ${TONE_CLASSES[tone]} ${className}`}
    >
      {label}
    </span>
  );
}
