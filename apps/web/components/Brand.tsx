import Link from "next/link";

export function Mark({ size = 32 }: { size?: number }) {
  return (
    <span className="mark" style={{ width: size, height: size }} aria-hidden="true">
      <span className="mark-eyes">
        <i />
        <i />
      </span>
    </span>
  );
}

export function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="brand" aria-label="Vawch home">
      <Mark />
      Vawch
    </Link>
  );
}
