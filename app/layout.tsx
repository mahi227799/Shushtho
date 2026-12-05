import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { MOVE_SAVED_DATA } from "@/lib/legacy";
import { THEME_INIT } from "@/lib/theme";

export const metadata: Metadata = {
  title: "Sustho (সুস্থ) · Static prototype",
  description: "সঠিক হাসপাতাল, সঠিক ওষুধ, সহজ বাংলায়। Round 1 static frontend mockup with demo data.",
};

export const viewport: Viewport = { themeColor: "#E8F5EE", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MOVE_SAVED_DATA }} />
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="manifest" href="/manifest.webmanifest" />
        <link href="https://fonts.googleapis.com/css2?family=Hind+Siliguri:wght@400;500;600;700&display=swap" rel="stylesheet" />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
