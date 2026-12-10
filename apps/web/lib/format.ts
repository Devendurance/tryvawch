export function amount(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "0.00";
  const n = Number(value) / 1_000_000;
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(n);
}

export function shortHash(hash: string | null | undefined, head = 6, tail = 4): string {
  if (!hash) return "—";
  if (hash.length <= head + tail + 1) return hash;
  return `${hash.slice(0, head)}…${hash.slice(-tail)}`;
}

export function dateLabel(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

export function timeLabel(iso: string | null | undefined): string {
  if (!iso) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(iso));
}

export function dateTimeLabel(iso: string | null | undefined): string {
  if (!iso) return "—";
  return `${dateLabel(iso)}, ${timeLabel(iso)}`;
}

export type Tone = "sage" | "honey" | "clay" | "blue" | "lav" | "neutral";

const STATUS: Record<string, { label: string; tone: Tone }> = {
  RECEIVED: { label: "Received", tone: "neutral" },
  EXTRACTING: { label: "Extracting", tone: "blue" },
  NEEDS_REVIEW: { label: "Review", tone: "honey" },
  READY: { label: "Ready", tone: "sage" },
  STAGED: { label: "Staged", tone: "honey" },
  PENDING_APPROVAL: { label: "Approval", tone: "honey" },
  APPROVED: { label: "Approved", tone: "honey" },
  SUBMITTED: { label: "Submitted", tone: "blue" },
  PAID: { label: "Paid", tone: "sage" },
  CONFIRMED: { label: "Confirmed", tone: "sage" },
  RECONCILED: { label: "Reconciled", tone: "blue" },
  MATCHED: { label: "Matched", tone: "sage" },
  UNMATCHED: { label: "Unmatched", tone: "clay" },
  FAILED: { label: "Failed", tone: "clay" },
  REJECTED: { label: "Rejected", tone: "clay" },
  EXPIRED: { label: "Expired", tone: "neutral" },
  COMPLETED: { label: "Completed", tone: "sage" },
  RUNNING: { label: "Running", tone: "blue" },
  WAITING_FOR_APPROVAL: { label: "Waiting", tone: "honey" },
  WAITING_FOR_REVIEW: { label: "Review", tone: "honey" },
  ANCHORED: { label: "Anchored", tone: "sage" },
  PENDING: { label: "Pending", tone: "honey" },
  VERIFIED: { label: "Verified", tone: "sage" },
  DRAFT: { label: "Draft", tone: "neutral" },
};

export function statusLabel(status: string | null | undefined): string {
  if (!status) return "Unknown";
  return STATUS[status]?.label ?? status.replaceAll("_", " ").toLowerCase();
}

export function statusTone(status: string | null | undefined): Tone {
  if (!status) return "neutral";
  return STATUS[status]?.tone ?? "neutral";
}

export function titleCase(value: string): string {
  return value.replaceAll("_", " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function truncateMiddle(value: string, max = 44): string {
  if (value.length <= max) return value;
  const head = Math.ceil((max - 1) / 2);
  const tail = Math.floor((max - 1) / 2);
  return `${value.slice(0, head)}…${value.slice(-tail)}`;
}
