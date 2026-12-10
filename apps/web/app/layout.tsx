import type { Metadata, Viewport } from "next";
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
  metadataBase: new URL("https://tryvawch.vercel.app"),
  title: "Vawch · Audit-grade accounts payable",
  description:
    "Vawch reads invoices, checks policy, pays on Aevum, and closes the month with proof you can verify on-chain.",
  openGraph: {
    title: "Vawch · Small crew. Big proof.",
    description:
      "Audit-grade accounts payable. Real tUSD8 on QDay Aevum. A close proof an auditor can verify.",
    url: "/",
    siteName: "Vawch",
    images: [
      {
        url: "/brand/og.png",
        width: 1200,
        height: 630,
        alt: "Vawch · Small crew. Big proof.",
      },
    ],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Vawch · Small crew. Big proof.",
    description:
      "Audit-grade accounts payable. Real tUSD8 on QDay Aevum. A close proof an auditor can verify.",
    images: ["/brand/og.png"],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0d0e11" },
    { media: "(prefers-color-scheme: light)", color: "#f6f4ef" },
  ],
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
