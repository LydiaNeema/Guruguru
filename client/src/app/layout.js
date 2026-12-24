import { Fraunces, Nunito_Sans } from "next/font/google";
import "./globals.css";
import Footer from "@/src/components/Footer";
import ChromeGate from "@/src/components/ChromeGate";
import Navbar from "@/src/components/NavBar";
import React from "react";

const display = Fraunces({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const body = Nunito_Sans({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

export const metadata = {
  // Needed so canonical and social-share URLs become absolute. Set NEXT_PUBLIC_SITE_URL in production.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: "Guruguru Christian School",
  description: "Building brighter futures through education and faith.",
};

// Colours the browser bar on phones
export const viewport = {
  themeColor: "#12304f",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="antialiased">
        <ChromeGate
          top={
            <>
              <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-gold-400 focus:px-5 focus:py-2 focus:font-bold focus:text-brand-900"
              >
                Skip to main content
              </a>
              <Navbar />
            </>
          }
          bottom={<Footer />}
        >
          <div id="main-content" tabIndex={-1} className="outline-none">
            {children}
          </div>
        </ChromeGate>
      </body>
    </html>
  );
}
