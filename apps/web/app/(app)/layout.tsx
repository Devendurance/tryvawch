import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { AppRail } from "@/components/AppRail";
import { Dock } from "@/components/Dock";
import { DemoPath } from "@/components/DemoPath";
import { getSession } from "@/lib/session";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session) redirect("/demo");

  return (
    <div className="app-shell">
      <AppRail />
      <main className="app-main">
        <DemoPath />
        {children}
      </main>
      <Dock />
    </div>
  );
}
