import Link from "next/link";
import { BrandMark } from "./BrandMark";

export function Mark({ size = 32 }: { size?: number }) {
  return <BrandMark size={size} />;
}

export function Brand({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="brand" aria-label="Vawch home">
      <Mark />
      Vawch
    </Link>
  );
}
