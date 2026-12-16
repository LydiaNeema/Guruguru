// app/components/Footer.jsx
"use client";

import Link from "next/link";

export default function Footer() {
  
  return (
    <footer className="bg-gray-50 text-gray-700 border-t border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* About */}
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Guruguru Christian School</h3>
            <p className="mt-3 text-sm leading-relaxed">
              Empowering children and families in our community through quality education,
              practical skills and compassionate outreach. Together we build brighter futures.
            </p>

            <div className="mt-4 flex items-center space-x-3">
              <Link
                href="/#Donate"
                className="inline-flex items-center px-3 py-2 rounded-md bg-yellow-500 hover:bg-yellow-600 text-white text-sm font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-400"
              >
                Donate
              </Link>
              <Link href="/contact" className="text-sm hover:underline">Contact</Link>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-semibold text-gray-900">Quick links</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/#home" className="hover:underline">Home</Link></li>
              <li><Link href="/about" className="hover:underline">About Us</Link></li>
              <li><Link href="/what-we-do" className="hover:underline">What We Do</Link></li>
              <li><Link href="/gallery" className="hover:underline">Gallery</Link></li>
              <li><Link href="/contact" className="hover:underline">Contact</Link></li>
            </ul>
          </div>

          {/* Programs / Impact */}
          <div>
            <h4 className="text-sm font-semibold text-gray-900">Programs & Impact</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/programs/academic" className="hover:underline">Academic Programs</Link></li>
              <li><Link href="/programs/nutrition" className="hover:underline">Nutrition & Meals</Link></li>
              <li><Link href="/programs/outreach" className="hover:underline">Community Outreach</Link></li>
              <li><Link href="/programs/skills" className="hover:underline">Skills & Extracurriculars</Link></li>
            </ul>
          </div>

          {/* Contact & Newsletter */}
          <div>
            <h4 className="text-sm font-semibold text-gray-900">Get in touch</h4>
            <address className="not-italic mt-3 text-sm space-y-2">
              <div>Guruguru Village,</div>
              <div>Kilifi County, Kenya</div>
              <div>Phone: <a href="tel:+254700000000" className="hover:underline">+254721286531</a></div>
              <div>Email: <a href="mailto:info@guruguru.school" className="hover:underline">info@guruguru.school</a></div>
            </address>
          </div>
        </div>

        {/* Social + legal */}
        <div className="mt-8 border-t border-gray-200 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            {/* Social icons (replace href with your real social links) */}
            <a href="https://facebook.com" aria-label="Facebook" className="hover:opacity-80">
              <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M22 12.07C22 6.48 17.52 2 11.93 2 6.48 2 2 6.48 2 12.07c0 5.02 3.66 9.18 8.44 9.93v-7.03H8.13v-2.9h2.31V9.13c0-2.28 1.36-3.54 3.44-3.54.99 0 2.03.18 2.03.18v2.23h-1.14c-1.12 0-1.47.7-1.47 1.41v1.7h2.5l-.4 2.9h-2.1V22c4.78-.75 8.44-4.91 8.44-9.93z"/>
              </svg>
            </a>
            <a href="https://twitter.com" aria-label="Twitter" className="hover:opacity-80">
              <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M23 4.56c-.8.35-1.66.58-2.56.69a4.48 4.48 0 001.98-2.48c-.86.51-1.8.88-2.81 1.08A4.48 4.48 0 0016.11 3c-2.5 0-4.51 2.28-3.94 4.65-3.75-.2-7.07-2-9.29-4.75-.92 1.6-.46 3.66 1.05 4.7-.7-.02-1.37-.2-1.95-.5v.05c0 2.2 1.55 4.05 3.6 4.47-.62.17-1.27.2-1.94.08.55 1.7 2.15 2.93 4.04 2.96A9.01 9.01 0 010 19.54a12.7 12.7 0 006.88 2.02c8.26 0 12.78-7.49 12.78-13.97 0-.21 0-.42-.02-.63A9.22 9.22 0 0023 4.56z"/>
              </svg>
            </a>
            <a href="https://instagram.com" aria-label="Instagram" className="hover:opacity-80">
              <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M7 2h10a5 5 0 015 5v10a5 5 0 01-5 5H7a5 5 0 01-5-5V7a5 5 0 015-5zm5 6.2A3.8 3.8 0 108.2 12 3.8 3.8 0 0012 8.2zm4.8-1.9a1.12 1.12 0 11-1.12-1.12A1.12 1.12 0 0116.8 6.3z"/>
              </svg>
            </a>
          </div>

          <div className="text-sm text-gray-500">
            <div>© {new Date().getFullYear()} Guruguru Christian School. All rights reserved.</div>
            <div className="mt-1">Built with ♥ — <a href="#" className="hover:underline">YourName</a></div>
          </div>
        </div>
      </div>
    </footer>
  );
}
