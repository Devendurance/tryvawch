export const FPS = 30;

export const COLORS = {
  ground: "#0d0e11",
  panel: "#15161a",
  panel2: "#1b1c21",
  ink: "#f4f1ea",
  inkSoft: "#a8a49b",
  inkMuted: "#6f6b64",
  line: "rgba(255, 255, 255, 0.10)",
  lineStrong: "rgba(255, 255, 255, 0.18)",
  clay: "#d98a63",
  blue: "#6d86ff",
  sage: "#a9c49a",
  honey: "#e8c47a",
  lavender: "#b9a7e8",
  cream: "#f1e9da",
};

export const FONTS = {
  display: "'Georama', 'Geist', system-ui, sans-serif",
  ui: "'Geist', system-ui, sans-serif",
  mono: "'Geist Mono', monospace",
};

// Exact timestamps from ElevenLabs vo_timeline.json (total audio + outro = 194.0s)
export const TIMELINE = {
  hook: { start: 0.0, end: 9.545 },
  pas: { start: 9.545, end: 34.097 },
  crew: { start: 34.097, end: 52.102 },
  boundary: { start: 52.102, end: 65.041 },
  desk: { start: 65.041, end: 78.819 },
  invoiceWhy: { start: 78.819, end: 98.727 },
  workspace: { start: 98.727, end: 121.283 },
  approve: { start: 121.283, end: 139.24 },
  close8004: { start: 139.24, end: 164.814 },
  proofEnd: { start: 164.814, end: 194.0 },
};

export const TOTAL_SECONDS = 194.0;
export const TOTAL_FRAMES = Math.round(TOTAL_SECONDS * FPS); // 5820

export const f = (sec: number) => Math.round(sec * FPS);
