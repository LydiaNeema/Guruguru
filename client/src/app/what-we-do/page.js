import React from "react";
import ProgramsSection from "@/src/components/ProgramsSection";

export const metadata = {
  title: "What We Do | Guruguru Christian School",
};

export default function WhatWeDo() {
  return (
    <main className="min-h-screen bg-gray-50 py-16">
      <div className="max-w-6xl mx-auto px-6">
        <h1 className="text-3xl font-bold text-center mb-2">What We Do</h1>
        <p className="text-center text-gray-600 max-w-2xl mx-auto mb-10">
          We combine quality teaching with nutrition and community support, so children can learn and thrive.
        </p>
        <ProgramsSection />
      </div>
    </main>
  );
}
