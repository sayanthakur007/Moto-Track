const REAR_WHEEL = { x: 170, y: 132 };
const FRONT_WHEEL = { x: 350, y: 132 };
const WHEEL_RADIUS = 38;
const ROAD_Y = 170;
/** One dash every 48 units, so the road loop lines up with itself. */
const DASHES = Array.from({ length: 12 }, (_, index) => -48 + index * 48);

function Wheel({ cx, cy }: { cx: number; cy: number }) {
  const spokes = Array.from({ length: 10 }, (_, index) => (index * Math.PI) / 5);
  return (
    <g className="bike-wheel">
      <circle cx={cx} cy={cy} r={WHEEL_RADIUS} fill="none" stroke="var(--foreground)" strokeWidth="7" />
      <circle cx={cx} cy={cy} r="28" fill="none" stroke="var(--muted-foreground)" strokeWidth="2.5" />
      {spokes.map((angle, index) => (
        <line
          key={index}
          x1={cx}
          y1={cy}
          x2={cx + 27 * Math.cos(angle)}
          y2={cy + 27 * Math.sin(angle)}
          stroke="var(--muted-foreground)"
          strokeWidth="2"
        />
      ))}
      <circle cx={cx} cy={cy} r="6.5" fill="var(--secondary)" />
      {/* A dot on the rim, so the spin can be seen. */}
      <circle cx={cx} cy={cy - 28} r="3.2" fill="var(--secondary)" />
    </g>
  );
}

/**
 * A side view of a motorcycle on a road, drawn with paths. It rides in once, its wheels turn,
 * the body bounces gently and the road dashes move. All of that is CSS, and it stops for
 * visitors who prefer reduced motion.
 */
export function BikeRide({ className }: { className?: string }) {
  return (
    <div aria-hidden="true" className={className}>
      <svg viewBox="0 0 480 180" preserveAspectRatio="xMidYMid meet" className="h-36 w-full sm:h-40 lg:h-44" fill="none">
        <defs>
          <radialGradient id="bike-headlight-glow">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Road */}
        <line x1="0" x2="480" y1={ROAD_Y} y2={ROAD_Y} stroke="var(--foreground)" strokeWidth="3" opacity="0.45" />
        <g className="bike-road-dashes">
          {DASHES.map((x) => (
            <rect key={x} x={x} y={ROAD_Y - 4} width="26" height="4" rx="2" fill="var(--foreground)" opacity="0.35" />
          ))}
        </g>

        {/* Bike */}
        <g className="bike-ride">
          <ellipse className="bike-glow" cx="316" cy="86" rx="34" ry="14" fill="url(#bike-headlight-glow)" />
          <g className="bike-bounce">
            {/* Fenders */}
            <path d="M126 132 A 44 44 0 0 1 214 132" stroke="var(--foreground)" strokeWidth="6" strokeLinecap="round" />
            <path d="M306 132 A 44 44 0 0 1 394 132" stroke="var(--foreground)" strokeWidth="6" strokeLinecap="round" />
            {/* Frame and swingarm */}
            <path d="M170 132 L224 126" stroke="var(--foreground)" strokeWidth="5" />
            <path d="M272 78 L226 126" stroke="var(--foreground)" strokeWidth="5" />
            {/* Chain and rear shock */}
            <path d="M170 134 L216 138" stroke="var(--muted-foreground)" strokeWidth="3" strokeDasharray="4 3" />
            <path d="M148 112 L170 132" stroke="var(--foreground)" strokeWidth="4" />
            {/* Engine */}
            <rect x="216" y="118" width="42" height="34" rx="7" fill="var(--foreground)" />
            <path d="M222 126 H252 M222 134 H252 M222 142 H252" stroke="var(--background)" strokeWidth="2" opacity="0.4" />
            {/* Exhaust */}
            <path d="M234 148 Q200 162 160 160 Q128 158 112 150" stroke="var(--secondary)" strokeWidth="6" strokeLinecap="round" />
            <ellipse cx="106" cy="148" rx="16" ry="8" fill="var(--secondary)" />
            {/* Seat and side panel */}
            <path d="M132 100 Q148 88 180 92 L184 100 Q150 108 134 108 Z" fill="var(--foreground)" />
            <path d="M138 112 L178 116 L174 130 L142 126 Z" fill="var(--primary)" />
            {/* Tank */}
            <path d="M186 84 Q216 70 244 80 Q258 88 254 102 Q250 114 230 116 L200 116 Q184 114 182 100 Q181 90 186 84 Z" fill="var(--secondary)" />
            <path d="M190 92 Q218 82 246 90" stroke="var(--primary)" strokeWidth="4" strokeLinecap="round" />
            {/* Front forks */}
            <path d="M268 76 L346 130" stroke="var(--foreground)" strokeWidth="5" strokeLinecap="round" />
            <path d="M280 78 L354 130" stroke="var(--foreground)" strokeWidth="5" strokeLinecap="round" />
            {/* Handlebar and mirror */}
            <path d="M274 76 Q266 54 250 52" stroke="var(--foreground)" strokeWidth="5" strokeLinecap="round" />
            <path d="M250 52 L240 58" stroke="var(--foreground)" strokeWidth="6" strokeLinecap="round" />
            <path d="M254 54 L248 40" stroke="var(--foreground)" strokeWidth="3" strokeLinecap="round" />
            <ellipse cx="246" cy="38" rx="7" ry="4.5" fill="var(--foreground)" />
            {/* Headlight */}
            <circle cx="282" cy="86" r="10" fill="#ffffff" stroke="var(--foreground)" strokeWidth="3" />
          </g>
          <Wheel cx={REAR_WHEEL.x} cy={REAR_WHEEL.y} />
          <Wheel cx={FRONT_WHEEL.x} cy={FRONT_WHEEL.y} />
        </g>
      </svg>
    </div>
  );
}
