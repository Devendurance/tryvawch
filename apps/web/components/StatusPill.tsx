import type { ReactNode } from "react";
import { statusLabel, statusTone, type Tone } from "@/lib/format";

export function StatusPill({
  status,
  tone,
  children,
}: {
  status?: string | null;
  tone?: Tone;
  children?: ReactNode;
}) {
  const resolved = tone ?? statusTone(status);
  return (
    <span className={`pill ${resolved}`}>
      <span className="dot" />
      {children ?? statusLabel(status)}
    </span>
  );
}
