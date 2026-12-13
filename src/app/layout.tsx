import type { Metadata } from "next";
import localFont from "next/font/local";
import { publicationSettings } from "../config/publication.mjs";
import "./globals.css";

const display = localFont({ src: "./fonts/space-grotesk.woff2", variable: "--font-space", weight: "300 700", display: "swap" });
const body = localFont({ src: "./fonts/inter.woff2", variable: "--font-inter-local", weight: "100 900", display: "swap" });
const mono = localFont({ src: "./fonts/jetbrains-mono.woff2", variable: "--font-jetbrains", weight: "100 800", display: "swap" });

const description = "The project index of Ricky Joe Sanglay, a Computer Science student and developer exploring software engineering, creative web development, backend systems, and database design.";

const { canonicalOrigin, metadataOrigin } = publicationSettings();

export const metadata: Metadata = {
  // Replace this local preview base when the production origin is approved.
  metadataBase: new URL(metadataOrigin),
  title: "Ricky Joe Sanglay | R//",
  description,
  alternates: canonicalOrigin ? { canonical: "/" } : undefined,
  openGraph: { title: "Ricky Joe Sanglay | R//", description, type: "website", url: canonicalOrigin ? "/" : undefined },
  robots: { index: Boolean(canonicalOrigin), follow: Boolean(canonicalOrigin) },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" className={`${display.variable} ${body.variable} ${mono.variable}`}><body>{children}</body></html>;
}
