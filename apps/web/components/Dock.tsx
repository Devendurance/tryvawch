"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AgentsIcon, CheckIcon, InboxIcon, ProofIcon, SettingsIcon } from "./Icons";

const ITEMS = [
  { href: "/desk", label: "Desk", Icon: InboxIcon },
  { href: "/approvals", label: "Approve", Icon: CheckIcon },
  { href: "/mission-control", label: "Agents", Icon: AgentsIcon },
  { href: "/close", label: "Proof", Icon: ProofIcon },
  { href: "/settings", label: "Settings", Icon: SettingsIcon },
];

export function Dock() {
  const pathname = usePathname();

  return (
    <nav className="dock" aria-label="Mobile navigation">
      {ITEMS.map(({ href, label, Icon }) => {
        const active = pathname === href || (href !== "/desk" && pathname.startsWith(`${href}/`));
        return (
          <Link
            key={href}
            href={href}
            className={`dock-item${active ? " on" : ""}`}
            aria-current={active ? "page" : undefined}
          >
            <Icon size={18} />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
