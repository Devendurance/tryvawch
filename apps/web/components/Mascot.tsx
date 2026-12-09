import type { CSSProperties } from "react";

export type MascotColor = "cream" | "sage" | "blue" | "honey" | "lav" | "clay";

const PATHS: Record<MascotColor, string> = {
  cream:
    "M58 4 C88 2 110 26 112 62 C114 96 96 130 64 136 C34 141 8 122 5 92 C2 62 10 32 30 15 C38 8 48 5 58 4 Z",
  sage: "M52 8 C82 2 104 24 106 56 C108 90 92 118 62 122 C32 126 8 108 5 78 C2 48 12 22 32 13 C39 9 46 8 52 8 Z",
  blue: "M58 2 C90 2 112 28 111 66 C110 102 94 134 62 138 C30 141 6 118 5 84 C4 50 14 22 34 10 C41 6 50 3 58 2 Z",
  honey:
    "M54 10 C84 3 108 26 108 60 C108 94 90 120 60 124 C30 128 6 108 5 76 C4 44 14 22 34 14 C41 11 47 11 54 10 Z",
  lav: "M56 4 C86 2 106 28 108 64 C110 100 96 132 64 137 C34 141 10 120 7 90 C4 58 12 30 30 14 C37 8 47 5 56 4 Z",
  clay: "M58 4 C88 2 110 26 112 62 C114 96 96 130 64 136 C34 141 8 122 5 92 C2 62 10 32 30 15 C38 8 48 5 58 4 Z",
};

const EYES: Record<MascotColor, [number, number, number]> = {
  cream: [44, 68, 66],
  sage: [42, 64, 58],
  blue: [44, 70, 70],
  honey: [42, 66, 64],
  lav: [42, 64, 66],
  clay: [44, 68, 66],
};

export function MascotDefs() {
  return (
    <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
      <defs>
        <radialGradient id="g-cream" cx="34%" cy="26%" r="72%">
          <stop offset="0" stopColor="#fffaf1" />
          <stop offset=".58" stopColor="#e9e0d2" />
          <stop offset="1" stopColor="#bdb3a4" />
        </radialGradient>
        <radialGradient id="g-sage" cx="34%" cy="26%" r="72%">
          <stop offset="0" stopColor="#d9f0cd" />
          <stop offset=".58" stopColor="#a9c49a" />
          <stop offset="1" stopColor="#6f8f62" />
        </radialGradient>
        <radialGradient id="g-blue" cx="34%" cy="26%" r="72%">
          <stop offset="0" stopColor="#a9b8ff" />
          <stop offset=".58" stopColor="#6d86ff" />
          <stop offset="1" stopColor="#394ab8" />
        </radialGradient>
        <radialGradient id="g-honey" cx="34%" cy="26%" r="72%">
          <stop offset="0" stopColor="#f8e6bc" />
          <stop offset=".58" stopColor="#e8c47a" />
          <stop offset="1" stopColor="#b58c43" />
        </radialGradient>
        <radialGradient id="g-lav" cx="34%" cy="26%" r="72%">
          <stop offset="0" stopColor="#d9cff7" />
          <stop offset=".58" stopColor="#b9a7e8" />
          <stop offset="1" stopColor="#7c68b8" />
        </radialGradient>
        <radialGradient id="g-clay" cx="34%" cy="26%" r="72%">
          <stop offset="0" stopColor="#f6e5d4" />
          <stop offset=".58" stopColor="#d98a63" />
          <stop offset="1" stopColor="#a95f42" />
        </radialGradient>
      </defs>
    </svg>
  );
}

export function Mascot({
  color = "cream",
  width = 54,
  height = 64,
  className,
  style,
  label,
}: {
  color?: MascotColor;
  width?: number;
  height?: number;
  className?: string;
  style?: CSSProperties;
  label?: string;
}) {
  const [x1, x2, y] = EYES[color];
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 116 140"
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={className}
      style={{ flex: "none", ...style }}
    >
      <path d={PATHS[color]} fill={`url(#g-${color})`} />
      <ellipse
        cx="40"
        cy="34"
        rx="17"
        ry="23"
        fill="#fff"
        opacity=".16"
        transform="rotate(-22 40 34)"
      />
      <ellipse cx={x1} cy={y} rx="5" ry="7" fill="#171614" />
      <ellipse cx={x2} cy={y} rx="5" ry="7" fill="#171614" />
      <ellipse cx={x1 + 1.6} cy={y - 2.4} rx="1.7" ry="1.7" fill="#fff" opacity=".85" />
      <ellipse cx={x2 + 1.6} cy={y - 2.4} rx="1.7" ry="1.7" fill="#fff" opacity=".85" />
    </svg>
  );
}
