// src/app/about/page.js
import React from "react";
import Image from "next/image";
import Link from "next/link";

const TITLE = "About Us | Guruguru Christian School, Kilifi County";
const DESCRIPTION =
  "Guruguru Christian School in Kilifi County offers CBC education from PP1 to Junior School, with school meals and water for vulnerable children.";
const PHOTO = "/Guruguru9.jpeg";
const PHOTO_ALT = "Pupils of Guruguru Christian School in Guruguru Village, Kilifi County";

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/about" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "website",
    url: "/about",
    siteName: "Guruguru Christian School",
    locale: "en_KE",
    images: [{ url: PHOTO, width: 900, height: 600, alt: PHOTO_ALT }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

// Structured data: helps Google understand this is a school, where it is, and when it began.
const schoolSchema = {
  "@context": "https://schema.org",
  "@type": "School",
  name: "Guruguru Christian School",
  description:
    "A Christian school in Guruguru Village, Kilifi County, Kenya, teaching the Competency-Based Curriculum (CBC) from PP1 to Junior School and serving vulnerable and needy children.",
  foundingDate: "2018",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Guruguru Village",
    addressRegion: "Kilifi County",
    addressCountry: "KE",
  },
  ...(process.env.NEXT_PUBLIC_SITE_URL ? { url: process.env.NEXT_PUBLIC_SITE_URL } : {}),
};

const FACTS = [
  ["Location", "Guruguru Village, Kilifi County, Kenya"],
  ["Established", "2018"],
  ["Learners", "500+"],
  ["Curriculum", "Competency-Based Curriculum (CBC)"],
  ["Classes", "PP1 to Junior School (Grade 9)"],
  ["Faith", "Christian"],
];

const OFFERINGS = [
  {
    icon: "📚",
    title: "Quality CBC education",
    text: "We teach Kenya's Competency-Based Curriculum from PP1 through Junior School, with enough teachers to give every learner the attention they need.",
  },
  {
    icon: "🍲",
    title: "Lunchtime meals",
    text: "We provide a meal at lunchtime so children can concentrate and learn without hunger.",
  },
  {
    icon: "💧",
    title: "Water at school",
    text: "Our water tanks make sure learners and staff have water available at school.",
  },
  {
    icon: "🙏",
    title: "Christian values",
    text: "We nurture faith, character and compassion alongside academic learning.",
  },
];

const VALUES = [
  ["Compassion", "We lead with care for every child, especially the vulnerable and needy."],
  ["Faith", "We are a Christian school, guided by Christ's love in all we do."],
  ["Excellence", "We aim for the best in teaching and learning."],
  ["Community", "We work with families, churches and partners to lift the whole village."],
];

const FAQS = [
  ["What curriculum does Guruguru Christian School follow?", "We follow Kenya's Competency-Based Curriculum (CBC)."],
  ["Which classes do you offer?", "We offer classes from PP1 up to Junior School (Grade 9)."],
  ["Where is the school?", "We are in Guruguru Village, Kilifi County, Kenya."],
  ["Do learners get lunch at school?", "Yes. We provide a meal at lunchtime so children can learn without hunger."],
  ["How can I support the school?", "You can donate, volunteer your time and skills, or partner with us as an organisation. See the links in the \"How you can help\" section above."],
];

const buttonPrimary =
  "inline-block rounded-md bg-yellow-500 px-5 py-2.5 font-semibold text-gray-900 hover:bg-yellow-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-600 focus-visible:ring-offset-2";
const buttonSecondary =
  "inline-block rounded-md border border-gray-300 bg-white px-5 py-2.5 font-semibold text-gray-800 hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-yellow-600 focus-visible:ring-offset-2";

export default function AboutUs() {
  return (
    <main className="bg-white text-gray-800">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schoolSchema).replace(/</g, "\\u003c") }}
      />

      {/* INTRO */}
      <section className="px-6 py-14 md:py-20" aria-labelledby="about-heading">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-10 items-center">
          <div>
            <h1 id="about-heading" className="text-4xl font-bold mb-4">
              About Guruguru Christian School
            </h1>
            <p className="text-lg text-gray-700 mb-6">
              Guruguru Christian School is a compassionate, faith-based school in Guruguru Village, Kilifi County,
              Kenya. Since 2018 we have given children from vulnerable and needy families access to quality
              education, a lunchtime meal and a caring Christian community.
            </p>

            <dl className="mb-8 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
              {FACTS.map(([label, value]) => (
                <div key={label} className="border-l-4 border-yellow-500 pl-3">
                  <dt className="font-semibold text-gray-900">{label}</dt>
                  <dd className="text-gray-700">{value}</dd>
                </div>
              ))}
            </dl>

            <div className="flex flex-wrap gap-3">
              <Link href="/donate" className={buttonPrimary}>Support our work</Link>
              <Link href="/contact" className={buttonSecondary}>Contact us</Link>
            </div>
          </div>

          <div className="rounded-lg overflow-hidden shadow-lg">
            <Image
              src={PHOTO}
              alt={PHOTO_ALT}
              width={900}
              height={600}
              priority
              sizes="(min-width: 768px) 50vw, 100vw"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* STORY */}
      <section className="bg-gray-50 px-6 py-14" aria-labelledby="story-heading">
        <div className="max-w-3xl mx-auto">
          <h2 id="story-heading" className="text-2xl font-bold mb-4">Our story</h2>
          <p className="text-gray-700 mb-4">
            Guruguru Christian School was founded in 2018 with one conviction: no child in Guruguru Village should
            miss out on a good education because of their family&rsquo;s circumstances.
          </p>
          <p className="text-gray-700">
            Led by compassion, we serve vulnerable and needy children and work with their families and the wider
            community, so that every child can learn, grow and thrive. Today more than 500 learners are part of our
            school family.
          </p>
        </div>
      </section>

      {/* WHAT WE OFFER */}
      <section className="px-6 py-14" aria-labelledby="offer-heading">
        <div className="max-w-5xl mx-auto">
          <h2 id="offer-heading" className="text-2xl font-bold mb-2 text-center">What we offer</h2>
          <p className="text-center text-gray-600 max-w-2xl mx-auto mb-8">
            Everything a child needs to learn well: good teaching, a meal, water and a caring community.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {OFFERINGS.map((item) => (
              <article key={item.title} className="rounded-lg border bg-white p-6 shadow-sm">
                <div className="text-3xl" aria-hidden="true">{item.icon}</div>
                <h3 className="mt-3 text-lg font-semibold">{item.title}</h3>
                <p className="mt-2 text-gray-600">{item.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* MISSION, VISION, VALUES */}
      <section className="bg-gray-50 px-6 py-14" aria-labelledby="mission-heading">
        <div className="max-w-5xl mx-auto">
          <h2 id="mission-heading" className="text-2xl font-bold mb-8 text-center">Our mission, vision and values</h2>
          <div className="grid md:grid-cols-2 gap-6 mb-10">
            <div className="rounded-lg bg-white border p-6 shadow-sm">
              <h3 className="font-semibold text-lg">Our mission</h3>
              <p className="mt-2 text-gray-700">
                To give every child in Guruguru, especially the vulnerable and needy, a quality, Christ-centred
                education in a caring environment.
              </p>
            </div>
            <div className="rounded-lg bg-white border p-6 shadow-sm">
              <h3 className="font-semibold text-lg">Our vision</h3>
              <p className="mt-2 text-gray-700">
                A community where every child learns, is cared for and has hope for the future.
              </p>
            </div>
          </div>
          <ul className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {VALUES.map(([name, text]) => (
              <li key={name} className="border-l-4 border-yellow-500 bg-white p-4 shadow-sm">
                <strong className="block text-gray-900">{name}</strong>
                <span className="text-sm text-gray-700">{text}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* HOW YOU CAN HELP */}
      <section className="px-6 py-14" aria-labelledby="help-heading">
        <div className="max-w-3xl mx-auto text-center">
          <h2 id="help-heading" className="text-2xl font-bold mb-3">How you can help</h2>
          <p className="text-gray-700 mb-6">
            Your donation funds meals, learning materials and scholarships. You can also give your time and skills,
            or partner with us as a church, business or organisation.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link href="/donate" className={buttonPrimary}>Donate</Link>
            <Link href="/volunteer" className={buttonSecondary}>Volunteer</Link>
            <Link href="/partnerships" className={buttonSecondary}>Partner with us</Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-gray-50 px-6 py-14" aria-labelledby="faq-heading">
        <div className="max-w-3xl mx-auto">
          <h2 id="faq-heading" className="text-2xl font-bold mb-6">Frequently asked questions</h2>
          <div className="space-y-3">
            {FAQS.map(([question, answer]) => (
              <details key={question} className="rounded-lg border bg-white p-4 shadow-sm">
                <summary className="cursor-pointer font-semibold text-gray-900">{question}</summary>
                <p className="mt-2 text-gray-700">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
