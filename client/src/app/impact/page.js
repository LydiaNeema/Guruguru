import React from "react";
import Link from "next/link";
import ImpactStats from "@/src/components/ImpactStats";

export const metadata = {
  title: "Our Impact | Guruguru Christian School",
};

export default function Impact() {
  return (
    <main className="min-h-screen bg-gray-50 py-16">
      <div className="max-w-5xl mx-auto px-6">
        <h1 className="text-3xl font-bold text-center mb-2">Our Impact</h1>
        <p className="text-center text-gray-600 max-w-2xl mx-auto mb-10">
          Together with our supporters, we are helping children in Guruguru Village learn, eat well and thrive.
        </p>

        <ImpactStats variant="grid" />

        <div className="mt-12 text-center">
          <Link
            href="/donate"
            className="inline-block rounded bg-yellow-500 px-6 py-3 font-semibold text-gray-900 hover:bg-yellow-400"
          >
            Help us do more
          </Link>
        </div>
      </div>
    </main>
  );
}
