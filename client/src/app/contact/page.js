// src/app/contact/page.js
import React from "react";
import ApiForm from "@/src/components/ApiForm";
import { siteConfig, fullAddress } from "@/src/config/site";

const TITLE = "Contact Us | Guruguru Christian School, Kilifi County";
const DESCRIPTION =
  "Contact Guruguru Christian School in Guruguru Village, Kilifi County: send a message, call or email us, or plan a visit.";

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/contact" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "website",
    url: "/contact",
    siteName: siteConfig.name,
    locale: "en_KE",
    images: [{ url: "/Guruguru9.jpeg", width: 1200, height: 630, alt: `Pupils of ${siteConfig.name}` }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

const FIELDS = [
  { name: "name", label: "Your name", required: true, maxLength: 100 },
  { name: "email", label: "Email", type: "email", required: true, maxLength: 100 },
  { name: "phone", label: "Phone (optional)", type: "tel", maxLength: 20 },
  { name: "subject", label: "Subject (optional)", maxLength: 150 },
  { name: "message", label: "Message", type: "textarea", required: true, rows: 6, maxLength: 5000 },
];

export default function Contact() {
  return (
    <main className="text-gray-800">
      {/* ================= INTRO ================= */}
      <section className="bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700 text-white">
        <div className="mx-auto max-w-4xl px-6 py-16 text-center md:py-24">
          <p className="text-sm font-bold uppercase tracking-widest text-gold-300">Contact</p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight sm:text-5xl">We would love to hear from you</h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-white/90">
            Questions about the school, a visit, volunteering or giving? Send us a message, or reach us using the
            details below.
          </p>
        </div>
      </section>

      {/* ================= DETAILS + FORM ================= */}
      <section className="bg-cream py-16">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 lg:grid-cols-5">
          <div className="space-y-5 lg:col-span-2">
            <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-brand-900/5">
              <div className="text-3xl" aria-hidden="true">📍</div>
              <h2 className="mt-3 text-lg font-semibold text-brand-900">Visit</h2>
              <p className="mt-1 text-gray-600">{fullAddress}</p>
            </div>
            <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-brand-900/5">
              <div className="text-3xl" aria-hidden="true">📞</div>
              <h2 className="mt-3 text-lg font-semibold text-brand-900">Call</h2>
              <p className="mt-1">
                <a href={`tel:${siteConfig.phoneLink}`} className="font-semibold text-brand-700 hover:underline">
                  {siteConfig.phone}
                </a>
              </p>
            </div>
            <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-brand-900/5">
              <div className="text-3xl" aria-hidden="true">✉️</div>
              <h2 className="mt-3 text-lg font-semibold text-brand-900">Email</h2>
              <p className="mt-1">
                <a href={`mailto:${siteConfig.email}`} className="break-all font-semibold text-brand-700 hover:underline">
                  {siteConfig.email}
                </a>
              </p>
            </div>
          </div>

          <div className="lg:col-span-3">
            <h2 className="mb-4 text-2xl font-semibold text-brand-900">Send us a message</h2>
            <ApiForm
              fields={FIELDS}
              endpoint="/contact"
              submitLabel="Send message"
              successMessage="Thank you! Your message has been received."
            />
          </div>
        </div>
      </section>
    </main>
  );
}
