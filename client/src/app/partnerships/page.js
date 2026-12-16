"use client";
import React from "react";
import ApiForm from "@/src/components/ApiForm";
import { submitPartnership } from "@/src/utils/api";

const FIELDS = [
  { name: "org_name", label: "Organisation name", required: true, maxLength: 100 },
  { name: "contact_email", label: "Contact email", type: "email", required: true, maxLength: 100 },
  { name: "message", label: "How would you like to partner with us?", type: "textarea", rows: 5 },
];

export default function Partnerships() {
  return (
    <main className="min-h-screen bg-gray-50 py-16">
      <div className="max-w-2xl mx-auto px-6">
        <h1 className="text-3xl font-bold mb-2">Partner with us</h1>
        <p className="text-gray-600 mb-8">
          Churches, businesses, schools and NGOs: tell us about your organisation and how we can work together.
        </p>

        <ApiForm
          fields={FIELDS}
          submit={submitPartnership}
          submitLabel="Send enquiry"
          successMessage="Thank you for your interest in partnering with us! We will contact you soon."
        />
      </div>
    </main>
  );
}
