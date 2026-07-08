interface BarProps {
  pct: number;
  done?: boolean;
}

export function Bar({ pct, done }: Readonly<BarProps>) {
  return (
    <div className="bar">
      <i className={done ? 'done' : ''} style={{ width: Math.min(100, pct) + '%' }} />
    </div>
  );
}
