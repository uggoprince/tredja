import './style.css';
import { NavButton } from '../NavButton';
import { Icon } from '../Icon';
import { initialsOf } from '@/lib/helpers';
import { logout } from '@/api/actions/auth/logout';

const NAV = [
  { key: 'dues', label: 'Years / Dues', icon: 'dues' },
  { key: 'projects', label: 'Projects', icon: 'project' },
  { key: 'members', label: 'Members', icon: 'members' },
  { key: 'activity', label: 'Activity', icon: 'activity' },
  { key: 'settings', label: 'Settings', icon: 'settings' },
];

type Props = {
  nav: string;
  setNav: (key: string) => void;
  setOpenProject: (id: string | null) => void;
  slug: string;
  orgName: string;
  treasurerName: string;
  memberCount: number;
  projectCount: number;
};

export function Sidebar({ nav, setNav, setOpenProject, slug, orgName, treasurerName, memberCount, projectCount }: Readonly<Props>) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="mark">{initialsOf(orgName)}</div>
        <div>
        <div className="name">{orgName}</div>
          <div className="sub">Tredger · Admin</div>
        </div>
      </div>
      <nav className="px-3 py-3.5 flex flex-col gap-0.5 flex-1">
        <div className="nav-label">Books</div>
        {NAV.map((n) => {
          const counts: Record<string, number> = { members: memberCount, projects: projectCount };
          const count = counts[n.key];
          return (
            <NavButton
              key={n.key}
              icon={n.icon}
              label={n.label}
              active={nav === n.key}
              count={count}
              onClick={() => { setNav(n.key); setOpenProject(null); }}
            />
          );
        })}
      </nav>
      <div className="sidebar-foot">
        <div className="avatar">{initialsOf(treasurerName)}</div>
        <div>
          <div className="who">{treasurerName || '—'}</div>
          <div className="role">Treasurer · Admin</div>
        </div>
        <button className="logout-btn" onClick={() => logout(slug)} aria-label="Log out" title="Log out">
          <Icon name="external" size={15} />
        </button>
      </div>
    </aside>
  );
}
