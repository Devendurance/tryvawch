"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const STEPS = [
  { href: "/desk", label: "Desk", n: "01" },
  { href: "/demo/invoice", label: "Invoice", n: "02" },
  { href: "/demo/approval", label: "Approval", n: "03" },
  { href: "/workspace", label: "Crew", n: "04" },
  { href: "/close", label: "Proof", n: "05" },
];

function shortAddress(address?: string): string {
  if (!address) return "Wallet";
  return `${address.slice(0, 6)}…${address.slice(-4)}`;
}

export function DemoPath({
  mode = "demo",
  walletAddress,
}: {
  mode?: "demo" | "wallet";
  walletAddress?: string;
}) {
  const pathname = usePathname();

  if (mode === "wallet") {
    return (
      <nav className="demo-path" aria-label="Workspace path">
        <span className="demo-path-label">Wallet workspace</span>
        <span className="mono muted" style={{ fontSize: 11 }}>
          {shortAddress(walletAddress)}
        </span>
        <span className="demo-path-note">Your data</span>
      </nav>
    );
  }

  const activeIndex =
    pathname.startsWith("/close") || pathname.startsWith("/verify")
      ? 4
      : pathname.startsWith("/workspace") || pathname.startsWith("/mission-control")
        ? 3
        : pathname.startsWith("/approvals")
          ? 2
          : pathname.startsWith("/invoices")
            ? 1
            : 0;

  return (
    <nav className="demo-path" aria-label="Demo path">
      <span className="demo-path-label">Demo path</span>
      {STEPS.map((step, index) => (
        <span className="demo-path-item" key={step.href}>
          {index > 0 ? <span className="demo-path-sep">→</span> : null}
          <Link
            href={step.href}
            className={`demo-step${index === activeIndex ? " on" : ""}`}
            aria-current={index === activeIndex ? "step" : undefined}
          >
            <span className="demo-step-n">{step.n}</span>
            {step.label}
          </Link>
        </span>
      ))}
      <Link
        href="/judge"
        className={`demo-step${pathname.startsWith("/judge") ? " on" : ""}`}
        style={{ marginLeft: "auto" }}
      >
        Judge guide
      </Link>
      <span className="demo-path-note" style={{ marginLeft: 8 }}>
        No wallet
      </span>
    </nav>
  );
}
