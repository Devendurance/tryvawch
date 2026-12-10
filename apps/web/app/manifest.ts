import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Vawch · Audit-grade accounts payable",
    short_name: "Vawch",
    description:
      "Vawch reads invoices, checks policy, pays on Aevum, and closes the month with proof you can verify on-chain.",
    start_url: "/",
    display: "standalone",
    background_color: "#0d0e11",
    theme_color: "#5468ff",
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
