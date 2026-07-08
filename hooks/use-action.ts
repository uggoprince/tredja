import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import type { ActionError } from '@/types';

export function useAction(): {
  run: (action: () => Promise<{ error: ActionError } | undefined>) => void;
  isPending: boolean;
} {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function run(action: () => Promise<{ error: ActionError } | undefined>) {
    startTransition(async () => {
      const result = await action();
      if (result?.error) {
        toast.error(result.error.message);
        return;
      }
      router.refresh();
    });
  }

  return { run, isPending };
}
