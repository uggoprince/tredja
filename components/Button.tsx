import type { ComponentProps, ReactNode } from 'react';
import { Button as BaseButton } from '@/components/ui/button';
import { cn } from '@/lib/utils';

type TbtnVariant = 'default' | 'primary' | 'ghost' | 'active';

const tbtnVariantClass: Record<TbtnVariant, string> = {
  default: '',
  primary: 'primary',
  ghost: 'ghost',
  active: 'active',
};

type Props = ComponentProps<typeof BaseButton> & {
  tbtnVariant?: TbtnVariant;
  isPending?: boolean;
  pendingLabel?: ReactNode;
};

export function Button({
  className,
  tbtnVariant = 'default',
  isPending = false,
  pendingLabel,
  disabled,
  children,
  ...props
}: Readonly<Props>) {
  return (
    <BaseButton
      variant="ghost"
      disabled={disabled || isPending}
      className={cn('tbtn', tbtnVariantClass[tbtnVariant], 'disabled:opacity-60', className)}
      {...props}
    >
      {isPending ? (pendingLabel ?? children) : children}
    </BaseButton>
  );
}
