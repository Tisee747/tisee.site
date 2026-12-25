import type { Metadata } from "next";
import { Chakra_Petch, Geist, Geist_Mono, Russo_One } from "next/font/google";
import BackToTop from "@/components/BackToTop";
import Footer from "@/components/Footer";
import NanoPixelPet from "@/components/NanoPixelPet";
import Navbar from "@/components/Navbar";
import { WorldTransitionProvider } from "@/components/WorldTransition";
import "./globals.css";

const geist = Geist({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-geist-sans",
});

const geistMono = Geist_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-geist-mono",
});

const russoOne = Russo_One({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  preload: false,
  variable: "--font-arcade-display",
});

const chakraPetch = Chakra_Petch({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
  preload: false,
  variable: "--font-arcade-sans",
});

const siteTitle = "Tisee | Software, Automation & AI";
const siteDescription =
  "Backend development, automation, AI, interactive playables, and selected work.";

export const metadata: Metadata = {
  metadataBase: new URL("https://tisee.site"),
  title: siteTitle,
  description: siteDescription,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: siteTitle,
    description: siteDescription,
    url: "https://tisee.site",
    siteName: "Tisee",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
    description: siteDescription,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geist.className} ${geist.variable} ${geistMono.variable} ${russoOne.variable} ${chakraPetch.variable}`}
    >
      <body className="flex min-h-screen flex-col bg-white antialiased selection:bg-blue-100 selection:text-blue-900">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-zinc-950 focus:px-4 focus:py-2 focus:text-xs font-medium focus:text-white focus:outline-none focus:ring-2 focus:ring-zinc-900 focus:ring-offset-2"
        >
          Skip to main content
        </a>
        <WorldTransitionProvider>
          <Navbar />
          <main id="main-content" className="flex w-full flex-grow flex-col">
            {children}
          </main>
          <Footer />
          <NanoPixelPet />
          <BackToTop />
        </WorldTransitionProvider>
      </body>
    </html>
  );
}
