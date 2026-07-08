'use client';

import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface StatusBadgeProps {
  text: string;
  icon?: React.ReactNode;
  onClick?: () => void;
  className?: string;
}

export function StatusBadge({ text, icon, onClick, className }: Readonly<StatusBadgeProps>) {
  const isPaid = text === 'Paid';

  const dot = (
    <span
      style={{
        width: 6, height: 6, borderRadius: '50%',
        background: isPaid ? 'var(--paid)' : 'var(--unpaid)',
        display: 'inline-block', flexShrink: 0,
      }}
    />
  );

  return (
    <Badge
      variant="outline"
      onClick={onClick}
      title={onClick ? 'Click to toggle' : undefined}
      className={cn(
        'gap-[6px] rounded-full h-auto px-[9px] py-[3.5px] text-[11.5px] font-medium select-none whitespace-nowrap',
        onClick ? 'cursor-pointer hover:brightness-95' : 'cursor-default',
        className,
      )}
      style={{
        fontFamily: 'var(--font-mono)',
        letterSpacing: '0.01em',
        background: isPaid ? 'var(--paid-bg)' : 'var(--unpaid-bg)',
        color: isPaid ? 'var(--paid-ink)' : 'var(--unpaid-ink)',
        borderColor: isPaid
          ? 'color-mix(in srgb, var(--paid) 22%, transparent)'
          : 'color-mix(in srgb, var(--unpaid) 22%, transparent)',
      }}
    >
      {icon ?? dot}
      {text}
    </Badge>
  );
}
