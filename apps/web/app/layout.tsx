import type { Metadata, Viewport } from "next";
import "./globals.css";
import "./voyager.css";
export const metadata: Metadata = {
  title: "QUASARITY — The knowledge exploration game",
  description:
    "Extraordinary answers. Extraordinary distances. A seven-round knowledge expedition.",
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
      <body>{children}</body>
    </html>
  );
}
