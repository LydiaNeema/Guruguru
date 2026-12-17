// src/app/gallery/page.js
import React from "react";
import Link from "next/link";
import GallerySection from "@/src/components/GallerySection";
import { btnGold, btnLight } from "@/src/components/ui";
import { siteConfig } from "@/src/config/site";
import { fetchGalleryServer } from "@/src/utils/serverApi";

const TITLE = "Gallery | Life at Guruguru Christian School, Kilifi County";
const DESCRIPTION =
  "Photos from everyday life at Guruguru Christian School in Guruguru Village, Kilifi County, Kenya.";

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/gallery" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: "website",
    url: "/gallery",
    siteName: siteConfig.name,
    locale: "en_KE",
    images: [{ url: "/Guruguru9.jpeg", width: 1200, height: 630, alt: `Pupils of ${siteConfig.name}` }],
  },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION },
};

// Fetched on the server and refreshed at most once a minute.
export const revalidate = 60;

export default async function Gallery() {
  const photos = await fetchGalleryServer();

  return (
    <main className="text-gray-800">
      {/* ================= INTRO ================= */}
      <section className="bg-gradient-to-br from-brand-900 via-brand-800 to-brand-700 text-white">
        <div className="mx-auto max-w-4xl px-6 py-16 text-center md:py-24">
          <p className="text-sm font-bold uppercase tracking-widest text-gold-300">Gallery</p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight sm:text-5xl">Life at Guruguru</h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-white/90">
            A look at everyday life at {siteConfig.name}: learning, growing and thriving together in{" "}
            {siteConfig.county}.
          </p>
        </div>
      </section>

      {/* ================= PHOTOS ================= */}
      <section className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-6">
          <GallerySection initialPhotos={photos ?? undefined} />
        </div>
      </section>

      {/* ================= CALL TO ACTION ================= */}
      <section className="bg-brand-900 py-16 text-white">
        <div className="mx-auto max-w-3xl px-6 text-center">
          <h2 className="text-3xl font-semibold">Come and see for yourself</h2>
          <p className="mt-4 text-lg text-white/90">
            You are welcome to visit the school, or support a child who is learning here today.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/contact" className={btnGold}>Plan a visit</Link>
            <Link href="/donate" className={btnLight}>Donate</Link>
          </div>
        </div>
      </section>
    </main>
  );
}
