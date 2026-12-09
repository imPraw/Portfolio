import type { Metadata, Viewport } from "next";
import Script from "next/script";
import localFont from "next/font/local";
import { person } from "@/lib/content";
import { getSiteUrl } from "@/lib/site-url";
import "./globals.css";

const geist = localFont({ src: "./fonts/geist.woff2", variable: "--font-geist", weight: "100 900", display: "swap" });
const display = localFont({ src: "./fonts/instrument-serif.ttf", variable: "--font-display", weight: "400", display: "swap" });
const mono = localFont({ src: "./fonts/geist-mono.woff2", variable: "--font-mono", weight: "100 900", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: getSiteUrl(),
  title: "Pratyush Halwai (Praw) | Software Portfolio",
  description: person.description,
  alternates: { canonical: "/" },
  openGraph: {
    title: "Pratyush Halwai (Praw) | Software Portfolio",
    description: person.description,
    url: "/",
    siteName: "Praw",
    type: "website",
    images: [{ url: "/media/studio-social.jpg", width: 1200, height: 630, alt: "Pratyush Halwai’s portfolio featuring the Glasswave audio player" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Pratyush Halwai (Praw) | Software Portfolio",
    description: person.description,
    images: ["/media/studio-social.jpg"],
  },
};

export const viewport: Viewport = { themeColor: "#101216" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${geist.variable} ${mono.variable} ${display.variable}`} suppressHydrationWarning>
      <body>
        <Script id="portfolio-theme" strategy="beforeInteractive">
          {`try { if (localStorage.getItem('praw-theme') === 'light') document.documentElement.dataset.theme = 'light'; } catch {}`}
        </Script>
        {children}
      </body>
    </html>
  );
}
