/**
 * Icons.tsx
 * All SVG icons used in the project, copied from lucide-react source.
 * No external library needed.
 *
 * Usage: <MailIcon size={20} className={styles.icon} />
 * Color is controlled by CSS `color` property (uses currentColor).
 */

interface IconProps {
  size?: number;
  className?: string;
}

const base = (paths: React.ReactNode, size: number, className?: string) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {paths}
  </svg>
);

export const MailIcon = ({ size = 20, className }: IconProps) =>
  base(<><rect width="20" height="16" x="2" y="4" rx="2" /><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" /></>, size, className);

export const LockIcon = ({ size = 20, className }: IconProps) =>
  base(<><rect width="18" height="11" x="3" y="11" rx="2" ry="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></>, size, className);

export const EyeIcon = ({ size = 20, className }: IconProps) =>
  base(<><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></>, size, className);

export const EyeOffIcon = ({ size = 20, className }: IconProps) =>
  base(<><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" /><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" /><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" /><line x1="2" x2="22" y1="2" y2="22" /></>, size, className);

export const UserIcon = ({ size = 20, className }: IconProps) =>
  base(<><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>, size, className);

export const UsersIcon = ({ size = 20, className }: IconProps) =>
  base(<><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M22 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" /></>, size, className);

export const Building2Icon = ({ size = 20, className }: IconProps) =>
  base(<><path d="M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z" /><path d="M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2" /><path d="M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" /><path d="M10 6h4" /><path d="M10 10h4" /><path d="M10 14h4" /><path d="M10 18h4" /></>, size, className);

export const ArrowRightIcon = ({ size = 20, className }: IconProps) =>
  base(<><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></>, size, className);

export const ArrowLeftIcon = ({ size = 20, className }: IconProps) =>
  base(<><path d="m12 19-7-7 7-7" /><path d="M19 12H5" /></>, size, className);

export const CheckCircle2Icon = ({ size = 20, className }: IconProps) =>
  base(<><circle cx="12" cy="12" r="10" /><path d="m9 12 2 2 4-4" /></>, size, className);

export const UploadIcon = ({ size = 20, className }: IconProps) =>
  base(<><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" x2="12" y1="3" y2="15" /></>, size, className);

export const GlobeIcon = ({ size = 20, className }: IconProps) =>
  base(<><circle cx="12" cy="12" r="10" /><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" /><path d="M2 12h20" /></>, size, className);

export const FileTextIcon = ({ size = 20, className }: IconProps) =>
  base(<><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" /><path d="M10 9H8" /><path d="M16 13H8" /><path d="M16 17H8" /></>, size, className);

export const LayoutDashboardIcon = ({ size = 20, className }: IconProps) =>
  base(<><rect width="7" height="9" x="3" y="3" rx="1" /><rect width="7" height="5" x="14" y="3" rx="1" /><rect width="7" height="9" x="14" y="12" rx="1" /><rect width="7" height="5" x="3" y="16" rx="1" /></>, size, className);

export const BriefcaseIcon = ({ size = 20, className }: IconProps) =>
  base(<><path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" /><rect width="20" height="14" x="2" y="6" rx="2" /></>, size, className);

export const FileCheckIcon = ({ size = 20, className }: IconProps) =>
  base(<><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" /><path d="M14 2v4a2 2 0 0 0 2 2h4" /><path d="m9 15 2 2 4-4" /></>, size, className);

export const TargetIcon = ({ size = 20, className }: IconProps) =>
  base(<><circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="6" /><circle cx="12" cy="12" r="2" /></>, size, className);

export const TrendingUpIcon = ({ size = 20, className }: IconProps) =>
  base(<><polyline points="22 7 13.5 15.5 8.5 10.5 2 17" /><polyline points="16 7 22 7 22 13" /></>, size, className);

export const BookOpenIcon = ({ size = 20, className }: IconProps) =>
  base(<><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></>, size, className);

export const HistoryIcon = ({ size = 20, className }: IconProps) =>
  base(<><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" /><path d="M3 3v5h5" /><path d="M12 7v5l4 2" /></>, size, className);

export const SettingsIcon = ({ size = 20, className }: IconProps) =>
  base(<><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" /><circle cx="12" cy="12" r="3" /></>, size, className);

export const LogOutIcon = ({ size = 20, className }: IconProps) =>
  base(<><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" x2="9" y1="12" y2="12" /></>, size, className);

export const MenuIcon = ({ size = 20, className }: IconProps) =>
  base(<><line x1="4" x2="20" y1="12" y2="12" /><line x1="4" x2="20" y1="6" y2="6" /><line x1="4" x2="20" y1="18" y2="18" /></>, size, className);

export const XIcon = ({ size = 20, className }: IconProps) =>
  base(<><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>, size, className);

export const BellIcon = ({ size = 20, className }: IconProps) =>
  base(<><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" /><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" /></>, size, className);

export const LayoutIcon = ({ size = 20, className }: IconProps) =>
  base(<><rect width="18" height="18" x="3" y="3" rx="2" ry="2" /><line x1="3" x2="21" y1="9" y2="9" /><line x1="9" x2="9" y1="21" y2="9" /></>, size, className);

export const SearchIcon = ({ size = 20, className }: IconProps) =>
  base(<><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></>, size, className);

export const FilterIcon = ({ size = 20, className }: IconProps) =>
  base(<><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" /></>, size, className);

export const MapPinIcon = ({ size = 20, className }: IconProps) =>
  base(<><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" /></>, size, className);

export const StarIcon = ({ size = 20, className }: IconProps) =>
  base(<><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" /></>, size, className);

export const ClockIcon = ({ size = 20, className }: IconProps) =>
  base(<><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></>, size, className);

export const CalendarIcon = ({ size = 20, className }: IconProps) =>
  base(<><rect width="18" height="18" x="3" y="4" rx="2" ry="2" /><line x1="16" x2="16" y1="2" y2="6" /><line x1="8" x2="8" y1="2" y2="6" /><line x1="3" x2="21" y1="10" y2="10" /></>, size, className);

export const AlertCircleIcon = ({ size = 20, className }: IconProps) =>
  base(<><circle cx="12" cy="12" r="10" /><line x1="12" x2="12" y1="8" y2="12" /><line x1="12" x2="12.01" y1="16" y2="16" /></>, size, className);

export const ShieldIcon = ({ size = 20, className }: IconProps) =>
  base(<><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /></>, size, className);

export const PhoneIcon = ({ size = 20, className }: IconProps) =>
  base(<><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 14a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.62 3h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" /></>, size, className);

export const GraduationCapIcon = ({ size = 20, className }: IconProps) =>
  base(<><path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" /></>, size, className);

export const PlusIcon = ({ size = 20, className }: IconProps) =>
  base(<><path d="M5 12h14" /><path d="M12 5v14" /></>, size, className);

export const SaveIcon = ({ size = 20, className }: IconProps) =>
  base(<><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" /><polyline points="17 21 17 13 7 13 7 21" /><polyline points="7 3 7 8 15 8" /></>, size, className);

export const BookmarkIcon = ({ size = 20, className }: IconProps) =>
  base(<><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" /></>, size, className);

export const DollarSignIcon = ({ size = 20, className }: IconProps) =>
  base(<><line x1="12" x2="12" y1="2" y2="22" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></>, size, className);

export const XCircleIcon = ({ size = 20, className }: IconProps) =>
  base(<><circle cx="12" cy="12" r="10" /><path d="m15 9-6 6" /><path d="m9 9 6 6" /></>, size, className);

export const BarChart3Icon = ({ size = 20, className }: IconProps) =>
  base(<><line x1="18" x2="18" y1="20" y2="10"/><line x1="12" x2="12" y1="20" y2="4"/><line x1="6" x2="6" y1="20" y2="14"/></>, size, className);

export const AlertTriangleIcon = ({ size = 20, className }: IconProps) =>
  base(<><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><line x1="12" x2="12.01" y1="17" y2="17"/></>, size, className);

export const ShieldCheckIcon = ({ size = 20, className }: IconProps) =>
  base(<><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/></>, size, className);

export const MoreVerticalIcon = ({ size = 20, className }: IconProps) =>
  base(<><circle cx="12" cy="12" r="1"/><circle cx="12" cy="5" r="1"/><circle cx="12" cy="19" r="1"/></>, size, className);

export const EditIcon = ({ size = 20, className }: IconProps) =>
  base(<><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></>, size, className);

export const DownloadIcon = ({ size = 20, className }: IconProps) =>
  base(<><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></>, size, className);

export const UsersIcon2 = ({ size = 20, className }: IconProps) =>
  base(<><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></>, size, className);

export const TrendingDownIcon = ({ size = 20, className }: IconProps) =>
  base(<><polyline points="22 17 13.5 8.5 8.5 13.5 2 7"/><polyline points="16 17 22 17 22 11"/></>, size, className);

export const CheckIcon = ({ size = 20, className }: IconProps) =>
  base(<><path d="M20 6 9 17l-5-5"/></>, size, className);

export const EyeIcon2 = ({ size = 20, className }: IconProps) =>
  base(<><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></>, size, className);

export const ChevronLeftIcon = ({ size = 20, className }: IconProps) =>
  base(<><path d="m15 18-6-6 6-6"/></>, size, className);

export const ChevronRightIcon = ({ size = 20, className }: IconProps) =>
  base(<><path d="m9 18 6-6-6-6"/></>, size, className);

export const FlagIcon = ({ size = 20, className }: IconProps) =>
  base(<><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" x2="4" y1="22" y2="15"/></>, size, className);

export const PlayIcon = ({ size = 20, className }: IconProps) =>
  base(<><polygon points="6 3 20 12 6 21 6 3"/></>, size, className);

export const ArrowRightSmIcon = ({ size = 16, className }: IconProps) =>
  base(<><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></>, size, className);

export const MapIcon = ({ size = 20, className }: IconProps) =>
  base(<><path d="M14.106 5.553a2 2 0 0 0 1.788 0l3.659-1.83A1 1 0 0 1 21 4.619v12.764a1 1 0 0 1-.553.894l-4 2a2 2 0 0 1-1.788 0l-4.212-2.106a2 2 0 0 0-1.788 0l-3.659 1.83A1 1 0 0 1 3 19.381V6.618a1 1 0 0 1 .553-.894l4-2a2 2 0 0 1 1.788 0z"/><path d="M15 5.764v15"/><path d="M9 3.236v15"/></>, size, className);

export const MousePointerIcon = ({ size = 20, className }: IconProps) =>
  base(<><path d="m4 4 7.07 17 2.51-7.39L21 11.07z"/></>, size, className);

export const ActivityIcon = ({ size = 20, className }: IconProps) =>
  base(<><path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"/></>, size, className);

export const CompassIcon = ({ size = 20, className }: IconProps) =>
  base(<><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></>, size, className);

export const AwardIcon = ({ size = 20, className }: IconProps) =>
  base(<><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></>, size, className);

export const HomeIcon = ({ size = 20, className }: IconProps) =>
  base(<><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></>, size, className);

export const TrashIcon = ({ size = 20, className }: IconProps) =>
  base(<><path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></>, size, className);

export const GitHubIcon = ({ size = 20, className }: IconProps) =>
  base(<><path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/></>, size, className);

