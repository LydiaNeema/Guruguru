// src/components/NavBar.js
"use client";
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { siteConfig } from "@/src/config/site";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/what-we-do", label: "What We Do" },
  { href: "/impact", label: "Impact" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
];

const focusRing =
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2";

export default function NavBar() {
  const [open, setOpen] = useState(false);
  const headerRef = useRef(null);
  const pathname = usePathname();

  const isActive = (href) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  // Close the mobile menu after moving to another page
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  // Close the mobile menu when clicking outside it or pressing Escape
  useEffect(() => {
    function onPointerDown(e) {
      if (headerRef.current && !headerRef.current.contains(e.target)) setOpen(false);
    }
    function onKeyDown(e) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const desktopLink = (href) =>
    `rounded-full px-3 py-2 text-sm font-semibold transition ${focusRing} ${
      isActive(href) ? "bg-brand-50 text-brand-900" : "text-gray-700 hover:bg-brand-50 hover:text-brand-900"
    }`;

  const mobileLink = (href) =>
    `block rounded-lg px-3 py-3 text-base font-semibold ${focusRing} ${
      isActive(href) ? "bg-brand-50 text-brand-900" : "text-gray-700 hover:bg-gray-50"
    }`;

  return (
    <header ref={headerRef} className="sticky top-0 z-40 border-b border-brand-900/10 bg-white/95 backdrop-blur">
      <nav aria-label="Main" className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo + name */}
        <Link href="/" className={`flex items-center gap-3 rounded-full ${focusRing}`}>
          <Image
            src={siteConfig.logo}
            alt=""
            width={44}
            height={44}
            priority
            className="h-11 w-11 rounded-full object-cover ring-1 ring-brand-900/10"
          />
          <span className="font-heading text-base font-semibold leading-tight text-brand-900 sm:text-lg">
            {siteConfig.name}
          </span>
        </Link>

        {/* Desktop links */}
        <ul className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className={desktopLink(link.href)}
                aria-current={isActive(link.href) ? "page" : undefined}
              >
                {link.label}
              </Link>
            </li>
          ))}
          <li className="ml-3">
            <Link
              href="/donate"
              className={`inline-flex items-center rounded-full bg-gold-400 px-5 py-2 text-sm font-bold text-brand-900 shadow-sm transition hover:bg-gold-500 ${focusRing}`}
            >
              Donate
            </Link>
          </li>
        </ul>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          className={`inline-flex items-center justify-center rounded-lg p-2 text-brand-900 hover:bg-brand-50 lg:hidden ${focusRing}`}
        >
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            {open ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div id="mobile-menu" className="border-t border-brand-900/10 bg-white lg:hidden">
          <ul className="space-y-1 px-4 pb-6 pt-3">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={mobileLink(link.href)}
                  aria-current={isActive(link.href) ? "page" : undefined}
                >
                  {link.label}
                </Link>
              </li>
            ))}
            <li className="pt-2">
              <Link
                href="/donate"
                onClick={() => setOpen(false)}
                className={`block rounded-full bg-gold-400 px-4 py-3 text-center font-bold text-brand-900 hover:bg-gold-500 ${focusRing}`}
              >
                Donate
              </Link>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}
