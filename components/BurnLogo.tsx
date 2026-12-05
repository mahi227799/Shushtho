/* Logo for the Emergency Burn Unit section: a white flame over a small medical cross, on an orange-red shield.
   tone="green" draws the same mark on the app's green, for the Home card. */
export function BurnLogo({ size = 52, tone = "fire" }: { size?: number; tone?: "fire" | "green" }) {
  const g = tone === "green";
  const id = g ? "burnGg" : "burnG";
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Burn unit" style={{ flexShrink: 0, filter: g ? "drop-shadow(0 6px 14px rgba(20,170,120,.4))" : "drop-shadow(0 6px 14px rgba(255,100,40,.45))" }}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={g ? "#5FEBC0" : "#FFB547"} />
          <stop offset=".55" stopColor={g ? "#16B884" : "#FF6A3D"} />
          <stop offset="1" stopColor={g ? "#067F57" : "#D62839"} />
        </linearGradient>
      </defs>
      <path d="M32 3 L56 12 V30 C56 45 46 55 32 61 C18 55 8 45 8 30 V12 Z" fill={`url(#${id})`} />
      <path d="M32 3 L56 12 V30 C56 45 46 55 32 61 C18 55 8 45 8 30 V12 Z" fill="none" stroke="rgba(255,255,255,.35)" strokeWidth="1.5" />
      <path d="M32 10c1.5 6 8 8.5 8 16.5a8 8 0 0 1-16 0c0-3.5 1.8-6 3.6-7.6 0 2.7 1.3 4 2.7 4.5-.9-4.5 0-10 1.7-13.4z" fill="#fff" />
      <rect x="29.75" y="39" width="4.5" height="13" rx="1.2" fill="#fff" />
      <rect x="25.5" y="43.25" width="13" height="4.5" rx="1.2" fill="#fff" />
    </svg>
  );
}
