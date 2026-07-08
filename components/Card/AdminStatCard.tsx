import { Icon } from '../Icon';

interface AdminStatCardProps {
  label: string;
  icon?: string;
  value: React.ReactNode;
  meta?: React.ReactNode;
  sm?: boolean;
  valueColor?: string;
  children?: React.ReactNode;
}

export function AdminStatCard({ label, icon, value, meta, sm, valueColor, children }: Readonly<AdminStatCardProps>) {
  return (
    <div className="scard">
      <div className="label">
        {icon && <Icon name={icon} size={14} className="ic" />}
        {label}
      </div>
      <div className={'val tabular' + (sm ? ' sm' : '')} style={valueColor ? { color: valueColor } : undefined}>
        {value}
      </div>
      {children}
      {meta != null && <div className="meta">{meta}</div>}
    </div>
  );
}
