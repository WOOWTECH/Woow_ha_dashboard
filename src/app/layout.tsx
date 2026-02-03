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
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200"
        />
      </head>
      <body className="antialiased min-h-screen woow-bg-image">
        {/* Fixed background layer */}
        <div className="woow-page-background" aria-hidden="true" />
        {/* Content layer */}
        <div className="woow-content-layer">
          <Providers>{children}</Providers>
        </div>
      </body>
    </html>
  );
}
