/**
 * Generated artwork, used wherever a real photograph has not been supplied yet.
 *
 * Each service gets its own motif, gradient angle and shard layout, so the grid
 * reads as a designed set rather than ten copies of one placeholder. Everything
 * is inline SVG: no network request, sharp at any size, and themeable.
 *
 * Swap in a photo by setting "image" on the service in content/services.json.
 */

const SCHEMES = {
  mechanical: { a: "#ffc400", b: "#ff7a00", angle: 28, shards: [12, 34, 58] },
  service: { a: "#ff7a00", b: "#e31b1b", angle: 42, shards: [20, 46] },
  painting: { a: "#e31b1b", b: "#ff3131", angle: 15, shards: [8, 30, 52, 74] },
  ceramic: { a: "#ffc400", b: "#e31b1b", angle: 60, shards: [26, 50] },
  detailing: { a: "#ff7a00", b: "#ffc400", angle: 35, shards: [16, 40, 64] },
  tuning: { a: "#e31b1b", b: "#ff7a00", angle: 50, shards: [10, 38, 66] },
  mods: { a: "#ffc400", b: "#ff3131", angle: 22, shards: [24, 48, 72] },
  interior: { a: "#ff7a00", b: "#e31b1b", angle: 70, shards: [18, 44] },
  electrical: { a: "#ffc400", b: "#ff7a00", angle: 10, shards: [14, 36, 60, 80] },
  accessories: { a: "#e31b1b", b: "#ffc400", angle: 45, shards: [22, 54] },
};

/* Line-art motifs drawn in a 120 × 120 box. */
const MOTIFS = {
  // Gear and spanner
  mechanical: (
    <>
      <circle cx="48" cy="48" r="17" />
      <circle cx="48" cy="48" r="7" />
      <path d="M48 23v-9M48 82v-9M23 48h-9M82 48h-9M31 31l-6-6M71 71l6 6M65 31l6-6M31 65l-6 6" />
      <path d="M74 96a13 13 0 0 1-17-17l6 6 7-2 2-7-6-6a13 13 0 0 1 17 17z" />
      <path d="M74 96l18 18" />
    </>
  ),
  // Oil drop and dipstick
  service: (
    <>
      <path d="M60 18c14 19 22 29 22 40a22 22 0 1 1-44 0c0-11 8-21 22-40z" />
      <path d="M48 62a12 12 0 0 0 12 12" />
      <path d="M26 96h68" />
      <path d="M34 96v8M86 96v8" />
    </>
  ),
  // Spray gun with fan pattern
  painting: (
    <>
      <path d="M30 44h26v20H30z" />
      <path d="M38 64l-6 30h16l-4-30" />
      <path d="M56 50h12l6-8v32l-6-8H56" />
      <path d="M80 36c10 6 16 16 16 26s-6 20-16 26" />
      <path d="M88 46c5 3 8 9 8 16s-3 13-8 16" />
    </>
  ),
  // Shield with beading droplets
  ceramic: (
    <>
      <path d="M60 16l32 12v24c0 22-14 38-32 48-18-10-32-26-32-48V28z" />
      <circle cx="50" cy="48" r="6" />
      <circle cx="70" cy="62" r="8" />
      <circle cx="56" cy="74" r="4" />
    </>
  ),
  // Polisher head with sparkle
  detailing: (
    <>
      <circle cx="52" cy="62" r="24" />
      <circle cx="52" cy="62" r="11" />
      <path d="M52 38V26h18" />
      <path d="M88 24l4 11 11 4-11 4-4 11-4-11-11-4 11-4z" />
      <path d="M26 92l2 7 7 2-7 2-2 7-2-7-7-2 7-2z" />
    </>
  ),
  // Boost gauge
  tuning: (
    <>
      <circle cx="60" cy="60" r="34" />
      <path d="M36 84a34 34 0 1 1 48 0" />
      <path d="M60 60l22-16" />
      <circle cx="60" cy="60" r="4" />
      <path d="M38 48l-6-4M60 30v-7M82 48l6-4M88 72l7 2M32 74l-7 2" />
    </>
  ),
  // Car profile with motion arrows
  mods: (
    <>
      <path d="M18 72h84" />
      <path d="M26 72c0-6 4-14 10-18l12-8h22l16 14 12 4c4 1 6 4 6 8" />
      <circle cx="42" cy="78" r="9" />
      <circle cx="86" cy="78" r="9" />
      <path d="M8 50h22M4 60h18M12 40h14" />
    </>
  ),
  // Bucket seat
  interior: (
    <>
      <path d="M40 94V56c0-16 6-30 16-34h14c-6 8-8 20-8 34v38" />
      <path d="M38 94h48" />
      <path d="M62 70h22c6 0 10 4 10 10v14" />
      <path d="M46 36h16M46 48h12" />
    </>
  ),
  // Bolt inside a snowflake
  electrical: (
    <>
      <path d="M62 22L40 64h18l-6 34 26-44H60z" />
      <path d="M60 10v8M60 102v8M14 60h8M98 60h8" />
      <path d="M28 28l6 6M86 86l6 6M92 28l-6 6M34 86l-6 6" />
    </>
  ),
  // Dashcam
  accessories: (
    <>
      <rect x="26" y="40" width="54" height="36" rx="4" />
      <circle cx="53" cy="58" r="12" />
      <circle cx="53" cy="58" r="5" />
      <path d="M80 50l18-10v36l-18-10z" />
      <path d="M40 76v12h26V76" />
    </>
  ),
};

export default function ServiceArt({
  variant = "mechanical",
  className = "",
  label = "",
  dense = false,
}) {
  const s = SCHEMES[variant] ?? SCHEMES.mechanical;
  const motif = MOTIFS[variant] ?? MOTIFS.mechanical;
  const uid = `art-${variant}`;

  return (
    <svg
      viewBox="0 0 400 300"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={label || `${variant} artwork`}
      className={className}
    >
      <defs>
        <linearGradient id={`${uid}-g`} gradientTransform={`rotate(${s.angle})`}>
          <stop offset="0%" stopColor={s.a} />
          <stop offset="100%" stopColor={s.b} />
        </linearGradient>

        <linearGradient id={`${uid}-fade`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.72" />
        </linearGradient>

        {/* Woven carbon base */}
        <pattern id={`${uid}-carbon`} width="8" height="8" patternUnits="userSpaceOnUse">
          <rect width="8" height="8" fill="#0d0d10" />
          <path d="M0 0l8 8M8 0l-8 8" stroke="#ffffff" strokeOpacity="0.045" strokeWidth="1.4" />
        </pattern>

        <pattern id={`${uid}-grid`} width="40" height="40" patternUnits="userSpaceOnUse">
          <path d="M40 0H0V40" fill="none" stroke="#ffffff" strokeOpacity="0.05" strokeWidth="1" />
        </pattern>

        <clipPath id={`${uid}-clip`}>
          <rect width="400" height="300" />
        </clipPath>
      </defs>

      <g clipPath={`url(#${uid}-clip)`}>
        <rect width="400" height="300" fill={`url(#${uid}-carbon)`} />
        <rect width="400" height="300" fill={`url(#${uid}-grid)`} />

        {/* Diagonal speed shards */}
        <g opacity="0.9">
          {s.shards.map((x, i) => (
            <path
              key={x}
              d={`M${x * 4 - 60} 320L${x * 4 + 70} -20h${22 - i * 4}L${x * 4 + 92 - i * 4} 320z`}
              fill={`url(#${uid}-g)`}
              opacity={0.1 + i * 0.07}
            />
          ))}
        </g>

        {/* Headline shard, fully saturated */}
        <path
          d={`M${s.shards[0] * 4 + 6} 320L${s.shards[0] * 4 + 136} -20h10L${
            s.shards[0] * 4 + 16
          } 320z`}
          fill={`url(#${uid}-g)`}
          opacity="0.95"
        />

        {/* Motif */}
        <g
          transform={dense ? "translate(140 50) scale(1.65)" : "translate(222 56) scale(1.5)"}
          fill="none"
          stroke="#ffffff"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.9"
        >
          {motif}
        </g>

        <rect width="400" height="300" fill={`url(#${uid}-fade)`} />
      </g>
    </svg>
  );
}

export const ART_VARIANTS = Object.keys(SCHEMES);

/**
 * Just the line-art motif, no background. Used where a service needs to be
 * recognisable at a glance — inside the instrument cluster, where a full
 * artwork panel would be too busy and a photograph does not exist yet.
 *
 * Inherits colour from `currentColor`.
 */
export function ServiceIcon({ variant = "mechanical", strokeWidth = 3.2, className = "" }) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {MOTIFS[variant] ?? MOTIFS.mechanical}
    </svg>
  );
}
