"use client";
import React, { useEffect, useState } from "react";
import { getTestimonials } from "@/src/utils/api";

// Shown first, and kept if the API is unreachable or has no testimonials yet.
const FALLBACK_TESTIMONIALS = [
  {
    id: "jane",
    author: "Jane — Parent",
    content:
      "Before the school started providing meals, my child missed classes. Now she is top of her class and proud.",
  },
  {
    id: "samuel",
    author: "Samuel — Student",
    content:
      "The scholarship allowed me to continue learning. I now dream of becoming a teacher.",
  },
  {
    id: "wanjiru",
    author: "Mrs. Wanjiru — Teacher",
    content:
      "The community garden project has decreased hunger and taught practical skills to students.",
  },
];

export default function TestimonialsSection() {
  const [testimonials, setTestimonials] = useState(FALLBACK_TESTIMONIALS);

  useEffect(() => {
    let cancelled = false;
    getTestimonials()
      .then((data) => {
        if (!cancelled && Array.isArray(data) && data.length > 0) setTestimonials(data);
      })
      .catch((err) => console.warn("Could not load testimonials:", err.message));
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="grid md:grid-cols-3 gap-6">
      {testimonials.map((item) => (
        <blockquote key={item.id} className="rounded-2xl bg-cream p-8 ring-1 ring-brand-900/5">
          <div className="font-heading text-5xl leading-none text-gold-500" aria-hidden="true">“</div>
          <p className="mt-2 text-lg leading-relaxed text-gray-800">{item.content}</p>
          <cite className="mt-5 block text-sm font-bold not-italic text-brand-700">— {item.author}</cite>
        </blockquote>
      ))}
    </div>
  );
}
