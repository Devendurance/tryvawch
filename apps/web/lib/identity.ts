export function cleanName(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const name = value
    .normalize("NFKC")
    .replace(/[\u0000-\u001f\u007f<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 48);
  if (name.length < 1) return null;
  return name;
}

export function cleanTimeZone(value: unknown): string {
  if (typeof value !== "string" || value.length > 64) return "UTC";
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: value }).format(new Date());
    return value;
  } catch {
    return "UTC";
  }
}

export function greeting(name: string, timeZone?: string): string {
  let hour = new Date().getHours();
  if (timeZone) {
    try {
      const parts = new Intl.DateTimeFormat("en-US", {
        hour: "numeric",
        hour12: false,
        timeZone,
      }).formatToParts(new Date());
      const parsed = Number(parts.find((part) => part.type === "hour")?.value);
      if (Number.isFinite(parsed)) hour = parsed % 24;
    } catch {
      // Fall back to the server hour.
    }
  }
  const part = hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening";
  return `Good ${part}, ${name}`;
}
