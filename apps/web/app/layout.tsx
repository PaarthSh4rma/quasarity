import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./voyager.css";
import "./horizon.css";

import pins from "../lib/content-pins.json";
export const metadata: Metadata = {
  title: "QUASARITY — The knowledge exploration game",
  description:
    "Extraordinary answers. Extraordinary distances. A seven-round knowledge expedition.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "QUASARITY",
    statusBarStyle: "black-translucent",
  },
  icons: { apple: "/icons/quasarity-192.png" },
  robots: { index: true, follow: true },
};
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#080b10",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link
          rel="preload"
          href={`/data/content-4.${pins["content-4"].sha256}.qz`}
          as="fetch"
          crossOrigin="anonymous"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
