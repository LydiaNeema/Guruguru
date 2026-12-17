"use client";
import React, { useEffect, useState } from "react";
import { getImpact } from "@/src/utils/api";

// Shown first, and kept if the API is unreachable or empty.
const FALLBACK_IMPACT = [
  { id: "students_supported", metric: "students_supported", description: "Students supported", value: 1000, unit: "+" },
  { id: "new_classrooms", metric: "new_classrooms", description: "New classrooms (since 2021)", value: 4, unit: null },
  { id: "pass_rate", metric: "pass_rate", description: "Pass rate / transition", value: 90, unit: "%" },
  { id: "community_projects", metric: "community_projects", description: "Community projects", value: 4, unit: "+" },
  { id: "monthly_meals", metric: "monthly_meals", description: "Monthly meals provided", value: 120, unit: null },
  { id: "active_volunteers", metric: "active_volunteers", description: "Active volunteers", value: 6, unit: "+" },
];

// Emoji shown on the full Impact page, matched by metric key.
const ICONS = {
  students_supported: "🎓",
  new_classrooms: "🏫",
  pass_rate: "📈",
  community_projects: "🌍",
  monthly_meals: "🍲",
  active_volunteers: "🙋",
};

// Three looks for the same numbers: the hero banner, the small cards, a full page.
const VARIANTS = {
  // Floating white strip under the hero
  band: {
    wrapper: "grid grid-cols-2 md:grid-cols-4 gap-px overflow-hidden rounded-2xl bg-gray-100 shadow-xl ring-1 ring-black/5",
    card: "bg-white px-4 py-7 text-center",
    number: "font-heading text-3xl font-semibold text-brand-800 md:text-4xl",
    label: "mt-1 text-sm text-gray-600",
  },
  // On a dark background
  hero: {
    wrapper: "mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4 text-white",
    card: "bg-white/10 backdrop-blur-sm rounded-lg py-6 px-4 text-center",
    number: "text-2xl md:text-3xl font-extrabold",
    label: "mt-1 text-sm",
  },
  // Small cards
  card: {
    wrapper: "mt-10 grid md:grid-cols-3 gap-4",
    card: "rounded-xl bg-white p-4 shadow-sm ring-1 ring-brand-900/5",
    number: "font-heading text-xl font-semibold text-brand-800",
    label: "text-sm text-gray-600",
  },
  // The full Impact page
  grid: {
    wrapper: "grid grid-cols-2 md:grid-cols-3 gap-6",
    card: "rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-brand-900/5",
    icon: "mb-3 text-4xl",
    number: "font-heading text-4xl font-semibold text-brand-700",
    label: "mt-2 text-gray-700",
  },
};

function formatValue({ value, unit }) {
  return `${Number(value).toLocaleString("en-US")}${unit || ""}`;
}

/**
 * metrics -- optional list of metric keys to show, in that order
 *            (e.g. ["students_supported", "pass_rate"]). Omit it to show all.
 * variant -- "band" | "hero" | "card" | "grid"
 * initialRecords -- figures already fetched on the server. When given, they are
 *            used straight away and the browser does not fetch again.
 */
export default function ImpactStats({ metrics, variant = "grid", initialRecords }) {
  const [records, setRecords] = useState(initialRecords || FALLBACK_IMPACT);

  useEffect(() => {
    if (initialRecords) return;
    let cancelled = false;
    getImpact()
      .then((data) => {
        if (!cancelled && Array.isArray(data) && data.length > 0) setRecords(data);
      })
      .catch((err) => console.warn("Could not load impact figures:", err.message));
    return () => {
      cancelled = true;
    };
  }, [initialRecords]);

  const shown = metrics
    ? metrics.map((key) => records.find((r) => r.metric === key)).filter(Boolean)
    : records;
  const style = VARIANTS[variant] || VARIANTS.grid;

  return (
    <div className={style.wrapper}>
      {shown.map((item) => (
        <div key={item.id} className={style.card}>
          {style.icon && ICONS[item.metric] && (
            <div className={style.icon} aria-hidden="true">{ICONS[item.metric]}</div>
          )}
          <div className={style.number}>{formatValue(item)}</div>
          <div className={style.label}>{item.description}</div>
        </div>
      ))}
    </div>
  );
}
