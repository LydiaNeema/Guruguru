"use client";
import React from "react";
import ApiForm from "@/src/components/ApiForm";
import { submitVolunteer } from "@/src/utils/api";

const FIELDS = [
  { name: "name", label: "Your name", required: true, maxLength: 100 },
  { name: "email", label: "Email", type: "email", required: true, maxLength: 100 },
  { name: "phone", label: "Phone", type: "tel", maxLength: 15 },
  { name: "skills", label: "Skills you can offer", type: "textarea", rows: 3 },
  { name: "availability", label: "When are you available?", maxLength: 100 },
  { name: "notes", label: "Anything else we should know?", type: "textarea", rows: 3 },
];

export default function Volunteer() {
  return (
    <main className="min-h-screen bg-gray-50 py-16">
      <div className="max-w-2xl mx-auto px-6">
        <h1 className="text-3xl font-bold mb-2">Volunteer with us</h1>
        <p className="text-gray-600 mb-8">
          Teaching, mentoring, gardening, fundraising or fixing things up: there is a place for your time and skills.
        </p>

        <ApiForm
          fields={FIELDS}
          submit={submitVolunteer}
          submitLabel="Send my application"
          successMessage="Thank you for offering your time! We will be in touch soon."
        />
      </div>
    </main>
  );
}
