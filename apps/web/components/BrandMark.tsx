const PAPER =
  "M 62 38 C 96 32 150 32 178 38 L 204 64 L 204 198 C 204 214 192 224 176 224 L 74 224 C 58 224 46 214 46 198 L 46 64 C 46 48 52 41 62 38 Z";
const FOLD = "M 178 38 L 204 64 L 178 64 Z";
const CHECK = "M 176 190 L 183 197 L 196 182";

export function BrandMark({ size = 32 }: { size?: number }) {
  const inner = Math.round(size * 0.74);
  return (
    <span
      className="brand-mark"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg width={inner} height={inner} viewBox="0 0 256 256">
        <g transform="rotate(-4 128 128)">
          <path d={PAPER} fill="#F4E9D6" />
          <path d={FOLD} fill="#E4D5BC" />
          <ellipse cx="98" cy="138" rx="12" ry="15" fill="#141A33" />
          <ellipse cx="158" cy="138" rx="12" ry="15" fill="#141A33" />
          <ellipse cx="102" cy="133" rx="3.4" ry="3.4" fill="#FFF8EA" />
          <ellipse cx="162" cy="133" rx="3.4" ry="3.4" fill="#FFF8EA" />
          <circle cx="186" cy="190" r="22" fill="#D98A63" />
          <circle
            cx="186"
            cy="190"
            r="14"
            fill="none"
            stroke="#8E4426"
            strokeOpacity=".45"
            strokeWidth="2"
          />
          <path
            d={CHECK}
            fill="none"
            stroke="#8E4426"
            strokeWidth="3.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </span>
  );
}
