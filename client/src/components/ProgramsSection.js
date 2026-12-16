"use client";
import React, { useEffect, useState } from "react";
import { getPrograms } from "@/src/utils/api";

// Shown first, and kept if the API is unreachable or has no programs yet,
// so the page never looks broken.
const FALLBACK_PROGRAMS = [
  {
    id: "academic",
    name: "Academic Excellence",
    description:
      "Child-centered curriculum, trained teachers, after-school support and learning materials for all students.",
  },
  {
    id: "meals",
    name: "Meals & Nutrition",
    description:
      "Daily school meals and nutrition education so children can learn without hunger.",
  },
  {
    id: "outreach",
    name: "Community Outreach",
    description:
      "Health camps, clean water projects, and parent engagement programs that strengthen families.",
  },
];

// The database doesn't store icons, so they live here, matched by name.
const ICONS = {
  "Academic Excellence": "📚",
  "Meals & Nutrition": "🍲",
  "Community Outreach": "🤝",
};

export default function ProgramsSection() {
  const [programs, setPrograms] = useState(FALLBACK_PROGRAMS);

  useEffect(() => {
    let cancelled = false;
    getPrograms()
      .then((data) => {
        if (!cancelled && Array.isArray(data) && data.length > 0) setPrograms(data);
      })
      .catch((err) => console.warn("Could not load programs:", err.message));
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="grid md:grid-cols-3 gap-6">
      {programs.map((program) => (
        <article key={program.id} className="bg-white rounded-lg shadow-sm p-6 border">
          <div className="text-3xl">{ICONS[program.name] || "✨"}</div>
          <h4 className="mt-4 font-semibold text-lg">{program.name}</h4>
          <p className="mt-2 text-gray-600">{program.description}</p>
        </article>
      ))}
    </div>
  );
}
