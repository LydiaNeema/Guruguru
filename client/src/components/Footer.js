// src/components/Footer.js
import React from "react";
import Link from "next/link";
import { siteConfig, fullAddress } from "@/src/config/site";

const EXPLORE = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/what-we-do", label: "What We Do" },
  { href: "/impact", label: "Impact" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
];

const INVOLVED = [
  { href: "/donate", label: "Donate" },
  { href: "/volunteer", label: "Volunteer" },
  { href: "/partnerships", label: "Partner with us" },
];

// Icons only appear for links filled in under `social` in src/config/site.js
const SOCIAL = [
  {
    key: "facebook",
    label: "Facebook",
    path: "M22 12.07C22 6.48 17.52 2 11.93 2 6.48 2 2 6.48 2 12.07c0 5.02 3.66 9.18 8.44 9.93v-7.03H8.13v-2.9h2.31V9.13c0-2.28 1.36-3.54 3.44-3.54.99 0 2.03.18 2.03.18v2.23h-1.14c-1.12 0-1.47.7-1.47 1.41v1.7h2.5l-.4 2.9h-2.1V22c4.78-.75 8.44-4.91 8.44-9.93z",
  },
  {
    key: "twitter",
    label: "X (Twitter)",
    path: "M23 4.56c-.8.35-1.66.58-2.56.69a4.48 4.48 0 001.98-2.48c-.86.51-1.8.88-2.81 1.08A4.48 4.48 0 0016.11 3c-2.5 0-4.51 2.28-3.94 4.65-3.75-.2-7.07-2-9.29-4.75-.92 1.6-.46 3.66 1.05 4.7-.7-.02-1.37-.2-1.95-.5v.05c0 2.2 1.55 4.05 3.6 4.47-.62.17-1.27.2-1.94.08.55 1.7 2.15 2.93 4.04 2.96A9.01 9.01 0 010 19.54a12.7 12.7 0 006.88 2.02c8.26 0 12.78-7.49 12.78-13.97 0-.21 0-.42-.02-.63A9.22 9.22 0 0023 4.56z",
  },
  {
    key: "instagram",
    label: "Instagram",
    path: "M7 2h10a5 5 0 015 5v10a5 5 0 01-5 5H7a5 5 0 01-5-5V7a5 5 0 015-5zm5 6.2A3.8 3.8 0 108.2 12 3.8 3.8 0 0012 8.2zm4.8-1.9a1.12 1.12 0 11-1.12-1.12A1.12 1.12 0 0116.8 6.3z",
  },
];

const linkClass =
  "rounded text-white/80 transition hover:text-white hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400";

export default function Footer() {
  const socials = SOCIAL.filter((s) => siteConfig.social?.[s.key]);

  return (
    <footer className="bg-brand-900 text-white/80">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
          {/* About */}
          <div className="lg:col-span-2">
            <p className="font-heading text-xl font-semibold text-white">{siteConfig.name}</p>
            <p className="mt-3 max-w-md text-sm leading-relaxed">
              A Christian school in {siteConfig.county} giving vulnerable children quality CBC education, a lunchtime
              meal and a caring community.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <Link
                href="/donate"
                className="inline-flex items-center rounded-full bg-gold-400 px-5 py-2 text-sm font-bold text-brand-900 transition hover:bg-gold-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-300 focus-visible:ring-offset-2 focus-visible:ring-offset-brand-900"
              >
                Donate
              </Link>
              <Link href="/contact" className={`px-2 py-2 text-sm font-semibold text-white ${linkClass}`}>
                Contact us
              </Link>
            </div>
          </div>

          {/* Explore */}
          <nav aria-label="Footer: explore">
            <p className="text-sm font-bold uppercase tracking-widest text-gold-300">Explore</p>
            <ul className="mt-4 space-y-2 text-sm">
              {EXPLORE.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={linkClass}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Get involved */}
          <nav aria-label="Footer: get involved">
            <p className="text-sm font-bold uppercase tracking-widest text-gold-300">Get involved</p>
            <ul className="mt-4 space-y-2 text-sm">
              {INVOLVED.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={linkClass}>{l.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact */}
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-gold-300">Get in touch</p>
            <address className="mt-4 space-y-2 text-sm not-italic">
              <p>{fullAddress}</p>
              <p>
                Phone:{" "}
                <a href={`tel:${siteConfig.phoneLink}`} className={linkClass}>{siteConfig.phone}</a>
              </p>
              <p className="break-words">
                Email:{" "}
                <a href={`mailto:${siteConfig.email}`} className={linkClass}>{siteConfig.email}</a>
              </p>
            </address>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-6 text-sm sm:flex-row">
          <p>© {new Date().getFullYear()} {siteConfig.name}. All rights reserved.</p>

          {socials.length > 0 && (
            <ul className="flex items-center gap-4">
              {socials.map((s) => (
                <li key={s.key}>
                  <a
                    href={siteConfig.social[s.key]}
                    aria-label={s.label}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block rounded text-white/80 transition hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
                  >
                    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d={s.path} />
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </footer>
  );
}
