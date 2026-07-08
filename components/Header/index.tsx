'use client';

import './style.css';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { initialsOf } from '@/lib/helpers';
import { paths } from '@/lib/paths';

export function Header({ slug, orgName, orgTagline }: Readonly<{ slug: string; orgName: string; orgTagline: string }>) {
  const path = usePathname();
  const home = paths.org(slug);
  const projects = paths.orgProjects(slug);
  const years = paths.orgYears(slug);

  return (
    <header className="header-nav">
      <div className="header-nav-in mx-auto px-4 py-3 sm:px-10 sm:py-3.5 max-w-7xl">
        <div className="header-brand flex">
          <div className="header-mark">{initialsOf(orgName)}</div>
          <div className='hidden md:flex flex-col gap-1'>
            <div className="header-name">{orgName}</div>
            <div className="header-tag">{orgTagline}</div>
          </div>
        </div>
        <div className="header-navlinks">
          <Link href={home} className={path === home ? 'active' : ''}>Dues</Link>
          <Link href={projects} className={path === projects ? 'active' : ''}>Projects</Link>
          <Link href={years} className={path.startsWith(years) ? 'active' : ''}>Years</Link>
          {/* <span className="header-open"><Icon name="check" size={13} /> Open records</span> */}
        </div>
      </div>
    </header>
  );
}
