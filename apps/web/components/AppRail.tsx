"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AgentsIcon, CheckIcon, InboxIcon, ProofIcon, SettingsIcon } from "./Icons";
import { Mark } from "./Brand";
import { ThemeToggle } from "./ThemeToggle";

const ITEMS = [
  { href: "/desk", label: "Desk", Icon: InboxIcon },
  { href: "/approvals", label: "Approve", Icon: CheckIcon },
  { href: "/mission-control", label: "Agents", Icon: AgentsIcon },
  { href: "/close", label: "Proof", Icon: ProofIcon },
  { href: "/settings", label: "Settings", Icon: SettingsIcon },
];

export function AppRail() {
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
      <div className="avatar" aria-hidden="true" />
    </aside>
  );
}
