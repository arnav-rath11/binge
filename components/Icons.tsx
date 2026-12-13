type P = { className?: string };
const Svg = ({ className = "h-5 w-5", children }: P & { children: React.ReactNode }) => (
  <svg aria-hidden viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    {children}
  </svg>
);
export const PlayIcon = (p: P) => <Svg {...p}><path d="M7 4.5v15l12-7.500z" fill="currentColor" /></Svg>;
export const PauseIcon = (p: P) => <Svg {...p}><path d="M8 5v14M16 5v14" strokeWidth="4" /></Svg>;
export const HomeIcon = (p: P) => <Svg {...p}><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" /></Svg>;
export const FilmIcon = (p: P) => <Svg {...p}><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M8 4v16M16 4v16M3 9h5M3 15h5M16 9h5M16 15h5" /></Svg>;
export const SearchIcon = (p: P) => <Svg {...p}><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></Svg>;
export const UserIcon = (p: P) => <Svg {...p}><circle cx="12" cy="8" r="4" /><path d="M4 21c1-5 15-5 16 0" /></Svg>;
export const ListIcon = (p: P) => <Svg {...p}><path d="M6 3h12v18l-6-4-6 4z" /></Svg>;
export const GearIcon = (p: P) => <Svg {...p}><circle cx="12" cy="12" r="3.2" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9L7 7M17 17l2.100 2.100M19.100 4.900L17 7M7 17l-2.100 2.100" /></Svg>;
export const InfoIcon = (p: P) => <Svg {...p}><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.500v.01" /></Svg>;
export const SwapIcon = (p: P) => <Svg {...p}><path d="M4 8h14l-4-4M20 16H6l4 4" /></Svg>;
export const BackIcon = (p: P) => <Svg {...p}><path d="M20 12H5M11 5l-7 7 7 7" /></Svg>;
export const VolumeIcon = ({ muted, ...p }: P & { muted?: boolean }) => (
  <Svg {...p}><path d="M4 9v6h4l5 5V4L8 9z" fill="currentColor" />{muted ? <path d="M17 9l5 6M22 9l-5 6" /> : <path d="M17 8.500c2 2 2 5 0 7M19.500 6c3.500 3.500 3.500 8.500 0 12" />}</Svg>
);
export const FullscreenIcon = (p: P) => <Svg {...p}><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" /></Svg>;
/** Circular arrow with the number of seconds inside. */
export const SkipIcon = ({ seconds, forward, className }: P & { seconds: number; forward?: boolean }) => (
  <Svg className={className}>
    <g transform={forward ? "translate(24 0) scale(-1 1)" : undefined}><path d="M5 7.500A8.500 8.500 0 1 0 12 4H8M10.500 1.500L8 4l2.500 2.500" /></g>
    <text x="12" y="15.500" textAnchor="middle" fontSize="8" fontWeight="700" fill="currentColor" stroke="none">{seconds}</text>
  </Svg>
);
