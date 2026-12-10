import type { CSSProperties } from "react";

export type StickerName =
  | "invoice"
  | "paper-plane"
  | "wax-seal"
  | "magnifier"
  | "lockbox"
  | "coin-stack"
  | "clerk"
  | "scout"
  | "auditor"
  | "treasurer"
  | "reconciler"
  | "closer"
  | "chaser"
  | "orchestrator";

export function Sticker({
  name,
  size = 64,
  className,
  style,
}: {
  name: StickerName;
  size?: number;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/stickers/${name}.svg`}
      alt=""
      aria-hidden="true"
      width={size}
      height={size}
      className={`sticker${className ? ` ${className}` : ""}`}
      style={style}
      draggable={false}
    />
  );
}
