"use client";

/**
 * Technical illustration for the centre of the cluster — one per service.
 *
 * These replace the single static line icon. Each is a workshop schematic of
 * the job itself, drawn in the dial's own palette so it reads as part of the
 * instrument rather than a sticker on top of it: white line work, orange for
 * whatever is live, red only for a warning or a heat path.
 *
 * Everything animates in CSS (see the `sch-*` keyframes in globals.css), so a
 * service change costs no JavaScript beyond React swapping the subtree. The
 * caller remounts via `key`, which restarts every animation from the top.
 *
 * `pathLength="1"` on the drawn strokes means the draw-on timing is identical
 * whatever the real path length is, so a long outline and a short one finish
 * together instead of one crawling behind the other.
 *
 * Nothing here claims to depict a specific vehicle or a measured reading.
 */

const VB = "0 0 240 160";

/* Shared line weights, so ten illustrations look like one set. */
const LINE = {
  fill: "none",
  stroke: "#D8D5D2",
  strokeWidth: 2.6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};
const FAINT = { ...LINE, stroke: "#6E6E74", strokeWidth: 1.8 };
const HOT = { ...LINE, stroke: "#FF542E", strokeWidth: 2.8 };

/** A stroke that draws itself on, in order. */
const draw = (i = 0, dur = 0.42) => ({
  pathLength: 1,
  strokeDasharray: 1,
  strokeDashoffset: 1,
  style: { animation: `sch-draw ${dur}s ease-out ${0.05 + i * 0.055}s forwards` },
});

/** A node that blinks in sequence — diagnostic points, flow markers. */
const blip = (i = 0) => ({
  style: { animation: `sch-blip 1.5s ease-in-out ${0.3 + i * 0.16}s infinite` },
});

/** Dashes travelling along a path — current, signal, airflow. */
const flow = (speed = 1.3, delay = 0.3) => ({
  pathLength: 1,
  strokeDasharray: "0.06 0.1",
  style: { animation: `sch-flow ${speed}s linear ${delay}s infinite` },
});

/* ---------------------------------------------------------------------- */

/** 01 — Engine outline with diagnostic connection points coming alive. */
function Mechanical() {
  return (
    <>
      {/* Block and head */}
      <path {...LINE} {...draw(0)} d="M64 108V66h18V52h48v14h18v42z" />
      <path {...FAINT} {...draw(1)} d="M82 66h58" />
      {/* Cam cover ribs */}
      <path {...FAINT} {...draw(2, 0.35)} d="M92 52v-9h36v9M100 43v-6M120 43v-6" />
      {/* Sump */}
      <path {...LINE} {...draw(2)} d="M64 108h84l-7 14H71z" />
      {/* Crank pulley */}
      <circle {...FAINT} cx="150" cy="96" r="11" />
      <circle {...FAINT} cx="150" cy="96" r="4" />
      {/* Diagnostic harness running to the OBD plug */}
      <path {...HOT} {...draw(3, 0.45)} d="M148 60h34v46h20" />
      <rect x="200" y="98" width="16" height="16" rx="2" {...HOT} />
      <path {...HOT} {...flow()} d="M148 60h34v46h20" strokeWidth="2.2" />
      {/* Sensor take-off points */}
      {[
        [84, 74],
        [112, 60],
        [136, 86],
        [100, 100],
      ].map(([x, y], i) => (
        <g key={i} {...blip(i)}>
          <circle cx={x} cy={y} r="6.5" fill="#FF542E" opacity="0.16" />
          <circle cx={x} cy={y} r="2.6" fill="#FF8A5E" />
        </g>
      ))}
    </>
  );
}

/** 02 — Inspection schematic, maintenance points highlighted in turn. */
function GeneralService() {
  return (
    <>
      {/* Car profile */}
      <path
        {...LINE}
        {...draw(0, 0.6)}
        d="M34 104h172M46 104c0-34 18-48 48-50 24-2 44 4 60 18 10 9 22 14 36 16 12 2 16 7 16 16"
      />
      <path {...FAINT} {...draw(1)} d="M96 56l30 16H92z" />
      <path {...FAINT} {...draw(1)} d="M132 58l24 18h-26z" />
      {/* Wheels */}
      <circle {...LINE} cx="76" cy="106" r="15" />
      <circle {...LINE} cx="168" cy="106" r="15" />
      <circle {...FAINT} cx="76" cy="106" r="5" />
      <circle {...FAINT} cx="168" cy="106" r="5" />
      {/* Checked zones, lighting up one after another */}
      {[
        [58, 86],
        [112, 72],
        [168, 88],
        [120, 104],
      ].map(([x, y], i) => (
        <g key={i} {...blip(i)}>
          <circle cx={x} cy={y} r="11" fill="none" stroke="#FF542E" strokeWidth="1.6" />
          <path d={`M${x - 4} ${y} l3 3.4 l5.6 -6.6`} fill="none" stroke="#FF8A5E" strokeWidth="2" strokeLinecap="round" />
        </g>
      ))}
    </>
  );
}

/** 03 — Body panel with a paint line laying down across it. */
function Painting() {
  return (
    <>
      {/* Door panel */}
      <path {...LINE} {...draw(0, 0.55)} d="M58 36h104l14 22v66H58z" />
      <path {...FAINT} {...draw(1)} d="M58 76h118" />
      <path {...FAINT} {...draw(1)} d="M70 92h34" />
      {/* Spray gun */}
      <g>
        <path {...LINE} {...draw(2, 0.35)} d="M196 44h22v14h-22zM202 58l-4 18h12l-3-18z" />
        <path {...LINE} {...draw(2, 0.35)} d="M196 48h-10l-7-6v20l7-6h10" />
      </g>
      {/* Fan pattern */}
      <path {...HOT} {...draw(3, 0.38)} d="M179 42c-10 6-16 16-16 28s6 22 16 28" opacity="0.5" />
      <path {...HOT} {...draw(3, 0.38)} d="M171 50c-5 4-8 11-8 18s3 14 8 18" opacity="0.7" />
      {/* The coat going on */}
      <path
        {...HOT}
        strokeWidth="9"
        pathLength={1}
        strokeDasharray={1}
        strokeDashoffset={1}
        opacity="0.5"
        style={{ animation: "sch-draw 0.85s cubic-bezier(.4,0,.2,1) 0.3s forwards" }}
        d="M160 56H74M74 68h86M160 80H74M74 92h86M160 104H74"
      />
    </>
  );
}

/** 04 — Coating cross-section with beading and a gloss pass. */
function Ceramic() {
  return (
    <>
      {/* Layer stack, labelled by thickness rather than by text */}
      <path {...FAINT} {...draw(0)} d="M40 118h160" />
      <rect x="40" y="96" width="160" height="22" {...FAINT} />
      <rect x="40" y="82" width="160" height="14" {...LINE} />
      <rect
        x="40"
        y="72"
        width="160"
        height="10"
        fill="#FF542E"
        fillOpacity="0.16"
        stroke="#FF542E"
        strokeWidth="1.6"
        {...draw(2, 0.45)}
      />
      {/* Beads sitting on the coating */}
      {[
        [70, 20],
        [108, 26],
        [150, 17],
        [182, 23],
      ].map(([x, r], i) => (
        <g key={i} style={{ animation: `sch-rise 0.4s ease-out ${0.5 + i * 0.08}s both` }}>
          <path
            d={`M${x - r / 2} 72 a ${r / 2} ${r / 2} 0 0 1 ${r} 0 z`}
            fill="#8FD4FF"
            fillOpacity="0.14"
            stroke="#BFE4FF"
            strokeWidth="1.3"
          />
        </g>
      ))}
      {/* Gloss travelling across the finished surface */}
      <g style={{ animation: "sch-gloss 2.4s cubic-bezier(.5,0,.3,1) 0.8s infinite" }}>
        <rect x="-40" y="62" width="34" height="22" fill="#ffffff" opacity="0.5" transform="skewX(-22)" />
      </g>
      <path {...HOT} {...draw(4, 0.35)} d="M40 62h160" opacity="0.45" />
    </>
  );
}

/** 05 — Dual-action polisher working a panel. */
function Detailing() {
  return (
    <>
      <path {...LINE} {...draw(0, 0.5)} d="M30 126h180" />
      <path {...FAINT} {...draw(1)} d="M44 112h152" />
      {/* Swirls being removed */}
      {[
        [72, 100],
        [104, 108],
        [150, 102],
        [182, 110],
      ].map(([x, y], i) => (
        <path
          key={i}
          {...FAINT}
          d={`M${x - 11} ${y} a 11 7 0 0 1 22 0`}
          style={{ animation: `sch-fade-out 1.4s ease-in ${0.5 + i * 0.12}s forwards` }}
        />
      ))}
      {/* Backing plate, orbiting */}
      <g style={{ animation: "sch-orbit 1.3s linear 0.2s infinite" }}>
        <g style={{ transformOrigin: "120px 74px", animation: "sch-spin 0.55s linear infinite" }}>
          <circle cx="120" cy="74" r="34" {...LINE} />
          <circle cx="120" cy="74" r="25" {...HOT} opacity="0.75" />
          <path {...FAINT} d="M120 40v68M86 74h68M96 50l48 48M144 50l-48 48" />
        </g>
      </g>
      {/* Machine body */}
      <path {...LINE} {...draw(2, 0.38)} d="M104 40h32v-14h-32zM112 26v-10h16v10" />
      <path {...FAINT} {...draw(3, 0.35)} d="M136 32h26" />
    </>
  );
}

/** 06 — ECU with signal travelling through the map. */
function Tuning() {
  return (
    <>
      {/* Chip */}
      <rect x="86" y="54" width="68" height="52" rx="4" {...LINE} {...draw(0, 0.5)} />
      <rect x="100" y="68" width="40" height="24" rx="2" {...FAINT} />
      {/* Legs */}
      <path {...FAINT} {...draw(1, 0.35)} d="M86 66H64M86 80H64M86 94H64M154 66h22M154 80h22M154 94h22" />
      {/* Traces out to the edge, with signal running along them */}
      <path {...HOT} {...draw(2, 0.9)} d="M64 66H40V36h74" />
      <path {...HOT} {...draw(2, 0.9)} d="M176 94h24v30h-78" />
      <path {...HOT} {...flow(1.2, 0.5)} d="M64 66H40V36h74" strokeWidth="2.2" />
      <path {...HOT} {...flow(1.2, 0.65)} d="M176 94h24v30h-78" strokeWidth="2.2" />
      {/* The remap: stock curve under, tuned curve over */}
      <path {...FAINT} {...draw(3, 0.4)} d="M118 36c18 0 26 4 34 10" />
      <path
        {...HOT}
        {...draw(4, 0.45)}
        d="M118 36c22 0 30 -6 40 -16"
        strokeWidth="2.6"
      />
      {/* Live pins */}
      {[
        [64, 66],
        [176, 94],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="3.2" fill="#FF8A5E" {...blip(i)} />
      ))}
    </>
  );
}

/** 07 — Exploded fitting: part, hardware, mount. */
function Mods() {
  return (
    <>
      {/* Mounting face */}
      <path {...LINE} {...draw(0, 0.5)} d="M44 52v72h36V52z" />
      <circle {...FAINT} cx="62" cy="72" r="4" />
      <circle {...FAINT} cx="62" cy="104" r="4" />
      {/* The component sliding into place */}
      <g style={{ animation: "sch-slide-in 0.55s cubic-bezier(.2,.8,.2,1) 0.28s both" }}>
        <path {...LINE} d="M112 60h54l14 28-14 28h-54z" />
        <path {...FAINT} d="M126 76h40M126 100h30" />
        <circle {...HOT} cx="124" cy="88" r="7" />
      </g>
      {/* Hardware and callout */}
      <path {...FAINT} {...draw(2, 0.38)} d="M86 72h20M86 104h20" />
      <path {...HOT} {...draw(3, 0.35)} d="M98 68l8 4-8 4M98 100l8 4-8 4" />
      <path {...FAINT} {...draw(4, 0.35)} d="M180 46h26M193 46v10" strokeDasharray="4 4" />
      {[
        [106, 72],
        [106, 104],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="3" fill="#FF8A5E" {...blip(i)} />
      ))}
    </>
  );
}

/** 08 — Cabin and body, upgrade zones lighting in turn. */
function Interior() {
  return (
    <>
      {/* Cabin cutaway */}
      <path {...LINE} {...draw(0, 0.6)} d="M36 114h168M48 114V72c0-10 8-16 20-18l44-6c10-1 18 2 26 8l30 22v36" />
      <path {...FAINT} {...draw(1)} d="M112 48v40M48 88h120" />
      {/* Seat */}
      <path {...LINE} {...draw(2, 0.42)} d="M64 104V74c0-5 4-8 9-8h8v38" />
      {/* Wheel and dash */}
      <path {...LINE} {...draw(2, 0.42)} d="M146 86a12 12 0 1 0 0.1 0M134 86h24" />
      <path {...FAINT} {...draw(3, 0.38)} d="M122 70h40" />
      {/* Upgrade zones */}
      {[
        [73, 80],
        [146, 86],
        [112, 100],
      ].map(([x, y], i) => (
        <g key={i} {...blip(i)}>
          <rect
            x={x - 14}
            y={y - 12}
            width="28"
            height="24"
            rx="4"
            fill="#FF542E"
            fillOpacity="0.12"
            stroke="#FF542E"
            strokeWidth="1.5"
          />
        </g>
      ))}
    </>
  );
}

/** 09 — Supply circuit feeding the compressor, with cold air returning. */
function Electrical() {
  return (
    <>
      {/* Battery */}
      <rect x="32" y="62" width="40" height="34" rx="3" {...LINE} {...draw(0, 0.45)} />
      <path {...FAINT} {...draw(1, 0.32)} d="M40 62v-6h8v6M58 62v-6h8v6" />
      <path {...HOT} {...draw(1, 0.32)} d="M46 74h12M52 68v12" />
      {/* Loom */}
      <path {...HOT} {...draw(2, 0.55)} d="M72 79h32v-28h44" />
      <path {...HOT} {...flow(1.2, 0.55)} d="M72 79h32v-28h44" strokeWidth="2.2" />
      {/* Fuse */}
      <rect x="104" y="70" width="18" height="18" rx="2" {...FAINT} />
      {/* Compressor / blower */}
      <circle {...LINE} cx="170" cy="51" r="22" />
      <g style={{ transformOrigin: "170px 51px", animation: "sch-spin 1.8s linear 0.5s infinite" }}>
        <path {...FAINT} d="M170 33c7 6 7 12 0 18-7-6-7-12 0-18M188 51c-6 7-12 7-18 0 6-7 12-7 18 0M170 69c-7-6-7-12 0-18 7 6 7 12 0 18M152 51c6-7 12-7 18 0-6 7-12 7-18 0" />
      </g>
      <circle {...HOT} cx="170" cy="51" r="4" />
      {/* Cold air out */}
      {[0, 1, 2].map((i) => (
        <path
          key={i}
          {...LINE}
          stroke="#8FD4FF"
          strokeWidth="1.8"
          d={`M150 ${96 + i * 12}c14-6 30-6 44 0`}
          pathLength={1}
          strokeDasharray="0.3 0.7"
          style={{ animation: `sch-flow 1.6s linear ${0.6 + i * 0.14}s infinite` }}
        />
      ))}
      <path {...FAINT} {...draw(3, 0.38)} d="M140 90h64" />
    </>
  );
}

/** 10 — Accessory offered up to its mounting points. */
function Accessories() {
  return (
    <>
      {/* Roofline */}
      <path {...LINE} {...draw(0, 0.55)} d="M34 106h172M52 106V88c0-8 6-13 16-15l54-7c10-1 18 1 25 6l27 19v15" />
      {/* Rails dropping into place */}
      <g style={{ animation: "sch-drop-in 0.5s cubic-bezier(.2,.9,.3,1) 0.34s both" }}>
        <path {...HOT} strokeWidth="2.6" d="M66 56h96" />
        <path {...HOT} d="M74 56v10M154 56v10" />
      </g>
      {/* Mount pads */}
      {[74, 154].map((x, i) => (
        <g key={i} {...blip(i)}>
          <circle cx={x} cy="70" r="7" fill="#FF542E" opacity="0.18" />
          <circle cx={x} cy="70" r="3" fill="#FF8A5E" />
        </g>
      ))}
      {/* Lamp pod and loom */}
      <g style={{ animation: "sch-rise 0.4s ease-out 0.62s both" }}>
        <rect x="176" y="44" width="30" height="16" rx="4" {...LINE} />
        <path {...HOT} d="M206 52h12" />
        <path {...HOT} opacity="0.5" d="M206 44l14-6M206 60l14 6" />
      </g>
      <path {...FAINT} {...draw(3, 0.38)} d="M34 122h172" strokeDasharray="5 6" />
    </>
  );
}

const SCHEMATICS = {
  mechanical: Mechanical,
  service: GeneralService,
  painting: Painting,
  ceramic: Ceramic,
  detailing: Detailing,
  tuning: Tuning,
  mods: Mods,
  interior: Interior,
  electrical: Electrical,
  accessories: Accessories,
};

export const SCHEMATIC_VARIANTS = Object.keys(SCHEMATICS);

/**
 * @param variant  art key from content/services.json
 * @param paused   freeze every animation (offscreen, or reduced motion)
 * @param still    render the finished state with no animation at all
 */
export default function ServiceSchematic({
  variant = "mechanical",
  paused = false,
  still = false,
  className = "",
}) {
  const Art = SCHEMATICS[variant] ?? Mechanical;

  return (
    <svg
      viewBox={VB}
      className={`h-full w-full ${className}`}
      data-sch={still ? "still" : paused ? "paused" : "live"}
      aria-hidden="true"
    >
      <Art />
    </svg>
  );
}
