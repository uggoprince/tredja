interface StatItemProps {
  label: string;
  value: React.ReactNode;
  green?: boolean;
}

export const StatItem = ({ label, value, green }: Readonly<StatItemProps>) => {
  return (
    <div className="bg-(--surface) border border-(--line) rounded-lg p-[13px_14px] max-w-65">
      <div className="font-mono text-[9.5px] tracking-[0.08em] uppercase text-muted-foreground">{label}</div>
      <div
        className={
          'font-mono text-[19px] font-semibold mt-1.25 [font-variant-numeric:tabular-nums]' +
          (green ? ' text-(--paid-ink)' : '')
        }
      >
        {value}
      </div>
    </div>
  );
};
