// src/app/what-we-do/page.js
import React from "react";
import Link from "next/link";
import ProgramsSection from "@/src/components/ProgramsSection";
import { SectionHeading, Tick, btnGold, btnLight } from "@/src/components/ui";
import { siteConfig } from "@/src/config/site";

const TITLE = "What We Do | CBC Education and School Meals in Kilifi County";
const DESCRIPTION =
  "Quality CBC teaching from PP1 to Grade 9, lunchtime meals, water at school and community care for vulnerable children in Guruguru, Kilifi County.";

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/what-we-do" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "website",
    url: "/what-we-do",
    siteName: siteConfig.name,
    locale: "en_KE",
    images: [{ url: "/Guruguru9.jpeg", width: 1200, height: 630, alt: `Pupils of ${siteConfig.name}` }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

const PILLARS = [
  {
    id: "learning",
    icon: "📚",
    label: "Learning",
    eyebrow: "Learning",
    title: "Quality education under the CBC",
    text: `We teach Kenya's Competency-Based Curriculum (CBC) from ${siteConfig.levels}. With enough teachers for our classes, learners get the attention they need to build knowledge, skills and confidence.`,
    points: [
      `CBC from ${siteConfig.levels}`,
      "Enough teachers for our classes",
      "A Christian environment where character grows alongside learning",
    ],
  },
  {
    id: "nourishment",
    icon: "🍲",
    label: "Nourishment",
    eyebrow: "Nourishment",
    title: "Meals and water, so no child learns hungry",
    text: "Hunger and thirst make learning hard. We provide a meal at lunchtime and have water tanks at school, so children can concentrate and take part fully in every lesson.",
    points: ["A meal at lunchtime", "Water tanks at school", "Children who can focus on learning, not on their stomachs"],
  },
  {
    id: "community",
    icon: "🤝",
    label: "Community & faith",
    eyebrow: "Community & faith",
    title: "Walking with families",
    text: "We exist for vulnerable and needy children, and a child's success depends on their family and community. Led by compassion, we work with families and partners to lift the whole village.",
    points: [
      "Care for vulnerable and needy families",
      "Community outreach programmes",
      "Christian values that guide everything we do",
    ],
  },
];

const LEVELS = [
  {
    name: "Pre-Primary",
    classes: "PP1 – PP2",
    age: "Typically ages 4–5",
    text: "Early learning in language, mathematics, environmental and creative activities.",
  },
  {
    name: "Lower Primary",
    classes: "Grades 1 – 3",
    age: "Typically ages 6–8",
    text: "Building strong foundations in reading, writing, numbers and everyday skills.",
  },
  {
    name: "Upper Primary",
    classes: "Grades 4 – 6",
    age: "Typically ages 9–11",
    text: "Widening knowledge across more learning areas, including science and technology.",
  },
  {
    name: "Junior School",
    classes: "Grades 7 – 9",
    age: "Typically ages 12–14",
    text: "Exploring interests and talents as learners prepare for Senior School.",
  },
];

const SUPPORT = [
  { icon: "🍲", title: "Meals", text: "Helps us keep lunch on the table for our learners." },
  { icon: "✏️", title: "Learning materials", text: "Books and supplies so every child can take part in class." },
  { icon: "🎓", title: "Scholarships", text: "Helps children stay in school when their families cannot afford it." },
];

const FAQS = [
  [
    "Which classes and curriculum do you offer?",
    `We teach the Competency-Based Curriculum (CBC) from ${siteConfig.levels}, which covers Pre-Primary, Lower Primary, Upper Primary and Junior School.`,
  ],
  ["Do learners receive meals at school?", "Yes. We provide a meal at lunchtime so children can learn without hunger."],
  ["Can I volunteer at the school?", "Yes. Tell us about your skills and availability on our Volunteer page and we will be in touch."],
  [
    "Can my church, business or organisation partner with you?",
    "Yes. Send us an enquiry on our Partnerships page and tell us how you would like to work together.",
  ],
  [
    "How do I donate?",
    "On our Donate page you can pledge a one-time or monthly gift. We will email you payment instructions.",
  ],
];

export default function WhatWeDo() {
  return (
    <main className="text-gray-800">
      {/* ================= INTRO ================= */}
      <section className="bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700 text-white" aria-labelledby="page-title">
        <div className="mx-auto max-w-4xl px-6 py-20 text-center md:py-28">
          <p className="text-sm font-bold uppercase tracking-widest text-gold-300">What we do</p>
          <h1 id="page-title" className="mt-3 text-4xl font-semibold leading-tight sm:text-5xl">
            Education, meals and care for every child
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-white/90">
            At {siteConfig.name} in {siteConfig.county}, we combine quality teaching with a lunchtime meal, water at
            school and community support, so vulnerable children can learn and thrive.
          </p>

          <nav aria-label="On this page" className="mt-8 flex flex-wrap justify-center gap-2">
            {PILLARS.map((p) => (
              <a
                key={p.id}
                href={`#${p.id}`}
                className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold ring-1 ring-white/25 transition hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
              >
                {p.label}
              </a>
            ))}
            <a
              href="#levels"
              className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold ring-1 ring-white/25 transition hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
            >
              Our classes
            </a>
          </nav>
        </div>
      </section>

      {/* ================= OUR PROGRAMS (from the database) ================= */}
      <section className="bg-cream py-20">
        <div className="mx-auto max-w-6xl px-6">
          <SectionHeading eyebrow="Our programs" title="Three ways we help children thrive">
            Everything we do falls into three areas of care.
          </SectionHeading>
          <div className="mt-12">
            <ProgramsSection />
          </div>
        </div>
      </section>

      {/* ================= THE THREE PILLARS IN DETAIL ================= */}
      {PILLARS.map((pillar, index) => (
        <section
          key={pillar.id}
          id={pillar.id}
          className={`scroll-mt-20 py-20 ${index % 2 === 0 ? "bg-white" : "bg-brand-50"}`}
        >
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 md:grid-cols-2">
            <div className={index % 2 === 1 ? "md:order-2" : ""}>
              <div
                className="flex aspect-[4/3] items-center justify-center rounded-3xl bg-gradient-to-br from-gold-300/40 to-brand-100 text-8xl shadow-inner"
                aria-hidden="true"
              >
                {pillar.icon}
              </div>
            </div>

            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-gold-700">{pillar.eyebrow}</p>
              <h2 className="mt-2 text-3xl font-semibold leading-tight text-brand-900">{pillar.title}</h2>
              <p className="mt-4 leading-relaxed text-gray-700">{pillar.text}</p>
              <ul className="mt-6 space-y-3 text-gray-700">
                {pillar.points.map((point) => (
                  <li key={point} className="flex gap-3">
                    <Tick />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      ))}

      {/* ================= CLASSES / CBC LEVELS ================= */}
      <section id="levels" className="scroll-mt-20 bg-cream py-20">
        <div className="mx-auto max-w-6xl px-6">
          <SectionHeading eyebrow="Our classes" title="From PP1 to Grade 9">
            We follow the CBC structure, so children grow through four stages at {siteConfig.name}.
          </SectionHeading>

          <ol className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {LEVELS.map((level, i) => (
              <li key={level.name} className="rounded-2xl border-t-4 border-gold-400 bg-white p-6 shadow-sm ring-1 ring-brand-900/5">
                <p className="text-xs font-bold uppercase tracking-widest text-gray-500">Stage {i + 1}</p>
                <h3 className="mt-1 text-xl font-semibold text-brand-900">{level.name}</h3>
                <p className="mt-1 font-bold text-brand-700">{level.classes}</p>
                <p className="text-sm text-gray-500">{level.age}</p>
                <p className="mt-3 text-gray-600">{level.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ================= WHERE YOUR SUPPORT GOES ================= */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-5xl px-6">
          <SectionHeading eyebrow="Your support" title="Where your gift goes">
            Your donation funds meals, learning materials and scholarships.
          </SectionHeading>

          <div className="mt-12 grid gap-6 sm:grid-cols-3">
            {SUPPORT.map((item) => (
              <article key={item.title} className="rounded-2xl bg-brand-50 p-8 text-center">
                <div className="text-4xl" aria-hidden="true">{item.icon}</div>
                <h3 className="mt-3 text-xl font-semibold text-brand-900">{item.title}</h3>
                <p className="mt-2 text-gray-600">{item.text}</p>
              </article>
            ))}
          </div>

          <div className="mt-10 text-center">
            <Link href="/donate" className={btnGold}>Donate now</Link>
          </div>
        </div>
      </section>

      {/* ================= FAQ ================= */}
      <section className="bg-cream py-20" aria-labelledby="faq-heading">
        <div className="mx-auto max-w-3xl px-6">
          <h2 id="faq-heading" className="text-center text-3xl font-semibold text-brand-900">
            Frequently asked questions
          </h2>
          <div className="mt-10 space-y-3">
            {FAQS.map(([question, answer]) => (
              <details key={question} className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-brand-900/5">
                <summary className="cursor-pointer font-semibold text-brand-900">{question}</summary>
                <p className="mt-2 text-gray-700">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ================= CLOSING CALL TO ACTION ================= */}
      <section className="bg-brand-900 py-20 text-white">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <h2 className="text-3xl font-semibold sm:text-4xl">Be part of what we do</h2>
          <p className="mt-4 text-lg text-white/90">
            Give, volunteer your time or partner with us. Together we can keep children learning, fed and hopeful.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/donate" className={btnGold}>Donate</Link>
            <Link href="/volunteer" className={btnLight}>Volunteer</Link>
            <Link href="/partnerships" className={btnLight}>Partner with us</Link>
          </div>
          <p className="mt-6 text-sm text-white/70">
            Want to know more?{" "}
            <Link href="/about" className="font-semibold text-gold-300 underline underline-offset-4">
              Read our story
            </Link>{" "}
            or{" "}
            <Link href="/contact" className="font-semibold text-gold-300 underline underline-offset-4">
              contact us
            </Link>
            .
          </p>
        </div>
      </section>
    </main>
  );
}
