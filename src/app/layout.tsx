import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

export const metadata: Metadata = {
  title: "HA Dashboard",
  description: "Home Assistant Dashboard - Control your smart home",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased min-h-screen bg-bg-primary">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
