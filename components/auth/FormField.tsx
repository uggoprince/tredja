'use client';

import { useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { Eye, EyeOff } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export function FormField({
  name,
  label,
  type = 'text',
  autoComplete,
  valueAsNumber,
  setValueAs,
}: Readonly<{
  name: string;
  label: string;
  type?: string;
  autoComplete?: string;
  valueAsNumber?: boolean;
  setValueAs?: (value: string) => unknown;
}>) {
  const { register, formState: { errors } } = useFormContext();
  const error = errors[name]?.message as string | undefined;
  const registerOptions = setValueAs ? { setValueAs } : { valueAsNumber };
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === 'password';

  return (
    <label className="flex flex-col gap-1.5 text-[12.5px] font-medium text-(--ink-soft)">
      {label}
      <div className="relative">
        <Input
          type={isPassword && showPassword ? 'text' : type}
          autoComplete={autoComplete}
          aria-invalid={error ? true : undefined}
          className={cn(isPassword && 'pr-8')}
          {...register(name, registerOptions)}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShowPassword((v) => !v)}
            tabIndex={-1}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-(--ink)"
          >
            {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
          </button>
        )}
      </div>
      {error && <p className="text-[11.5px] text-(--unpaid-ink)">{error}</p>}
    </label>
  );
}

export function FormRootError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-[12.5px] text-(--unpaid-ink)">{message}</p>;
}
