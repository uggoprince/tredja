import './style.css';
import { initialsOf } from '@/lib/helpers';

export function Footer({ orgName, slug }: Readonly<{ orgName: string; slug: string }>) {
  return (
    <footer className="ppd-footer">
      <div className="header-mark sm">{initialsOf(orgName)}</div>
      <div className="ft">{orgName} keeps open books with Tredger · {slug}.tredger.ng</div>
    </footer>
  );
}
