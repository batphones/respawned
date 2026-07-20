import type { Metadata } from "next";
import {
  Fraunces,
  Space_Grotesk,
  Space_Mono,
  Silkscreen,
} from "next/font/google";
import "./globals.css";
import { NavBar } from "@/components/chrome/NavBar";
import { Footer } from "@/components/chrome/Footer";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-body",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-mono",
});

const silkscreen = Silkscreen({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-pixel",
});

export const metadata: Metadata = {
  title: {
    default: "respawned. — log your play",
    template: "%s // respawned.",
  },
  description:
    "A social catalog for video games. Log what you play, rate it, shelve your favorites, and find your next obsession.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${spaceGrotesk.variable} ${spaceMono.variable} ${silkscreen.variable}`}
    >
      <body className="font-body bg-vanilla text-bean antialiased">
        <div className="texture-overlay" aria-hidden="true" />
        <NavBar />
        <main className="min-h-[calc(100vh-8rem)]">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
