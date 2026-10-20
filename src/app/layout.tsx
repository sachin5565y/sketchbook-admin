
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Sketchbook Studio | Admin",
    template: "%s | Sketchbook Studio",
  },
  description:
    "Manage your Sketchbook portfolio, artwork, collections, and website appearance.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
