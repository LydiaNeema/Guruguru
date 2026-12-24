"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { GROUPS, RESOURCES } from "@/src/config/adminResources";
import { listItems } from "@/src/utils/adminApi";
import { formatValue } from "@/src/utils/format";

export default function AdminDashboard() {
  const [data, setData] = useState(null); // { key: array | null }

  useEffect(() => {
    let cancelled = false;
    const keys = Object.keys(RESOURCES);
    Promise.allSettled(keys.map((key) => listItems(RESOURCES[key].path))).then((results) => {
      if (cancelled) return;
      setData(Object.fromEntries(keys.map((key, i) => [key, results[i].status === "fulfilled" ? results[i].value : null])));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const pledged = data?.donations ? data.donations.reduce((sum, d) => sum + Number(d.amount || 0), 0) : null;

  return (
    <div>
      <h1 className="text-2xl font-semibold text-brand-900">Dashboard</h1>
      <p className="mt-1 text-sm text-gray-600">Welcome. Choose something to manage.</p>

      {GROUPS.map((group) => (
        <section key={group.title} className="mt-8" aria-label={group.title}>
          <h2 className="text-sm font-bold uppercase tracking-widest text-gray-500">{group.title}</h2>
          <ul className="mt-3 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {group.keys.map((key) => {
              const count = data ? data[key]?.length : undefined;
              return (
                <li key={key}>
                  <Link
                    href={`/admin/${key}`}
                    className="block rounded-2xl bg-white p-5 shadow-sm ring-1 ring-brand-900/5 transition hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400"
                  >
                    <p className="font-semibold text-brand-900">{RESOURCES[key].label}</p>
                    <p className="mt-2 font-heading text-3xl font-semibold text-brand-700">
                      {data === null ? "…" : count === undefined ? "—" : count}
                    </p>
                    {key === "donations" && pledged !== null && (
                      <p className="mt-1 text-sm text-gray-600">{formatValue(pledged, "money")} pledged</p>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
