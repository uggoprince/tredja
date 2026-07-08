import Link from 'next/link';
import { paths } from '@/lib/paths';

export default function OrgNotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 font-mono text-muted-foreground bg-(--paper) px-4">
      <p className="text-[15px] text-center">This organization doesn&apos;t exist.</p>
      <Link href={paths.home()} className="text-[13px] text-(--accent-ink) no-underline">
        Back to Tredger
      </Link>
    </div>
  );
}
