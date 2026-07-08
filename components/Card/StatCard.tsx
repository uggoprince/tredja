import { cn } from "@/lib/utils";

const TINTS = {
  green: "bg-[linear-gradient(135deg,#f0fdf4,#dcfce7)]",
  blue: "bg-[linear-gradient(135deg,#eff6ff,#dbeafe)]",
  amber: "bg-[linear-gradient(135deg,#fffbeb,#fef3c7)]",
  purple: "bg-[linear-gradient(135deg,#faf5ff,#f3e8ff)]",
} as const;

type Tint = keyof typeof TINTS;

interface StatCardProps {
    label: string;
    value: string;
    sub?: string;
    green?: boolean
    tint?: Tint;
    className?: string;
}

export const StatCard = ({ label, value, sub, green, tint, className }: Readonly<StatCardProps>) => {
  return (
    <div className={cn("max-w-65 border border-(--line) rounded-lg py-4 px-4.5 shadow-(--shadow-card)", tint ? TINTS[tint] : "bg-(--surface)", className)}>
      <div className="font-mono text-[10px] tracking-[0.09em] uppercase text-primary-400 whitespace-nowrap">{label}</div>
      <div className={'font-mono text-[19px] font-semibold mt-1.25 tabular-nums' + (green ? ' text-(--paid-ink)' : '')}>{value}</div>
      {sub ? <div className="text-xs text-muted-foreground mt-2 whitespace-nowrap">{sub}</div> : null}
    </div>
  );
}
