import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Tiro_Bangla } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { content } from "@/constants/content";
import { SITE_NAME, SITE_URL } from "@/lib/site-config";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const tiroBangla = Tiro_Bangla({
  variable: "--font-bangla",
  weight: "400",
  subsets: ["bengali", "latin"],
  style: ["normal", "italic"],
});

const TITLE = `${SITE_NAME} — চাকরির পরীক্ষার প্রস্তুতি যাচাইয়ের জাতীয় মক টেস্ট`;
const DESCRIPTION = content.hero_description;

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "উত্তীর্ণ",
    "চাকরির পরীক্ষা",
    "সরকারি চাকরির প্রস্তুতি",
    "বিসিএস প্রস্তুতি",
    "মক টেস্ট",
    "job exam preparation Bangladesh",
    "BCS preparation",
    "government job mock test",
    "online mock test Bangladesh",
  ],
  category: "education",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "bn_BD",
    url: "/",
    siteName: SITE_NAME,
    title: TITLE,
    description: DESCRIPTION,
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export const viewport: Viewport = {
  // Single value, not a light/dark media-query pair — the app is dark-only for now
  // (see RootLayout's ThemeProvider), so the browser chrome should always match that
  // regardless of the device's own color-scheme setting.
  themeColor: "#001619",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: next-themes adds the theme class and color-scheme to
    // <html> before React hydrates, which React otherwise reports as a mismatch.
    <html
      lang="bn"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${tiroBangla.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {/* Dark-only for now — light mode isn't in good shape yet. forcedTheme locks
            next-themes to "dark" regardless of device/system preference or any
            previously stored choice (the toggle that used to let visitors override
            this has been removed — components/theme-toggle.tsx). Revisit once light
            mode is actually ready: drop forcedTheme, restore enableSystem, bring the
            toggle back. */}
        <ThemeProvider attribute="class" defaultTheme="dark" forcedTheme="dark">
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
