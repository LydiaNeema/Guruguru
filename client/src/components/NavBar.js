// app/components/NavBar.jsx  (or wherever you keep it)
"use client";
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";

export default function NavBar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileRef = useRef(null);

  // Close mobile menu when clicking outside or pressing Escape
  useEffect(() => {
    function handleClickOutside(e) {
      if (mobileRef.current && !mobileRef.current.contains(e.target)) {
        setMobileOpen(false);
      }
    }
    function handleEsc(e) {
      if (e.key === "Escape") setMobileOpen(false);
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  return (
    <nav className="bg-white shadow-sm sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-3">
              <Image
                src="/survey3.jpg" // replace with your logo file in /public
                alt="Guruguru Christian School Logo"
                width={56}
                height={56}
                className="rounded-full object-cover"
              />
              <span className="font-semibold text-lg text-gray-800">
                Guruguru Christian School
              </span>
            </Link>
          </div>

          {/* Desktop nav links */}
          <div className="hidden md:flex md:items-center md:space-x-6">
            <Link className="text-gray-700 hover:text-gray-900 px-2 py-1 rounded text-sm" href="/#home">Home</Link>
            <Link className="text-gray-700 hover:text-gray-900 px-2 py-1 rounded text-sm" href="/about">About Us</Link>
            <Link className="text-gray-700 hover:text-gray-900 px-2 py-1 rounded text-sm" href="/what-we-do">What We Do</Link>
            <Link className="text-gray-700 hover:text-gray-900 px-2 py-1 rounded text-sm" href="/impact">Impact</Link>
            <Link className="text-gray-700 hover:text-gray-900 px-2 py-1 rounded text-sm" href="/gallery">Gallery</Link>
            <Link className="text-gray-700 hover:text-gray-900 px-2 py-1 rounded text-sm" href="/contact">Contact Us</Link>

            {/* CTA: Donate */}
            <Link
              href="/#Donate"
              className="ml-4 inline-flex items-center px-4 py-2 rounded-md text-sm font-medium bg-yellow-500 hover:bg-yellow-600 text-white shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-400"
            >
              Donate
            </Link>
          </div>

          {/* Mobile button */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setMobileOpen((s) => !s)}
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
              className="inline-flex items-center justify-center p-2 rounded-md text-gray-700 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-400"
            >
              {/* Hamburger / X icon */}
              <svg className={`h-6 w-6 transition-transform ${mobileOpen ? "transform rotate-45" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                {mobileOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      <div
        ref={mobileRef}
        className={`md:hidden border-t border-gray-100 transition-max-height duration-200 overflow-hidden ${mobileOpen ? "max-h-[1000px]" : "max-h-0"}`}
      >
        <div className="px-4 pt-4 pb-6 space-y-2">
          <Link onClick={() => setMobileOpen(false)} href="/#home" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-50">Home</Link>
          <Link onClick={() => setMobileOpen(false)} href="/about" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-50">About Us</Link>
          <Link onClick={() => setMobileOpen(false)} href="/what-we-do" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-50">What We Do</Link>
          <Link onClick={() => setMobileOpen(false)} href="/impact" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-50">Impact</Link>
          <Link onClick={() => setMobileOpen(false)} href="/gallery" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-50">Gallery</Link>

          <div className="border-t border-gray-100"></div>

          <Link onClick={() => setMobileOpen(false)} href="/contact" className="block px-3 py-2 rounded-md text-base font-medium text-gray-700 hover:bg-gray-50">Contact Us</Link>

          {/* Donate CTA (mobile) */}
          <Link
            onClick={() => setMobileOpen(false)}
            href="/#Donate"
            className="block mt-2 px-4 py-2 rounded-md text-center font-medium bg-yellow-500 hover:bg-yellow-600 text-white"
          >
            Donate
          </Link>
        </div>
      </div>
    </nav>
  );
}
