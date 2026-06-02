import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SideSwitch",
  description:
    "A daily debate game: argue today's claim and try to change your opponent's mind.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
