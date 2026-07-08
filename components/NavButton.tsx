import { Icon } from './Icon';

type Props = {
  icon: string;
  label: string;
  active: boolean;
  count?: number;
  onClick: () => void;
};

export function NavButton({ icon, label, active, count, onClick }: Readonly<Props>) {
  return (
    <button className={'nav-item' + (active ? ' active' : '')} onClick={onClick}>
      <Icon name={icon} size={17} className="ic" />
      {label}
      {count !== undefined && <span className="count">{count}</span>}
    </button>
  );
}
