// Small pieces of the design system shared by several pages.
// Change a button style here and every page that uses it changes with it.
import React from "react";

const focusRing =
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2";

// Buttons: gold = main action, light = on dark backgrounds, outline = on light backgrounds
export const btnGold = `inline-flex items-center justify-center rounded-full bg-gold-400 px-6 py-3 font-bold text-brand-900 shadow-md transition hover:bg-gold-500 ${focusRing}`;
export const btnLight = `inline-flex items-center justify-center rounded-full border border-white/50 px-6 py-3 font-semibold text-white transition hover:bg-white/10 ${focusRing}`;
export const btnOutline = `inline-flex items-center justify-center rounded-full border border-brand-700 px-6 py-3 font-semibold text-brand-700 transition hover:bg-brand-50 ${focusRing}`;

// Small gold label + serif title + optional intro line
export function SectionHeading({ eyebrow, title, children, align = "center" }) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-xl"}>
      <p className="text-sm font-bold uppercase tracking-widest text-gold-700">{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-semibold leading-tight text-brand-900 sm:text-4xl">{title}</h2>
      {children && <p className="mt-4 text-lg text-gray-600">{children}</p>}
    </div>
  );
}

// Green tick used in checklists
export function Tick() {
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
