import type { Metadata } from "next";
import { Inter, Manrope, Urbanist } from "next/font/google";
import { SmoothScroll } from "@/components/SmoothScroll";
import { FluidCursor } from "@/components/FluidCursor";
import { SplashScreen } from "@/components/SplashScreen";
import KineticGrid from "@/components/ui/kinetic-grid";
import "./globals.css";

const urbanist = Urbanist({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-urbanist",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Rathermore — Marketing agency",
  description:
    "Brand strategy, visual identity, digital campaigns, and media planning. Rathermore is a creative growth partner.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${urbanist.variable} ${inter.variable} ${manrope.variable} antialiased`}
      >
        <SplashScreen />
        <KineticGrid globalColor="light">
          <SmoothScroll>
            <FluidCursor />
            {children}
          </SmoothScroll>
        </KineticGrid>
      </body>
    </html>
  );
}
