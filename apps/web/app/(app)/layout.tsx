import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { AppRail } from "@/components/AppRail";
import { Dock } from "@/components/Dock";
import { DemoPath } from "@/components/DemoPath";
import { getSession } from "@/lib/session";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const session = await getSession();
  if (!session?.name) redirect("/start");

  const mode = session.mode ?? "demo";

  return (
    <div className="app-shell">
      <AppRail name={session.name} mode={mode} walletAddress={session.walletAddress} />
      <main className="app-main">
        <DemoPath mode={mode} walletAddress={session.walletAddress} />
        {children}
      </main>
      <Dock />
    </div>
  );
}
