const SCALE = 1_000_000n;

/** Parse a human tUSD8 amount ("1.23") into 6-decimal base units. */
export function parseUsd8(input: string): bigint {
  const value = input.trim();
  if (!/^\d+(\.\d{1,6})?$/.test(value)) {
    throw new Error(`Invalid tUSD8 amount: ${input}`);
  }
  const [whole, fraction = ""] = value.split(".");
  return BigInt(whole) * SCALE + BigInt((fraction + "000000").slice(0, 6));
}

/** Format 6-decimal base units as a human tUSD8 amount. */
export function formatUsd8(value: bigint): string {
  const negative = value < 0n;
  const absolute = negative ? -value : value;
  const whole = absolute / SCALE;
  const fraction = (absolute % SCALE)
    .toString()
    .padStart(6, "0")
    .replace(/0+$/, "");
  return `${negative ? "-" : ""}${whole.toString()}${fraction ? `.${fraction}` : ""}`;
}

export function addUsd8(...values: bigint[]): bigint {
  return values.reduce((sum, value) => sum + value, 0n);
}

export function assertSameUsd8(a: bigint, b: bigint, label: string): void {
  if (a !== b) {
    throw new Error(`${label} mismatch: ${formatUsd8(a)} != ${formatUsd8(b)}`);
  }
}
