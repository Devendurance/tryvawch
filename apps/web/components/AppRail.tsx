"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AgentsIcon, CheckIcon, InboxIcon, ProofIcon, SettingsIcon } from "./Icons";
import { Mark } from "./Brand";
import { ThemeToggle } from "./ThemeToggle";

const ITEMS = [
  { href: "/desk", label: "Desk", Icon: InboxIcon },
  { href: "/approvals", label: "Approve", Icon: CheckIcon },
  { href: "/workspace", label: "Workspace", Icon: AgentsIcon },
  { href: "/close", label: "Proof", Icon: ProofIcon },
  { href: "/settings", label: "Settings", Icon: SettingsIcon },
];

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "V";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AppRail({
  name,
  mode,
  walletAddress,
}: {
  name: string;
  mode: "demo" | "wallet";
  walletAddress?: string;
}) {
  const pathname = usePathname();

  return (
    <aside className="rail" aria-label="Primary navigation">
      <Link href="/desk" aria-label="Vawch desk" style={{ marginBottom: 14 }}>
        <Mark size={34} />
      </Link>
      {ITEMS.map(({ href, label, Icon }) => {
        const active = pathname === href || (href !== "/desk" && pathname.startsWith(`${href}/`));
        return (
          <Link
            key={href}
            href={href}
            className={`rail-item${active ? " on" : ""}`}
            aria-current={active ? "page" : undefined}
            aria-label={label}
            title={label}
          >
            <Icon size={19} />
          </Link>
        );
      })}
      <div className="rail-spacer" />
      <ThemeToggle />
      <Link
        href="/settings"
        className={`rail-profile${mode === "wallet" ? " wallet" : ""}`}
        aria-label={`${name}, ${mode === "wallet" ? "wallet workspace" : "demo session"}`}
        title={walletAddress ? `${name} · ${walletAddress}` : `${name} · demo`}
      >
        {initials(name)}
        {mode === "wallet" ? <span className="rail-profile-dot" aria-hidden="true" /> : null}
      </Link>
    </aside>
  );
}
