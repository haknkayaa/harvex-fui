import type { Metadata } from "next";
import { ObsidianThemeProvider } from "@/components/obsidian";
import "./globals.css";

export const metadata: Metadata = {
  title: "HARVEX FUI — Tactical Sci-Fi UI Kit for React & Tailwind",
  description:
    "Matte obsidian surfaces, hairline 1px technical framing, and cold steel telemetry controls. Zero neon, zero game-UI clichés.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: `(function(){var t='system';try{t=localStorage.getItem('harvex-color-theme-v1')||t}catch(e){}document.documentElement.dataset.theme=t==='light'||t==='dark'?t:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'})()` }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Cal+Sans&family=Geist:wght@300;400;500;600&family=Geist+Mono:wght@400;500&family=JetBrains+Mono:wght@400;500;600&family=Space+Grotesk:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="site min-h-screen bg-site-bg text-site-fg antialiased">
        <ObsidianThemeProvider>{children}</ObsidianThemeProvider>
      </body>
    </html>
  );
}
