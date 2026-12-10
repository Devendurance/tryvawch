import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";

export default async function FocusLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/demo");

  return <main className="focus-shell">{children}</main>;
}
