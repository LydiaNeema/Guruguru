import { Fraunces, Nunito_Sans } from "next/font/google";
import "./globals.css";
import Footer from "@/src/components/Footer";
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

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body className="antialiased">
        <Navbar/>
        {children}
        <Footer/>
      </body>
    </html>
  );
}
