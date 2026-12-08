import type { Metadata } from "next";
import { ObsidianThemeProvider } from "@/components/obsidian";
import "./globals.css";

export const metadata: Metadata = {
  title: "OBSIDIAN FUI — Tactical Sci-Fi UI Kit for React & Tailwind",
  description:
    "Matte obsidian surfaces, hairline 1px technical framing, and cold steel telemetry controls. Zero neon, zero game-UI clichés.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="site min-h-screen bg-white text-zinc-900 antialiased">
        <ObsidianThemeProvider>{children}</ObsidianThemeProvider>
      </body>
    </html>
  );
}
