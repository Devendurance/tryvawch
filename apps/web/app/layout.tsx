import type { Metadata } from "next";
import { Geist, Geist_Mono, Georama } from "next/font/google";
import { cookies } from "next/headers";
import { MascotDefs } from "@/components/Mascot";
import { SmoothScroll } from "@/components/SmoothScroll";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-geist-mono",
  display: "swap",
});

const georama = Georama({
  subsets: ["latin"],
  variable: "--font-georama",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Vawch · Audit-grade accounts payable",
  description:
    "Vawch reads invoices, checks policy, pays on Aevum, and closes the month with proof you can verify on-chain.",
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const cookieStore = await cookies();
  const theme = cookieStore.get("vawch_theme")?.value === "light" ? "light" : "dark";

  return (
    <html
      lang="en"
      data-theme={theme}
      className={`${geist.variable} ${geistMono.variable} ${georama.variable}`}
    >
      <body>
        <noscript>
          <style>{`.reveal.hidden{opacity:1;transform:none}`}</style>
        </noscript>
        <SmoothScroll />
        {children}
        <MascotDefs />
      </body>
    </html>
  );
}
