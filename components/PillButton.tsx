import Link from 'next/link';
import React from 'react';

type Props = {
  active: boolean;
  onClick?: () => void;
  href?: string;
  children?: React.ReactNode;
  value?: string | number | React.ReactNode;
};

export function PillButton({ active, onClick, href, children, value }: Readonly<Props>) {
  const className = 'ppd-ytab' + (active ? ' active' : '');

  if (href) {
    return (
      <Link href={href} className={className + ' no-underline'}>
        {value || children}
      </Link>
    );
  }

  return (
    <button className={className} onClick={onClick}>
      {value || children}
    </button>
  );
}
