export function MicIcon({ color = "#fff", size = 30 }: { color?: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} aria-hidden>
      <rect x="9" y="3" width="6" height="12" rx="3" />
      <path d="M6 11a6 6 0 0012 0" stroke={color} strokeWidth="2" fill="none" />
      <rect x="11" y="17" width="2" height="4" />
    </svg>
  );
}
