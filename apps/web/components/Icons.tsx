import type { SVGProps } from "react";

type Props = SVGProps<SVGSVGElement> & { size?: number };

function base({ size = 18, ...props }: Props) {
  return {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    ...props,
  };
}

export function InboxIcon(props: Props) {
  return (
    <svg {...base(props)}>
      <path d="M4 5h16v14H4z" />
      <path d="M4 9h16" />
      <path d="M8 13h4" />
    </svg>
  );
}

export function CheckIcon(props: Props) {
  return (
    <svg {...base(props)}>
      <path d="M5 12.5l4.2 4L19 6.5" />
    </svg>
  );
}

export function AgentsIcon(props: Props) {
  return (
    <svg {...base(props)}>
      <circle cx="9" cy="9" r="3" />
      <circle cx="16" cy="15" r="2.4" />
      <path d="M4 19c0-3 2-4.6 5-4.6" />
      <path d="M13 20c0-2.4 1.4-3.6 3-3.6s3 1.2 3 3.6" />
    </svg>
  );
}

export function ProofIcon(props: Props) {
  return (
    <svg {...base(props)}>
      <path d="M6 3h9l3 3v15H6z" />
      <path d="M9 10h6M9 14h4" />
    </svg>
  );
}

export function SettingsIcon(props: Props) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3v2.4M12 18.6V21M3 12h2.4M18.6 12H21M5.6 5.6l1.7 1.7M16.7 16.7l1.7 1.7M5.6 18.4l1.7-1.7M16.7 7.3l1.7-1.7" />
    </svg>
  );
}

export function SearchIcon(props: Props) {
  return (
    <svg {...base(props)}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4 4" />
    </svg>
  );
}

export function PaperclipIcon(props: Props) {
  return (
    <svg {...base(props)}>
      <path d="M8.4 12.6l5.6-5.6a3.1 3.1 0 014.4 4.4l-7.4 7.4a5 5 0 01-7.1-7.1l7.1-7.1" />
    </svg>
  );
}

export function PlusIcon(props: Props) {
  return (
    <svg {...base(props)}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function MoonIcon(props: Props) {
  return (
    <svg {...base(props)}>
      <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a6.8 6.8 0 0 0 10.5 10.5z" />
    </svg>
  );
}

export function SunIcon(props: Props) {
  return (
    <svg {...base(props)}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  );
}

export function ArrowUpRightIcon(props: Props) {
  return (
    <svg {...base(props)}>
      <path d="M7 17L17 7M9 7h8v8" />
    </svg>
  );
}

export function ChevronLeftIcon(props: Props) {
  return (
    <svg {...base(props)}>
      <path d="M15 5l-7 7 7 7" />
    </svg>
  );
}

export function ChevronRightIcon(props: Props) {
  return (
    <svg {...base(props)}>
      <path d="M9 5l7 7-7 7" />
    </svg>
  );
}

export function CopyIcon(props: Props) {
  return (
    <svg {...base(props)}>
      <rect x="8" y="8" width="12" height="12" rx="2" />
      <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
    </svg>
  );
}

export function SendIcon(props: Props) {
  return (
    <svg {...base(props)}>
      <path d="M4 12l16-8-6 16-3-6-7-2z" />
    </svg>
  );
}

export function ShieldIcon(props: Props) {
  return (
    <svg {...base(props)}>
      <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  );
}

export function LockIcon(props: Props) {
  return (
    <svg {...base(props)}>
      <rect x="5" y="10" width="14" height="10" rx="2" />
      <path d="M8 10V7a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

export function StopIcon(props: Props) {
  return (
    <svg {...base(props)}>
      <rect x="6" y="6" width="12" height="12" rx="2" />
    </svg>
  );
}
