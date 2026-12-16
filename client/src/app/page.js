// src/app/page.js  (a server component, so Home can carry its own SEO metadata)
import React from "react";
import Image from "next/image";
import Link from "next/link";
import ProgramsSection from "@/src/components/ProgramsSection";
import TestimonialsSection from "@/src/components/TestimonialsSection";
import ImpactStats from "@/src/components/ImpactStats";
import GallerySection from "@/src/components/GallerySection";
import { siteConfig, fullAddress } from "@/src/config/site";

const TITLE = "Guruguru Christian School | CBC School in Kilifi County";
const DESCRIPTION =
  "A Christian school in Kilifi County giving vulnerable children quality CBC education from PP1 to Grade 9, a lunchtime meal and a caring community.";

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "website",
    url: "/",
    siteName: siteConfig.name,
    locale: "en_KE",
    images: [{ url: "/Guruguru9.jpeg", width: 1200, height: 630, alt: `Pupils of ${siteConfig.name}` }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

// ---- Shared look for buttons ----
const focusRing =
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2";
const btnGold = `inline-flex items-center justify-center rounded-full bg-gold-400 px-6 py-3 font-bold text-brand-900 shadow-md transition hover:bg-gold-500 ${focusRing}`;
const btnLight = `inline-flex items-center justify-center rounded-full border border-white/50 px-6 py-3 font-semibold text-white transition hover:bg-white/10 ${focusRing}`;
const btnOutline = `inline-flex items-center justify-center rounded-full border border-brand-700 px-6 py-3 font-semibold text-brand-700 transition hover:bg-brand-50 ${focusRing}`;

function SectionHeading({ eyebrow, title, children, align = "center" }) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-xl"}>
      <p className="text-sm font-bold uppercase tracking-widest text-gold-700">{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-semibold leading-tight text-brand-900 sm:text-4xl">{title}</h2>
      {children && <p className="mt-4 text-lg text-gray-600">{children}</p>}
    </div>
  );
}

function Tick() {
  return (
    <svg className="mt-1 h-5 w-5 flex-none text-leaf-600" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M16.7 5.3a1 1 0 010 1.4l-7.5 7.5a1 1 0 01-1.4 0L3.3 9.7a1 1 0 111.4-1.4l3.8 3.8 6.8-6.8a1 1 0 011.4 0z"
        clipRule="evenodd"
      />
    </svg>
  );
}

const HERO_POINTS = ["CBC curriculum", siteConfig.levels, "Lunchtime meals", "Water at school"];

const STORY_POINTS = [
  `Competency-Based Curriculum (CBC) from ${siteConfig.levels}`,
  "A lunchtime meal, so no child learns hungry",
  "Water tanks that keep water available at school",
  "Christian values that shape character and care",
];

const GET_INVOLVED = [
  {
    icon: "💛",
    title: "Donate",
    text: "Fund meals, learning materials and scholarships so more children can stay in school.",
    href: "/donate",
    label: "Give today",
  },
  {
    icon: "🤝",
    title: "Volunteer",
    text: "Share your time and skills with our learners and our community.",
    href: "/volunteer",
    label: "Offer your help",
  },
  {
    icon: "🏫",
    title: "Partner with us",
    text: "Churches, businesses and organisations: let's work together on projects that lift the village.",
    href: "/partnerships",
    label: "Start a conversation",
  },
];

export default function Home() {
  return (
    <main className="text-gray-800">
      {/* ================= HERO ================= */}
      <section id="home" aria-label="Welcome" className="relative isolate overflow-hidden bg-brand-900 text-white">
        <Image
          src="/Guruguru9.jpeg"
          alt={`Pupils of ${siteConfig.name} in ${siteConfig.village}, ${siteConfig.county}`}
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover object-center"
        />
        {/* Dark gradient keeps the text readable on any photo */}
        <div
          className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-900/95 via-brand-900/80 to-brand-900/40"
          aria-hidden="true"
        />

        <div className="mx-auto max-w-6xl px-6 pb-32 pt-20 md:pb-44 md:pt-28">
          <p className="inline-flex rounded-full bg-white/10 px-4 py-1.5 text-sm font-semibold text-gold-300 ring-1 ring-white/20">
            {siteConfig.village} · {siteConfig.county}, {siteConfig.country}
          </p>
          <h1 className="mt-6 max-w-3xl text-4xl font-semibold leading-tight sm:text-5xl md:text-6xl">
            Every child in Guruguru deserves to learn, eat and hope.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/90 md:text-xl">
            {siteConfig.name} gives vulnerable children a quality education, a lunchtime meal and a caring
            Christian community, so they can thrive in school and in life.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/donate" className={btnGold}>Donate now</Link>
            <Link href="/about" className={btnLight}>Our story</Link>
            <Link href="/volunteer" className="px-3 py-3 font-semibold text-white underline-offset-4 hover:underline">
              Volunteer →
            </Link>
          </div>

          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold text-white/90">
            {HERO_POINTS.map((point) => (
              <li key={point} className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-gold-400" aria-hidden="true" />
                {point}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ================= IMPACT BAND (overlaps the hero) ================= */}
      <div className="relative z-10 -mt-16 px-6">
        <div className="mx-auto max-w-5xl">
          <ImpactStats
            variant="band"
            metrics={["students_supported", "new_classrooms", "pass_rate", "community_projects"]}
          />
        </div>
      </div>

      {/* ================= ABOUT ================= */}
      <section id="AboutUs" className="scroll-mt-20 bg-white py-20">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 md:grid-cols-2">
          <div className="overflow-hidden rounded-2xl shadow-xl">
            <Image
              src="/Guruguru1.jpeg"
              alt={`Learners in class at ${siteConfig.name}`}
              width={900}
              height={600}
              sizes="(min-width: 768px) 50vw, 100vw"
              className="h-full w-full object-cover"
            />
          </div>

          <div>
            <SectionHeading eyebrow="Who we are" title="A school built on compassion" align="left" />
            <p className="mt-5 leading-relaxed text-gray-700">
              {siteConfig.name} exists so that no child in {siteConfig.village} misses out on a good education
              because of their family&rsquo;s circumstances. Led by compassion, we care for vulnerable and needy
              children and walk with their families.
            </p>

            <ul className="mt-6 space-y-3 text-gray-700">
              {STORY_POINTS.map((point) => (
                <li key={point} className="flex gap-3">
                  <Tick />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <p className="mt-6 text-sm font-semibold text-gray-600">
              Established {siteConfig.established} · {siteConfig.learners} learners · {siteConfig.county}
            </p>

            <div className="mt-6">
              <Link href="/about" className={btnOutline}>Read our full story</Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================= PROGRAMS ================= */}
      <section id="WhatWeDo" className="scroll-mt-20 bg-cream py-20">
        <div className="mx-auto max-w-6xl px-6">
          <SectionHeading eyebrow="What we do" title="Learning, nourishment and community">
            More than a classroom: we help children learn, eat well and grow up supported.
          </SectionHeading>
          <div className="mt-12">
            <ProgramsSection />
          </div>
        </div>
      </section>

      {/* ================= TESTIMONIALS ================= */}
      <section id="Stories" className="scroll-mt-20 bg-white py-20">
        <div className="mx-auto max-w-6xl px-6">
          <SectionHeading eyebrow="Stories" title="Voices from our community" />
          <div className="mt-12">
            <TestimonialsSection />
          </div>
        </div>
      </section>

      {/* ================= GET INVOLVED ================= */}
      <section id="GetInvolved" className="scroll-mt-20 bg-brand-50 py-20">
        <div className="mx-auto max-w-6xl px-6">
          <SectionHeading eyebrow="Get involved" title="Make a difference, your way">
            You can support {siteConfig.name} by donating, sponsoring a student, volunteering your time or
            partnering with us on projects. Every gift helps children stay in school and learn.
          </SectionHeading>

          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {GET_INVOLVED.map((item) => (
              <article key={item.title} className="flex flex-col rounded-2xl bg-white p-8 shadow-sm ring-1 ring-brand-900/5">
                <div className="text-4xl" aria-hidden="true">{item.icon}</div>
                <h3 className="mt-4 text-xl font-semibold text-brand-900">{item.title}</h3>
                <p className="mt-2 flex-1 text-gray-600">{item.text}</p>
                <Link href={item.href} className="mt-6 inline-flex items-center font-bold text-brand-700 hover:text-brand-900 hover:underline">
                  {item.label} →
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ================= GALLERY ================= */}
      <section id="Gallery" className="scroll-mt-20 bg-white py-20">
        <div className="mx-auto max-w-6xl px-6">
          <SectionHeading eyebrow="Gallery" title="Life at Guruguru" />
          <div className="mt-12">
            <GallerySection limit={6} compact />
          </div>
        </div>
      </section>

      {/* ================= DONATE CALL TO ACTION ================= */}
      <section id="Donate" className="scroll-mt-20 bg-brand-900 py-20 text-white">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <h2 className="text-3xl font-semibold sm:text-4xl">Help a child stay in school</h2>
          <p className="mt-4 text-lg text-white/90">
            Small gifts add up. Your donation funds meals, learning materials and scholarships.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/donate" className={btnGold}>Give monthly</Link>
            <Link href="/donate" className={btnLight}>Give once</Link>
          </div>
          <p className="mt-6 text-sm text-white/70">
            Questions about giving?{" "}
            <Link href="/contact" className="font-semibold text-gold-300 underline underline-offset-4">
              Get in touch
            </Link>
            .
          </p>
        </div>
      </section>

      {/* ================= CONTACT ================= */}
      <section id="ContactUs" className="scroll-mt-20 bg-cream py-20">
        <div className="mx-auto max-w-5xl px-6">
          <SectionHeading eyebrow="Contact" title="Come and see us, or say hello" />

          <div className="mt-12 grid gap-6 text-center sm:grid-cols-3">
            <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-brand-900/5">
              <div className="text-3xl" aria-hidden="true">📍</div>
              <h3 className="mt-3 font-semibold text-brand-900">Visit</h3>
              <p className="mt-1 text-gray-600">{fullAddress}</p>
            </div>
            <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-brand-900/5">
              <div className="text-3xl" aria-hidden="true">✉️</div>
              <h3 className="mt-3 font-semibold text-brand-900">Email</h3>
              <p className="mt-1">
                <a href={`mailto:${siteConfig.email}`} className="break-all font-semibold text-brand-700 hover:underline">
                  {siteConfig.email}
                </a>
              </p>
            </div>
            <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-brand-900/5">
              <div className="text-3xl" aria-hidden="true">📞</div>
              <h3 className="mt-3 font-semibold text-brand-900">Call</h3>
              <p className="mt-1">
                <a href={`tel:${siteConfig.phoneLink}`} className="font-semibold text-brand-700 hover:underline">
                  {siteConfig.phone}
                </a>
              </p>
            </div>
          </div>

          <div className="mt-10 text-center">
            <Link href="/contact" className={btnOutline}>Send us a message</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
