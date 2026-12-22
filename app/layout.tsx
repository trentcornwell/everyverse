import type { Metadata } from "next";
import { Merriweather, Oswald } from "next/font/google";
import "./globals.css";
import AppShell from "@/components/AppShell";

const merriweather = Merriweather({
  subsets: ["latin"],
  weight: ["300", "400", "700", "900"],
  variable: "--font-merriweather",
  display: "swap",
});

const oswald = Oswald({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-oswald",
  display: "swap",
});

const siteDescription =
  "Read the King James Bible chapter by chapter, watch and listen to sermons, and study scripture one verse at a time — every verse, every nation.";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.everyverse.online"),
  title: "EveryVerse.online — Every Verse, Every Nation",
  description: siteDescription,
  openGraph: {
    title: "EveryVerse.online — Every Verse, Every Nation",
    description: siteDescription,
    type: "website",
    url: "https://www.everyverse.online",
    siteName: "EveryVerse.online",
  },
  twitter: {
    card: "summary_large_image",
    title: "EveryVerse.online — Every Verse, Every Nation",
    description: siteDescription,
  },
};

// Applies the saved theme (or the system preference) before first paint,
// so dark-mode readers never see a flash of light.
const themeScript = `(function(){try{var t=localStorage.getItem("everyverse:theme");if(t==="dark"||(!t&&window.matchMedia("(prefers-color-scheme: dark)").matches)){document.documentElement.classList.add("dark");}}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${merriweather.variable} ${oswald.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
import type { Viewport } from "next";

export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: [{ media: "(prefers-color-scheme: light)", color: "#ffffff" }, { media: "(prefers-color-scheme: dark)", color: "#101114" }] };


