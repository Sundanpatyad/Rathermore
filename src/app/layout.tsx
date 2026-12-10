import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { SmoothScroll } from "@/components/SmoothScroll";
import { FluidCursor } from "@/components/FluidCursor";
import { SplashScreen } from "@/components/SplashScreen";
import { PageMotion } from "@/components/shared/PageMotion";
import MeshGradient from "@/components/ui/mesh-gradient";
import { ThemeProvider, themeBootScript } from "@/components/theme/ThemeProvider";
import "./globals.css";

// Self-hosted — avoids next/font/google flake when Google returns extensionless /l/font?kit= URLs.
const urbanist = localFont({
  src: "../fonts/urbanist-latin-wght-normal.woff2",
  weight: "100 900",
  style: "normal",
  variable: "--font-urbanist",
  display: "swap",
});

const inter = localFont({
  src: "../fonts/inter-latin-wght-normal.woff2",
  weight: "100 900",
  style: "normal",
  variable: "--font-inter",
  display: "swap",
});

const manrope = localFont({
  src: "../fonts/manrope-latin-wght-normal.woff2",
  weight: "100 900",
  style: "normal",
  variable: "--font-manrope",
  display: "swap",
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://rathermore.com";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FC5D02",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Rathermore — Creative Growth & Marketing Agency",
    template: "%s | Rathermore",
  },
  description:
    "Brand strategy, visual identity, performance marketing, media planning, and growth systems — crafted from scratch until the numbers actually move.",
  applicationName: "Rathermore",
  keywords: [
    "Rathermore",
    "marketing agency",
    "creative growth partner",
    "brand strategy",
    "visual identity",
    "performance marketing",
    "digital marketing",
    "media planning",
    "web design and SEO",
    "growth systems",
  ],
  authors: [{ name: "Rathermore", url: SITE_URL }],
  creator: "Rathermore",
  publisher: "Rathermore",
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "32x32" },
    ],
    shortcut: "/icon.svg",
    apple: [{ url: "/apple-icon", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "Rathermore",
    title: "Rathermore — Creative Growth & Marketing Agency",
    description:
      "Brand strategy, visual identity, performance marketing, media planning, and growth systems — crafted from scratch until the numbers actually move.",
    images: [
      {
        url: "/images/fills/4bd53cc5bf59da6e574104b168a4e4e5e7747c9d.png",
        width: 1200,
        height: 630,
        alt: "Rathermore — Creative Growth & Marketing Agency",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Rathermore — Creative Growth & Marketing Agency",
    description:
      "Brand strategy, visual identity, performance marketing, and growth systems designed to move numbers.",
    images: ["/images/fills/4bd53cc5bf59da6e574104b168a4e4e5e7747c9d.png"],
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

const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Rathermore",
  url: SITE_URL,
  logo: `${SITE_URL}/images/brand/wordmark-nav.png`,
  description:
    "Brand strategy, visual identity, performance marketing, and media planning agency.",
  sameAs: [
    "https://facebook.com",
    "https://instagram.com",
    "https://x.com",
    "https://linkedin.com",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      {/* Browser extensions (e.g. ColorZilla's cz-shortcut-listen) add attributes to <body> before
          React hydrates; this only silences attribute mismatches on <body> itself, not its children. */}
      <body
        className={`${urbanist.variable} ${inter.variable} ${manrope.variable} antialiased`}
        suppressHydrationWarning
      >
        <ThemeProvider>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationSchema) }}
        />
        <SplashScreen />
        <MeshGradient>
          <SmoothScroll>
            <FluidCursor />
            <PageMotion>{children}</PageMotion>
          </SmoothScroll>
        </MeshGradient>
        </ThemeProvider>
      </body>
    </html>
  );
}
