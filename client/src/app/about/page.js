// app/about/page.jsx
import React from "react";
import Image from "next/image";
import Link from "next/link";

export default function AboutUs() {
  return (
    <main className="min-h-screen bg-white text-gray-800 px-6 py-12">
      <div className="max-w-5xl mx-auto">
        <div className="grid md:grid-cols-2 gap-8 items-center">
          <div>
            <h1 className="text-4xl font-bold mb-4">About Guruguru Christian School</h1>
            <p className="text-gray-700 mb-4">
              Founded to give every child in Guruguru Village access to quality, compassionate education.
              We combine academic learning with nutrition support and community programmes that uplift families.
            </p>

            <ul className="space-y-2 text-gray-700 mb-6">
              <li><strong>Location:</strong> Guruguru Village, Kilifi County</li>
              <li><strong>Established:</strong> 2018</li>
              <li><strong>Students:</strong> 500+ learners</li>
            </ul>

            <div className="flex gap-3">
              <Link href="/donate" className="px-4 py-2 bg-yellow-500 text-white rounded-md">Donate</Link>
              <Link href="/" className="px-4 py-2 border rounded-md">Back to Home</Link>
            </div>
          </div>

          <div className="rounded-lg overflow-hidden shadow">
            <Image src="/survey3.jpg" alt="Students" width={900} height={600} className="w-full h-full object-cover" />
          </div>
        </div>
      </div>
    </main>
  );
}
