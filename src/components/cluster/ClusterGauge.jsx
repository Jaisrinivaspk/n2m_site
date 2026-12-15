"use client";

/**
 * One instrument dial, built to the supplied reference photograph.
 *
 * Reference anatomy, working inward from the rim:
 *   · machined metal bezel, recessed well, glass over the face
 *   · chunky white major ticks with four thin minors between them
 *   · white numerals set inside the ticks
 *   · a red zone on the outer edge (tachometer only)
 *   · a tapered needle on a machined pivot, with a short counterweight tail
 *   · a small scale label above the hub ("km/h", "x1000/min")
 *   · a shallow secondary arc slung below the dial (fuel / coolant)
 *
 * The geometry is unchanged from the flat version — same viewBox, same centre,
 * same tick radii, same sweep — so the dial reads at exactly the size and
 * position it always has. What changed is the material: the face is now sunk
 * into a machined bezel, lit from the upper left, with glass over it.
 *
 * PERFORMANCE: nothing that moves every frame carries an SVG filter or a CSS
 * drop-shadow. Blur filters re-rasterise whenever the filtered subtree changes,
 * so the needle glow and the arc bloom are built from stacked wide/narrow
 * shapes at low opacity instead. Filters are used only on static furniture,
 * where the browser rasterises once and caches.
 *
 * viewBox is 400×400 with the dial centred at (200, 190); the extra room at
 * the bottom is for the secondary arc.
 */

export const GVB = 400;
export const GCX = 200;
export const GCY = 190;

const R_RIM = 178; // outer end of every tick
const R_MAJOR_IN = 160;
const R_MINOR_IN = 170;
const R_NUM = 136;
const R_ZONE = 174;
const R_SUB = 170; // secondary arc, inset into the dial face below the hub
const R_NEEDLE = 152;
const R_TAIL = 30;

/* Bezel occupies the band between the tick ring and the viewBox edge. */
const R_WELL = 181; // inner lip of the bezel — the dial sits below this
const R_BEZEL_IN = 183;
const R_BEZEL_OUT = 197;
const R_PROGRESS = 182;
const R_LED = 192; // shift lights, mounted in the bezel at the top

export const SWEEP_START = -130;
export const SWEEP_END = 130;

/* The secondary arc is swept clockwise through the bottom of the dial, so
   141° is its RIGHT-hand end and 219° its LEFT. Naming them start/end and
   assuming left-to-right printed the scales mirrored. */
export const SUB_RIGHT = 150;
export const SUB_LEFT = 210;

/** Polar → cartesian, 0° at the top, increasing clockwise.
 *  Rounded to 3dp so server and client emit identical markup — raw
 *  Math.sin/cos differ in their last bits between Node and the browser, and
 *  React reports every one as a hydration mismatch. */
function pol(deg, r, cy = GCY) {
  const t = (deg * Math.PI) / 180;
  return [
    Math.round((GCX + r * Math.sin(t)) * 1000) / 1000,
    Math.round((cy - r * Math.cos(t)) * 1000) / 1000,
  ];
}

function arc(a1, a2, r) {
  const [x1, y1] = pol(a1, r);
  const [x2, y2] = pol(a2, r);
  return `M ${x1} ${y1} A ${r} ${r} 0 ${Math.abs(a2 - a1) > 180 ? 1 : 0} 1 ${x2} ${y2}`;
}

export const scaleFor = (min, max) => (v) =>
  SWEEP_START + ((SWEEP_END - SWEEP_START) * (v - min)) / (max - min);

/** How many discrete segments the redline is broken into. */
const REDLINE_SEGMENTS = 7;
/** Shift lights across the top of the bezel. */
export const SHIFT_LIGHTS = 7;
const LED_SPAN = 54; // degrees either side of top

export default function ClusterGauge({
  id,
  min,
  max,
  majorStep,
  minorsPerMajor = 4,
  /** Values to print. Defaults to every major. */
  labelFor = (v) => String(v),
  skipLabel = () => false,
  scaleLabel,
  redFrom,
  sub, // { left, mid, right, redTail?: boolean }
  needleRef,
  subNeedleRef,
  progressRef,
  progressCoreRef,
  /** <g> of redline segments, lit progressively by the cluster. */
  redlineRef,
  /** <g> of shift-light LEDs, lit progressively by the cluster. */
  shiftLightsRef,
  /** Ring that glows as the needle climbs. */
  edgeGlowRef,
  /** Diagonal reflection band travelling across the glass. */
  sweepRef,
  /** Ring pulsed once per gear change. */
  pulseRef,
  /** Extra SVG drawn on the face, above the needle and hub. */
  children,
  className = "",
}) {
  const toAngle = scaleFor(min, max);

  const majors = [];
  for (let v = min; v <= max + 1e-6; v += majorStep) {
    const a = toAngle(v);
    const [x1, y1] = pol(a, R_MAJOR_IN);
    const [x2, y2] = pol(a, R_RIM);
    const [nx, ny] = pol(a, R_NUM);
    majors.push({ v, x1, y1, x2, y2, nx, ny });
  }

  const minors = [];
  for (let v = min; v < max - 1e-6; v += majorStep) {
    for (let k = 1; k < minorsPerMajor; k++) {
      const a = toAngle(v + (majorStep * k) / minorsPerMajor);
      const [x1, y1] = pol(a, R_MINOR_IN);
      const [x2, y2] = pol(a, R_RIM);
      minors.push({ x1, y1, x2, y2 });
    }
  }

  // Secondary arc: five ticks across a shallow sweep under the dial.
  const subTicks = [];
  if (sub) {
    for (let i = 0; i <= 4; i++) {
      const a = SUB_RIGHT + ((SUB_LEFT - SUB_RIGHT) * i) / 4;
      const [x1, y1] = pol(a, R_SUB - 9);
      const [x2, y2] = pol(a, R_SUB);
      subTicks.push({ x1, y1, x2, y2 });
    }
  }

  /* Redline broken into discrete illuminated segments rather than one bar. */
  const redSegments = [];
  if (redFrom != null) {
    const a1 = toAngle(redFrom);
    const a2 = toAngle(max);
    const span = (a2 - a1) / REDLINE_SEGMENTS;
    for (let i = 0; i < REDLINE_SEGMENTS; i++) {
      redSegments.push(arc(a1 + i * span + span * 0.11, a1 + (i + 1) * span - span * 0.11, R_ZONE));
    }
  }

  /* Shift lights, mounted in the bezel across the top of the dial. */
  const leds = [];
  if (shiftLightsRef) {
    for (let i = 0; i < SHIFT_LIGHTS; i++) {
      const a = -LED_SPAN + (2 * LED_SPAN * i) / (SHIFT_LIGHTS - 1);
      const [x, y] = pol(a, R_LED);
      // Last two are the "change up now" pair, in red.
      leds.push({ x, y, hot: i >= SHIFT_LIGHTS - 2, a });
    }
  }

  return (
    <svg
      viewBox={`0 0 ${GVB} ${GVB}`}
      className={`h-full w-full ${className}`}
      aria-hidden="true"
    >
      <defs>
        {/* Dial face: sunk, lit from the upper left, falling to near-black at
            the lower right. This is what sells the recess. */}
        <radialGradient id={`${id}-face`} cx="38%" cy="28%" r="86%">
          <stop offset="0%" stopColor="#232327" />
          <stop offset="42%" stopColor="#121214" />
          <stop offset="78%" stopColor="#0a0a0b" />
          <stop offset="100%" stopColor="#030304" />
        </radialGradient>

        {/* Machined metal. Alternating stops read as a turned surface catching
            light at four points around the ring. */}
        <linearGradient id={`${id}-metal`} x1="0.12" y1="0" x2="0.88" y2="1">
          <stop offset="0%" stopColor="#d8dade" />
          <stop offset="12%" stopColor="#8e9096" />
          <stop offset="26%" stopColor="#4a4b50" />
          <stop offset="40%" stopColor="#25262a" />
          <stop offset="52%" stopColor="#6d6f75" />
          <stop offset="64%" stopColor="#2a2b2f" />
          <stop offset="80%" stopColor="#53555b" />
          <stop offset="92%" stopColor="#9b9da3" />
          <stop offset="100%" stopColor="#4c4e53" />
        </linearGradient>

        {/* Inner chrome lip — brighter, and lit from the opposite side so the
            bezel reads as a rounded ring rather than a flat band. */}
        <linearGradient id={`${id}-chrome`} x1="0.85" y1="0.05" x2="0.2" y2="1">
          <stop offset="0%" stopColor="#f2f3f5" />
          <stop offset="22%" stopColor="#9a9ca2" />
          <stop offset="45%" stopColor="#3b3c41" />
          <stop offset="70%" stopColor="#8b8d93" />
          <stop offset="100%" stopColor="#d3d5d9" />
        </linearGradient>

        {/* Ambient occlusion in the well: dark where the face meets the lip. */}
        <radialGradient id={`${id}-ao`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#000" stopOpacity="0" />
          <stop offset="82%" stopColor="#000" stopOpacity="0" />
          <stop offset="94%" stopColor="#000" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.85" />
        </radialGradient>

        {/* Glass: a broad highlight across the upper left of the face. */}
        <linearGradient id={`${id}-glass`} x1="0.1" y1="0" x2="0.75" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.1" />
          <stop offset="38%" stopColor="#ffffff" stopOpacity="0.028" />
          <stop offset="62%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0.012" />
        </linearGradient>

        {/* The travelling reflection band. */}
        <linearGradient id={`${id}-sweep`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
          <stop offset="45%" stopColor="#ffffff" stopOpacity="0.055" />
          <stop offset="55%" stopColor="#dfe8ff" stopOpacity="0.075" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>

        {/* Needle body, light along one edge and shaded along the other so it
            reads as a tapered prism rather than a flat sliver. */}
        <linearGradient id={`${id}-needle`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#8f1409" />
          <stop offset="34%" stopColor="#E8372A" />
          <stop offset="52%" stopColor="#ff6a4d" />
          <stop offset="70%" stopColor="#d8291c" />
          <stop offset="100%" stopColor="#71100a" />
        </linearGradient>

        {/* Machined pivot. */}
        <radialGradient id={`${id}-hub`} cx="34%" cy="28%" r="78%">
          <stop offset="0%" stopColor="#c6c8cd" />
          <stop offset="34%" stopColor="#74767c" />
          <stop offset="68%" stopColor="#35363b" />
          <stop offset="100%" stopColor="#16171a" />
        </radialGradient>

        {/* Woven carbon, very low contrast — reads as texture, not pattern. */}
        <pattern id={`${id}-carbon`} width="7" height="7" patternUnits="userSpaceOnUse">
          <rect width="7" height="7" fill="transparent" />
          <path d="M0 0l7 7M7 0l-7 7" stroke="#ffffff" strokeOpacity="0.03" strokeWidth="1.4" />
        </pattern>

        {/* Fine turned rings across the face, like a machined dial plate. */}
        <pattern id={`${id}-turn`} width="400" height="4" patternUnits="userSpaceOnUse">
          <rect width="400" height="4" fill="transparent" />
          <rect width="400" height="1" fill="#ffffff" fillOpacity="0.012" />
        </pattern>

        {/* Static only — the furniture under it never changes, so the browser
            rasterises this once. Never applied to the needle. */}
        <filter id={`${id}-soft`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="4" />
        </filter>

        <clipPath id={`${id}-faceclip`}>
          <circle cx={GCX} cy={GCY} r={R_WELL} />
        </clipPath>
      </defs>

      {/* ================= HOUSING / BEZEL ================= */}

      {/* Contact shadow under the bezel, grounding it on the dashboard. */}
      <circle
        cx={GCX}
        cy={GCY + 3}
        r={R_BEZEL_OUT - 4}
        fill="#000"
        opacity="0.6"
        filter={`url(#${id}-soft)`}
      />

      {/* Bezel body */}
      <circle
        cx={GCX}
        cy={GCY}
        r={(R_BEZEL_IN + R_BEZEL_OUT) / 2}
        fill="none"
        stroke={`url(#${id}-metal)`}
        strokeWidth={R_BEZEL_OUT - R_BEZEL_IN}
      />
      {/* Outer edge catch-light and inner chrome lip */}
      <circle
        cx={GCX}
        cy={GCY}
        r={R_BEZEL_OUT - 0.8}
        fill="none"
        stroke={`url(#${id}-chrome)`}
        strokeWidth="1.6"
        opacity="0.75"
      />
      <circle
        cx={GCX}
        cy={GCY}
        r={R_BEZEL_IN + 1.6}
        fill="none"
        stroke={`url(#${id}-chrome)`}
        strokeWidth="2.6"
      />
      {/* Hard shadow where the lip overhangs the face */}
      <circle
        cx={GCX}
        cy={GCY}
        r={R_WELL + 1}
        fill="none"
        stroke="#000"
        strokeOpacity="0.9"
        strokeWidth="3"
      />

      {/* ================= DIAL FACE ================= */}

      <g clipPath={`url(#${id}-faceclip)`}>
        <circle cx={GCX} cy={GCY} r={R_WELL} fill={`url(#${id}-face)`} />
        <circle cx={GCX} cy={GCY} r={R_WELL} fill={`url(#${id}-turn)`} />
        <circle cx={GCX} cy={GCY} r={R_WELL} fill={`url(#${id}-carbon)`} />
        {/* Occlusion where the face meets the well wall */}
        <circle cx={GCX} cy={GCY} r={R_WELL} fill={`url(#${id}-ao)`} />

        {/* Edge illumination — the dial lighting coming up as revs build. */}
        <circle
          ref={edgeGlowRef}
          cx={GCX}
          cy={GCY}
          r={R_WELL - 7}
          fill="none"
          stroke="#FF5A2E"
          strokeWidth="13"
          opacity="0"
        />
        {/* Pulsed once per gear change. */}
        <circle
          ref={pulseRef}
          cx={GCX}
          cy={GCY}
          r={R_WELL - 4}
          fill="none"
          stroke="#FFB38A"
          strokeWidth="3"
          opacity="0"
        />
      </g>

      {/* Faint red accent ring just inside the scale, as in the reference */}
      <circle
        cx={GCX}
        cy={GCY}
        r={R_MAJOR_IN - 7}
        fill="none"
        stroke="#E8372A"
        strokeOpacity="0.2"
        strokeWidth="1.5"
      />

      {/* ================= SCALE ================= */}

      {/* Segmented redline */}
      {redSegments.length > 0 && (
        <g ref={redlineRef}>
          {redSegments.map((d, i) => (
            <g key={i}>
              <path d={d} fill="none" stroke="#5e120c" strokeWidth="6.5" strokeLinecap="butt" />
              <path
                d={d}
                fill="none"
                stroke="#FF3B22"
                strokeWidth="6.5"
                strokeLinecap="butt"
                opacity="0.32"
                data-seg={i}
              />
            </g>
          ))}
        </g>
      )}

      {/* Progress arc. Two stacked strokes instead of a drop-shadow: the wide
          one is the bloom, the narrow one the filament. Both sweep together. */}
      <path
        d={arc(SWEEP_START, SWEEP_END, R_PROGRESS)}
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.06"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        ref={progressRef}
        d={arc(SWEEP_START, SWEEP_END, R_PROGRESS)}
        fill="none"
        stroke="#FF542E"
        strokeOpacity="0.28"
        strokeWidth="9"
        strokeLinecap="round"
        pathLength="1"
        strokeDasharray="1"
        strokeDashoffset="1"
      />
      <path
        d={arc(SWEEP_START, SWEEP_END, R_PROGRESS)}
        fill="none"
        stroke="#FFB38A"
        strokeWidth="2.6"
        strokeLinecap="round"
        pathLength="1"
        strokeDasharray="1"
        strokeDashoffset="1"
        ref={progressCoreRef}
      />

      {/* Ticks. Each major gets a dark companion offset outward by a hair, so
          the white bar looks like it stands proud of the face. */}
      <g stroke="#0a0a0b" strokeLinecap="butt" opacity="0.9">
        {majors.map((t) => (
          <line
            key={t.v}
            x1={t.x1}
            y1={t.y1 + 2}
            x2={t.x2}
            y2={t.y2 + 2}
            strokeWidth="6"
          />
        ))}
      </g>
      <g stroke="#C9C6C2" strokeLinecap="butt">
        {minors.map((t, i) => (
          <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} strokeWidth="2" opacity="0.8" />
        ))}
      </g>
      <g stroke="#F6F4F1" strokeLinecap="butt">
        {majors.map((t) => (
          <line key={t.v} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} strokeWidth="5.5" />
        ))}
      </g>

      {/* Numerals, with a soft dark double behind them for lift */}
      <g
        fontFamily="var(--font-barlow-condensed), sans-serif"
        fontStyle="italic"
        fontWeight="600"
        fontSize="30"
        textAnchor="middle"
        dominantBaseline="central"
      >
        {majors
          .filter((t) => !skipLabel(t.v))
          .map((t) => (
            <text key={`s${t.v}`} x={t.nx} y={t.ny + 2} fill="#000" opacity="0.75">
              {labelFor(t.v)}
            </text>
          ))}
        {majors
          .filter((t) => !skipLabel(t.v))
          .map((t) => (
            <text key={t.v} x={t.nx} y={t.ny} fill="#F6F4F1">
              {labelFor(t.v)}
            </text>
          ))}
      </g>

      {/* Scale unit, printed above the hub */}
      {scaleLabel && (
        <text
          x={GCX}
          y={GCY - 44}
          fill="#CFCCC8"
          fontFamily="var(--font-inter), system-ui, sans-serif"
          fontStyle="italic"
          fontSize="22"
          textAnchor="middle"
        >
          {scaleLabel}
        </text>
      )}

      {/* ================= SHIFT LIGHTS ================= */}

      {leds.length > 0 && (
        <g ref={shiftLightsRef}>
          {leds.map((l, i) => (
            <g key={i}>
              {/* Recessed lens housing */}
              <circle cx={l.x} cy={l.y} r="4.6" fill="#141416" stroke="#5c5e64" strokeWidth="0.8" />
              <circle cx={l.x} cy={l.y} r="4.6" fill="none" stroke="#000" strokeOpacity="0.7" strokeWidth="1.6" />
              {/* Lamp — opacity driven by the cluster */}
              <circle
                cx={l.x}
                cy={l.y}
                r="3"
                fill={l.hot ? "#FF2E18" : "#FFA42E"}
                opacity="0.08"
                data-led={i}
              />
              {/* Bloom, same driver */}
              <circle
                cx={l.x}
                cy={l.y}
                r="7.5"
                fill={l.hot ? "#FF2E18" : "#FFA42E"}
                opacity="0"
                data-led-bloom={i}
              />
            </g>
          ))}
        </g>
      )}

      {/* ================= SECONDARY ARC ================= */}

      {sub && (
        <g>
          {/* Shallow recess pressed into the dial face. Darker than the face
              around it, with a lit lower lip — a dish, not a hole. */}
          <path
            d={arc(SUB_RIGHT - 8, SUB_LEFT + 8, R_SUB)}
            fill="none"
            stroke="#060607"
            strokeOpacity="0.85"
            strokeWidth="26"
            strokeLinecap="round"
          />
          <path
            d={arc(SUB_RIGHT - 8, SUB_LEFT + 8, R_SUB + 12)}
            fill="none"
            stroke="#000"
            strokeOpacity="0.6"
            strokeWidth="2"
          />
          <path
            d={arc(SUB_RIGHT - 8, SUB_LEFT + 8, R_SUB - 12)}
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.07"
            strokeWidth="1.4"
          />
          <path d={arc(SUB_RIGHT, SUB_LEFT, R_SUB)} fill="none" stroke="#56575c" strokeWidth="1.5" />
          {sub.redTail && (
            <path
              d={arc(SUB_RIGHT, SUB_RIGHT + (SUB_LEFT - SUB_RIGHT) * 0.2, R_SUB)}
              fill="none"
              stroke="#E8372A"
              strokeWidth="3"
            />
          )}
          <g stroke="#E8E5E2" strokeWidth="2.5">
            {subTicks.map((t, i) => (
              <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} />
            ))}
          </g>

          {/* Secondary needle, pivoting on the same centre */}
          <g ref={subNeedleRef} transform={`rotate(${SUB_LEFT} ${GCX} ${GCY})`}>
            <line
              x1={GCX}
              y1={GCY - (R_SUB - 16)}
              x2={GCX}
              y2={GCY - (R_SUB - 2)}
              stroke="#E8372A"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          </g>

          {[
            [sub.left, SUB_LEFT],
            [sub.mid, (SUB_RIGHT + SUB_LEFT) / 2],
            [sub.right, SUB_RIGHT],
          ].map(([text, a], i) => {
            const [x, y] = pol(a, R_SUB - 27);
            return (
              <text
                key={i}
                x={x}
                y={y}
                fill="#C9C6C3"
                fontFamily="var(--font-inter), system-ui, sans-serif"
                fontSize="17"
                textAnchor="middle"
                dominantBaseline="central"
              >
                {text}
              </text>
            );
          })}
        </g>
      )}

      {/* ================= NEEDLE ================= */}

      <g ref={needleRef} transform={`rotate(${SWEEP_START} ${GCX} ${GCY})`}>
        {/* Cast shadow on the dial face. Offset to one side of the needle and
            carried inside the rotating group — no filter, so it costs nothing
            per frame. */}
        <path
          d={`M ${GCX - 4.6 + 5} ${GCY + R_TAIL + 4} L ${GCX - 1.6 + 5} ${GCY - R_NEEDLE + 4} L ${GCX + 1.6 + 5} ${GCY - R_NEEDLE + 4} L ${GCX + 4.6 + 5} ${GCY + R_TAIL + 4} Z`}
          fill="#000"
          opacity="0.5"
        />
        {/* Soft bloom, built from geometry rather than a blur filter */}
        <path
          d={`M ${GCX - 7} ${GCY + R_TAIL} L ${GCX - 3.2} ${GCY - R_NEEDLE} L ${GCX + 3.2} ${GCY - R_NEEDLE} L ${GCX + 7} ${GCY + R_TAIL} Z`}
          fill="#FF3B22"
          opacity="0.16"
        />
        {/* Counterweight tail */}
        <path
          d={`M ${GCX - 6.4} ${GCY - 4} L ${GCX - 4.4} ${GCY + R_TAIL} L ${GCX + 4.4} ${GCY + R_TAIL} L ${GCX + 6.4} ${GCY - 4} Z`}
          fill="#2b2c30"
        />
        {/* Tapered body */}
        <path
          d={`M ${GCX - 4.8} ${GCY + 8} L ${GCX - 1.5} ${GCY - R_NEEDLE} L ${GCX + 1.5} ${GCY - R_NEEDLE} L ${GCX + 4.8} ${GCY + 8} Z`}
          fill={`url(#${id}-needle)`}
        />
        {/* Specular edge running the length of the blade */}
        <path
          d={`M ${GCX - 1.5} ${GCY + 8} L ${GCX - 0.45} ${GCY - R_NEEDLE} L ${GCX + 0.3} ${GCY - R_NEEDLE} L ${GCX + 0.6} ${GCY + 8} Z`}
          fill="#ffd9cf"
          opacity="0.5"
        />
        {/* Hot tip */}
        <path
          d={`M ${GCX - 1.72} ${GCY - R_NEEDLE + 34} L ${GCX - 1.1} ${GCY - R_NEEDLE} L ${GCX + 1.1} ${GCY - R_NEEDLE} L ${GCX + 1.72} ${GCY - R_NEEDLE + 34} Z`}
          fill="#FFE2D7"
        />
      </g>

      {/* ================= PIVOT ================= */}

      {/* Machined hub, stacked rings from a dark collar up to a bright cap. */}
      <circle cx={GCX} cy={GCY + 2} r="21" fill="#000" opacity="0.6" />
      <circle cx={GCX} cy={GCY} r="20" fill={`url(#${id}-hub)`} />
      <circle cx={GCX} cy={GCY} r="20" fill="none" stroke="#0b0b0c" strokeWidth="1.2" />
      <circle cx={GCX} cy={GCY} r="15.5" fill="none" stroke="#0d0d0f" strokeWidth="2.4" opacity="0.8" />
      <circle cx={GCX} cy={GCY} r="12" fill={`url(#${id}-hub)`} />
      <circle cx={GCX} cy={GCY} r="12" fill="none" stroke="#b9bbc0" strokeWidth="0.9" opacity="0.5" />
      <circle cx={GCX} cy={GCY} r="5.4" fill="#0a0a0b" />
      {/* Specular dot, upper left, matching the light direction everywhere else */}
      <ellipse cx={GCX - 6.5} cy={GCY - 7} rx="4.6" ry="3.2" fill="#ffffff" opacity="0.3" transform={`rotate(-38 ${GCX - 6.5} ${GCY - 7})`} />

      {/* ================= GLASS ================= */}

      <g clipPath={`url(#${id}-faceclip)`} pointerEvents="none">
        {/* Standing highlight across the upper left */}
        <circle cx={GCX} cy={GCY} r={R_WELL} fill={`url(#${id}-glass)`} />
        {/* Travelling reflection. Parked off to the left; the cluster slides it
            across occasionally. Transform-only, so it stays on the GPU. */}
        <g ref={sweepRef} style={{ transform: "translateX(-460px)" }}>
          <rect
            x={GCX - 120}
            y={GCY - 300}
            width="150"
            height="600"
            fill={`url(#${id}-sweep)`}
            transform={`rotate(24 ${GCX} ${GCY})`}
          />
        </g>
      </g>

      {children}
    </svg>
  );
}
