// src/app/impact/page.js
import React from "react";
import Link from "next/link";
import ImpactStats from "@/src/components/ImpactStats";
import TestimonialsSection from "@/src/components/TestimonialsSection";
import { SectionHeading, btnGold, btnLight } from "@/src/components/ui";
import { siteConfig } from "@/src/config/site";
import { fetchImpactServer } from "@/src/utils/serverApi";

const TITLE = "Our Impact | Guruguru Christian School, Kilifi County";
const DESCRIPTION =
  "See the difference Guruguru Christian School is making in Kilifi County: learners supported, new classrooms, school meals and community projects.";

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/impact" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "website",
    url: "/impact",
    siteName: siteConfig.name,
    locale: "en_KE",
    images: [{ url: "/Guruguru9.jpeg", width: 1200, height: 630, alt: `Pupils of ${siteConfig.name}` }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

// Fetched on the server and refreshed at most once a minute.
export const revalidate = 60;

const STEPS = [
  {
    title: "You give",
    text: "Donate once or monthly, volunteer your time, or partner with us as an organisation.",
  },
  {
    title: "We put it to work",
    text: "Your gift funds meals, learning materials and scholarships for our learners.",
  },
  {
    title: "A child thrives",
    text: "More children are learning, fed and able to stay in school, with hope for the future.",
  },
];

export default async function Impact() {
  const records = await fetchImpactServer();

  return (
    <main className="text-gray-800">
      {/* ================= INTRO ================= */}
      <section className="bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700 text-white">
        <div className="mx-auto max-w-4xl px-6 py-20 text-center md:py-28">
          <p className="text-sm font-bold uppercase tracking-widest text-gold-300">Our impact</p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight sm:text-5xl">
            The difference your support makes
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-white/90">
            Behind every number is a child who is learning, fed and hopeful. This is what {siteConfig.name} is doing
            in {siteConfig.village}, {siteConfig.county}, with the help of donors, volunteers and partners.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/donate" className={btnGold}>Donate now</Link>
            <Link href="/about" className={btnLight}>Our story</Link>
          </div>
        </div>
      </section>

      {/* ================= THE NUMBERS ================= */}
      <section className="bg-cream py-20">
        <div className="mx-auto max-w-5xl px-6">
          <SectionHeading eyebrow="In numbers" title="What we have achieved together" />
          <div className="mt-12">
            <ImpactStats variant="grid" initialRecords={records} />
          </div>
          <p className="mt-8 text-center text-sm text-gray-600">
            Questions about our figures?{" "}
            <Link href="/contact" className="font-semibold text-brand-700 underline underline-offset-4">
              Ask us
            </Link>
            . We are happy to explain.
          </p>
        </div>
      </section>

      {/* ================= HOW A GIFT BECOMES IMPACT ================= */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-5xl px-6">
          <SectionHeading eyebrow="How it works" title="From your gift to a child&rsquo;s future">
            Every contribution follows a simple path.
          </SectionHeading>

          <ol className="mt-12 grid gap-6 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <li key={step.title} className="rounded-2xl bg-brand-50 p-8">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold-400 text-lg font-bold text-brand-900">
                  {i + 1}
                </span>
                <h3 className="mt-4 text-xl font-semibold text-brand-900">{step.title}</h3>
                <p className="mt-2 text-gray-600">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ================= STORIES ================= */}
      <section className="bg-cream py-20">
        <div className="mx-auto max-w-6xl px-6">
          <SectionHeading eyebrow="Stories" title="In their own words" />
          <div className="mt-12">
            <TestimonialsSection />
          </div>
        </div>
      </section>

      {/* ================= CALL TO ACTION ================= */}
      <section className="bg-brand-900 py-20 text-white">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <h2 className="text-3xl font-semibold sm:text-4xl">Help us do even more</h2>
          <p className="mt-4 text-lg text-white/90">
            With your support, more children can learn, eat well and stay in school.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/donate" className={btnGold}>Donate</Link>
            <Link href="/volunteer" className={btnLight}>Volunteer</Link>
            <Link href="/partnerships" className={btnLight}>Partner with us</Link>
          </div>
          <p className="mt-6 text-sm text-white/70">
            Would you like to visit the school?{" "}
            <Link href="/contact" className="font-semibold text-gold-300 underline underline-offset-4">
              Get in touch
            </Link>
            .
          </p>
        </div>
      </section>
    </main>
  );
}
