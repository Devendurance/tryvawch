"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const STEPS = [
  { href: "/desk", label: "Desk", n: "01" },
  { href: "/invoices/cmxgp6d5j0001eap2zyahjfap", label: "Invoice", n: "02" },
  { href: "/approvals/cmxgjpcyn000zeaazr2ehvlpu", label: "Approval", n: "03" },
  { href: "/workspace", label: "Crew", n: "04" },
  { href: "/close", label: "Proof", n: "05" },
];

export function DemoPath() {
  const pathname = usePathname();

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
      <span className="demo-path-note">No wallet</span>
    </nav>
  );
}
