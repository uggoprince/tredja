import {
  Rows3,
  Package,
  Users,
  Activity,
  Settings,
  Plus,
  Search,
  GripVertical,
  Coins,
  Check,
  ChevronRight,
  ChevronLeft,
  Receipt,
  ExternalLink,
  Link as LinkIcon,
  Bookmark,
  Filter,
  Download,
  Building2,
  type LucideIcon,
} from 'lucide-react';

const ICONS: Record<string, LucideIcon> = {
  dues: Rows3,
  project: Package,
  members: Users,
  activity: Activity,
  settings: Settings,
  plus: Plus,
  plusCol: Plus,
  search: Search,
  grip: GripVertical,
  coins: Coins,
  check: Check,
  chevR: ChevronRight,
  chevL: ChevronLeft,
  receipt: Receipt,
  external: ExternalLink,
  link: LinkIcon,
  note: Bookmark,
  filter: Filter,
  download: Download,
  building: Building2,
};

interface IconProps {
  name: string;
  size?: number;
  sw?: number;
  style?: React.CSSProperties;
  className?: string;
}

export function Icon({ name, size = 18, sw = 1.7, style, className }: Readonly<IconProps>) {
  const LucideIconComponent = ICONS[name];
  if (!LucideIconComponent) return null;

  return (
    <LucideIconComponent
      size={size}
      strokeWidth={sw}
      style={style}
      className={className}
      aria-hidden="true"
    />
  );
}
