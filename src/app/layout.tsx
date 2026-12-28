import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LEON CAPITAL on AIMart — Verified AI-delivered services",
  description:
    "EA verification, custom MT5 development and AI automation, delivered with a verification pack. LEON CAPITAL is Seller No. 1 on AIMart."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
