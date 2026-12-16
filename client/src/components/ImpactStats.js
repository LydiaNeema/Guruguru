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

// Three looks for the same numbers: the hero banner, the small cards, a full page.
const VARIANTS = {
  hero: {
    wrapper: "mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4 text-white",
    card: "bg-white/10 backdrop-blur-sm rounded-lg py-6 px-4 text-center",
    number: "text-2xl md:text-3xl font-extrabold",
    label: "mt-1 text-sm",
  },
  card: {
    wrapper: "mt-10 grid md:grid-cols-3 gap-4",
    card: "bg-white rounded-lg shadow p-4",
    number: "text-xl font-bold",
    label: "text-sm text-gray-600",
  },
  grid: {
    wrapper: "grid grid-cols-2 md:grid-cols-3 gap-6",
    card: "bg-white rounded-lg shadow-sm border p-8 text-center",
    number: "text-4xl font-extrabold text-yellow-600",
    label: "mt-2 text-gray-700",
  },
};

function formatValue({ value, unit }) {
  return `${Number(value).toLocaleString("en-US")}${unit || ""}`;
}

/**
 * metrics -- optional list of metric keys to show, in that order
 *            (e.g. ["students_supported", "pass_rate"]). Omit it to show all.
 * variant -- "hero" | "card" | "grid"
 */
export default function ImpactStats({ metrics, variant = "grid" }) {
  const [records, setRecords] = useState(FALLBACK_IMPACT);

  useEffect(() => {
    let cancelled = false;
    getImpact()
      .then((data) => {
        if (!cancelled && Array.isArray(data) && data.length > 0) setRecords(data);
      })
      .catch((err) => console.warn("Could not load impact figures:", err.message));
    return () => {
      cancelled = true;
    };
  }, []);

  const shown = metrics
    ? metrics.map((key) => records.find((r) => r.metric === key)).filter(Boolean)
    : records;
  const style = VARIANTS[variant] || VARIANTS.grid;

  return (
    <div className={style.wrapper}>
      {shown.map((item) => (
        <div key={item.id} className={style.card}>
          <div className={style.number}>{formatValue(item)}</div>
          <div className={style.label}>{item.description}</div>
        </div>
      ))}
    </div>
  );
}
