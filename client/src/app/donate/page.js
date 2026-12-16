"use client";
import React from "react";
import ApiForm from "@/src/components/ApiForm";
import { submitDonation } from "@/src/utils/api";

const FIELDS = [
  { name: "donor_name", label: "Your name", required: true, maxLength: 100 },
  { name: "donor_email", label: "Email", type: "email", required: true, maxLength: 100 },
  { name: "amount", label: "Amount (KES)", type: "number", required: true, min: 1, step: "1" },
  {
    name: "type",
    label: "Type of gift",
    type: "select",
    required: true,
    defaultValue: "one-time",
    options: [
      { value: "one-time", label: "One-time gift" },
      { value: "recurring", label: "Monthly (recurring)" },
    ],
  },
];

export default function Donate() {
  return (
    <main className="min-h-screen bg-gray-50 py-16">
      <div className="max-w-2xl mx-auto px-6">
        <h1 className="text-3xl font-bold mb-2">Support a child — donate today</h1>
        <p className="text-gray-600 mb-4">
          Small gifts add up. Your donation funds meals, learning materials and scholarships.
        </p>
        <p className="text-sm text-gray-600 mb-8 rounded border border-yellow-300 bg-yellow-50 p-3">
          Tell us what you would like to give. We will email you payment instructions to complete your gift.
        </p>

        <ApiForm
          fields={FIELDS}
          submit={submitDonation}
          submitLabel="Pledge my gift"
          successMessage="Thank you for your generosity! We have recorded your pledge and will email you payment instructions shortly."
        />
      </div>
    </main>
  );
}
