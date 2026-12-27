import type { ReactNode } from "react";

type IconProps = { className?: string };

const Icon = ({ className = "size-6", children }: IconProps & { children: ReactNode }) => (
  <svg
    viewBox="0 0 24 24"
    className={className}
    fill="none"
    stroke="currentColor"
    strokeWidth={1.8}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden
  >
    {children}
  </svg>
);

export const HomeIcon = (props: IconProps) => (
  <Icon {...props}><path d="M4 11.5 12 4l8 7.5V20h-5.5v-5h-5v5H4z" /></Icon>
);
export const DumbbellIcon = (props: IconProps) => (
  <Icon {...props}><path d="M7 6.5v11M4 9v6M17 6.5v11M20 9v6M7 12h10" /></Icon>
);
export const PersonIcon = (props: IconProps) => (
  <Icon {...props}><circle cx="12" cy="8" r="3.8" /><path d="M4.5 20c.8-4 3.700-6 7.500-6s6.700 2 7.500 6" /></Icon>
);
export const BackIcon = (props: IconProps) => <Icon {...props}><path d="M19 12H5m6-6-6 6 6 6" /></Icon>;
export const ChevronDownIcon = (props: IconProps) => <Icon {...props}><path d="m6 9.500 6 6 6-6" /></Icon>;
export const ChevronLeftIcon = (props: IconProps) => <Icon {...props}><path d="m14.500 6-6 6 6 6" /></Icon>;
export const ChevronRightIcon = (props: IconProps) => <Icon {...props}><path d="m9.500 6 6 6-6 6" /></Icon>;
export const CheckIcon = (props: IconProps) => <Icon {...props}><path d="m5.500 12.500 4.500 4.500 8.500-10" /></Icon>;
export const TrophyIcon = ({ className = "size-4" }: IconProps) => (
  <Icon className={`${className} text-trophy`}>
    <path d="M7.500 4h9v6a4.500 4.500 0 0 1-9 0z" fill="currentColor" />
    <path d="M7.500 6H4c0 3 1.200 4.700 3.800 5M16.500 6H20c0 3-1.200 4.700-3.800 5M12 14.500V19m-3.500 1h7" />
  </Icon>
);
export const FlameIcon = ({ className = "size-5" }: IconProps) => (
  <Icon className={`${className} text-orange-500`}>
    <path d="M12 3c.5 3.500 5.500 5.500 5.500 11a5.500 5.500 0 0 1-11 0c0-2.200 1-3.800 2.200-5 .3 1.300.9 2 1.600 2.300C10.300 8.500 10.500 5.500 12 3z" fill="currentColor" />
  </Icon>
);
