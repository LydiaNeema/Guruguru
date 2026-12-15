// app/page.jsx  (or pages/index.jsx) 
"use client";
import React, { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";

export default function Home() {
  // smooth scroll for internal links (works client-side)
  useEffect(() => {
    const handler = (e) => {
      const anchor = e.target.closest("a[href^='#']");
      if (!anchor) return;
      e.preventDefault();
      const id = anchor.getAttribute("href").slice(1);
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    document.addEventListener("click", handler);
    return () => document.removeEventListener("click", handler);
  }, []);

  return (
    <main className="min-h-screen bg-gray-50 text-gray-800">
      {/* HERO */}
      <section
        id="home"
        className="relative flex items-center justify-center text-center w-full min-h-[80vh] bg-gray-900/50 overflow-hidden"
        aria-label="Hero"
      >
        <Image
          src="/Guruguru9.jpeg"
          alt="Children learning at Guruguru Christian School"
          priority
          fill
          className="object-cover object-center brightness-75"
        />

        <div className="relative z-10 px-6 py-24 max-w-4xl">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold leading-tight text-white drop-shadow-md">
            Empowering futures, building communities
          </h1>
          <p className="mt-4 text-sm sm:text-base md:text-lg text-gray-100/90 max-w-2xl mx-auto">
            Guruguru Christian School provides holistic education, meals, and community programs
            to help children thrive. We teach, support, and partner with families so the whole
            community grows stronger.
          </p>

          <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center items-center">
            <a
              href="#Donate"
              className="inline-flex items-center justify-center px-5 py-3 rounded-md bg-yellow-500 hover:bg-yellow-600 text-white font-semibold shadow-md focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-400"
            >
              Donate Now
            </a>
            <a
              href="#AboutUs"
              className="inline-flex items-center justify-center px-5 py-3 rounded-md bg-white/90 hover:bg-white text-gray-900 font-medium shadow-sm"
            >
              Learn More
            </a>
            <a
              href="#ContactUs"
              className="inline-flex items-center justify-center px-5 py-3 rounded-md border border-white/20 text-white hover:bg-white/10"
            >
              Contact
            </a>
          </div>

          {/* Impact metrics */}
          <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4 text-white">
            <Metric number="+1000" label="Students supported" />
            <Metric number="4" label="New classrooms (since 2021)" />
            <Metric number="90%" label="Pass rate / transition" />
            <Metric number="+4" label="Community projects" />
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section id="AboutUs" className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h2 className="text-3xl font-bold mb-4">About Guruguru Christian School</h2>
              <p className="text-gray-700 leading-relaxed mb-4">
                Founded to give every child in Guruguru Village access to quality, compassionate
                education. We combine a strong academic program with nutrition support and
                community outreach so learners can thrive in school and life.
              </p>

              <ul className="space-y-2 text-gray-700">
                <li><strong>Location:</strong> Guruguru Village, Kilifi County</li>
                <li><strong>Established:</strong> 2014</li>
                <li><strong>Students:</strong> Over 500 learners across early years & primary</li>
              </ul>

              <div className="mt-6 flex gap-3">
                <a href="#Donate" className="px-4 py-2 bg-yellow-500 hover:bg-yellow-600 text-white rounded-md font-semibold">Donate</a>
                <a href="#WhatWeDo" className="px-4 py-2 border rounded-md bg-white hover:bg-gray-50">Our Programs</a>
              </div>
            </div>

            <div className="rounded-lg overflow-hidden shadow-lg">
              <Image
                src="/Guruguru1.jpeg"
                alt="Students in classroom"
                width={900}
                height={600}
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* PROGRAMS */}
      <section id="WhatWeDo" className="py-16 bg-gray-50">
        <div className="max-w-6xl mx-auto px-6">
          <h3 className="text-2xl font-bold text-center mb-8">Our Programs</h3>
          <div className="grid md:grid-cols-3 gap-6">
            <ProgramCard
              title="Academic Excellence"
              desc="Child-centered curriculum, trained teachers, after-school support and learning materials for all students."
              icon="📚"
            />
            <ProgramCard
              title="Meals & Nutrition"
              desc="Daily school meals and nutrition education so children can learn without hunger."
              icon="🍲"
            />
            <ProgramCard
              title="Community Outreach"
              desc="Health camps, clean water projects, and parent engagement programs that strengthen families."
              icon="🤝"
            />
          </div>
        </div>
      </section>

      {/* STORIES / TESTIMONIALS */}
      <section id="Stories" className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <h3 className="text-2xl font-bold text-center mb-8">Stories & Testimonials</h3>

          <div className="grid md:grid-cols-3 gap-6">
            <Testimonial
              quote="Before the school started providing meals, my child missed classes. Now she is top of her class and proud."
              author="Jane — Parent"
            />
            <Testimonial
              quote="The scholarship allowed me to continue learning. I now dream of becoming a teacher."
              author="Samuel — Student"
            />
            <Testimonial
              quote="The community garden project has decreased hunger and taught practical skills to students."
              author="Mrs. Wanjiru — Teacher"
            />
          </div>
        </div>
      </section>

      {/* GET INVOLVED */}
      <section id="GetInvolved" className="py-16 bg-gray-50">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <h3 className="text-2xl font-bold mb-4">Get involved — make a difference</h3>
          <p className="max-w-2xl mx-auto text-gray-700 mb-6">
            You can support Guruguru Christian School by donating, sponsoring a student, volunteering
            time or partnering with us on projects. Every gift directly helps children stay in
            school and learn.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="#Donate" className="px-6 py-3 rounded-md bg-yellow-500 hover:bg-yellow-600 text-white font-semibold">Donate</a>
            <a href="/volunteer" className="px-6 py-3 rounded-md border bg-white hover:bg-gray-50">Volunteer</a>
            <a href="/partnerships" className="px-6 py-3 rounded-md border bg-white hover:bg-gray-50">Partner With Us</a>
          </div>

          <div className="mt-10 grid md:grid-cols-3 gap-4">
            <StatCard number="+1000" label="Students supported" />
            <StatCard number="120" label="Monthly meals provided" />
            <StatCard number="+6" label="Active volunteers" />
          </div>
        </div>
      </section>

      {/* GALLERY (simple grid) */}
      <section id="Gallery" className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-6">
          <h3 className="text-2xl font-bold text-center mb-8">Gallery</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {["/Guruguru1.jpeg","/Guruguru2.jpeg","/Guruguru3.jpeg","/Guruguru4.jpeg","/Guruguru5.jpeg","/Guruguru6.jpeg"].map((src,i)=>(
              <div key={i} className="rounded overflow-hidden shadow-sm">
                <Image src={src} alt={`Gallery ${i+1}`} width={400} height={300} className="w-full h-28 object-cover"/>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT / DONATE anchor area (simple) */}
      <section id="Donate" className="py-16 bg-gray-900 text-white">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h3 className="text-2xl font-bold mb-4">Support a child — donate today</h3>
          <p className="mb-6 text-gray-200">Small gifts add up. Your donation funds meals, learning materials and scholarships.</p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/donate" className="px-6 py-3 rounded-md bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-semibold">Give Monthly</Link>
            <Link href="/donate" className="px-6 py-3 rounded-md bg-white/10 hover:bg-white/20 border">One-time Gift</Link>
          </div>

          <p className="mt-6 text-sm text-gray-400">We use trusted partners for payments. We share impact reports with donors.</p>
        </div>
      </section>

      {/* Contact anchor to match navbar */}
      <section id="ContactUs" className="py-12 bg-white">
        <div className="max-w-4xl mx-auto px-6">
          <h4 className="text-xl font-bold mb-3">Contact Us</h4>
          <p className="text-gray-700 mb-4">Email: <a href="mailto:info@guruguru.school" className="text-yellow-600">info@guruguru.school</a> — Phone: <a href="tel:+254721286531" className="text-yellow-600">+254 721286531</a></p>
          <p className="text-gray-600">Address: Guruguru Village, Kilifi County, Kenya</p>
        </div>
      </section>
    </main>
  );
}

/* Small presentational subcomponents */
function Metric({ number, label }) {
  return (
    <div className="bg-white/10 backdrop-blur-sm rounded-lg py-6 px-4 text-center">
      <div className="text-2xl md:text-3xl font-extrabold">{number}</div>
      <div className="mt-1 text-sm">{label}</div>
    </div>
  );
}

function ProgramCard({ title, desc, icon }) {
  return (
    <article className="bg-white rounded-lg shadow-sm p-6 border">
      <div className="text-3xl">{icon}</div>
      <h4 className="mt-4 font-semibold text-lg">{title}</h4>
      <p className="mt-2 text-gray-600">{desc}</p>
    </article>
  );
}

function Testimonial({ quote, author }) {
  return (
    <blockquote className="bg-gray-50 p-6 rounded-lg shadow-sm border">
      <p className="text-gray-800 italic">“{quote}”</p>
      <cite className="mt-4 block text-sm text-gray-600">— {author}</cite>
    </blockquote>
  );
}

function StatCard({ number, label }) {
  return (
    <div className="bg-white rounded-lg shadow p-4">
      <div className="text-xl font-bold">{number}</div>
      <div className="text-sm text-gray-600">{label}</div>
    </div>
  );
}
