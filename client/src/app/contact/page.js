"use client";
import React, { useState } from "react";
import { submitContact, getFieldErrors, errorMessage } from "@/src/utils/api";

const EMPTY_FORM = { name: "", email: "", phone: "", subject: "", message: "" };

const inputClass =
  "w-full rounded border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500";

function Field({ label, name, error, children }) {
  return (
    <div>
      <label htmlFor={name} className="block text-sm font-medium text-gray-700 mb-1">
        {label}
      </label>
      {children}
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
}

export default function Contact() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [status, setStatus] = useState("idle"); // idle | sending | success | error
  const [fieldErrors, setFieldErrors] = useState({});
  const [message, setMessage] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("sending");
    setFieldErrors({});
    setMessage("");
    try {
      await submitContact(form);
      setForm(EMPTY_FORM);
      setStatus("success");
    } catch (err) {
      setFieldErrors(getFieldErrors(err));
      setMessage(errorMessage(err));
      setStatus("error");
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 py-16">
      <div className="max-w-2xl mx-auto px-6">
        <h1 className="text-3xl font-bold mb-2">Contact Us</h1>
        <p className="text-gray-600 mb-8">
          Questions, visits or ways to help? Send us a message and we will get back to you.
        </p>

        {status === "success" && (
          <div role="status" className="mb-6 rounded border border-green-300 bg-green-50 p-4 text-green-800">
            Thank you! Your message has been received.
          </div>
        )}
        {status === "error" && (
          <div role="alert" className="mb-6 rounded border border-red-300 bg-red-50 p-4 text-red-800">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5 bg-white p-6 rounded-lg shadow-sm border">
          <Field label="Your name *" name="name" error={fieldErrors.name}>
            <input id="name" name="name" value={form.name} onChange={handleChange} required maxLength={100} className={inputClass} />
          </Field>
          <Field label="Email *" name="email" error={fieldErrors.email}>
            <input id="email" name="email" type="email" value={form.email} onChange={handleChange} required maxLength={100} className={inputClass} />
          </Field>
          <Field label="Phone" name="phone" error={fieldErrors.phone}>
            <input id="phone" name="phone" type="tel" value={form.phone} onChange={handleChange} maxLength={20} className={inputClass} />
          </Field>
          <Field label="Subject" name="subject" error={fieldErrors.subject}>
            <input id="subject" name="subject" value={form.subject} onChange={handleChange} maxLength={150} className={inputClass} />
          </Field>
          <Field label="Message *" name="message" error={fieldErrors.message}>
            <textarea id="message" name="message" rows={5} value={form.message} onChange={handleChange} required className={inputClass} />
          </Field>

          <button
            type="submit"
            disabled={status === "sending"}
            className="rounded bg-yellow-500 px-5 py-2 font-semibold text-gray-900 hover:bg-yellow-400 disabled:opacity-60"
          >
            {status === "sending" ? "Sending..." : "Send message"}
          </button>
        </form>
      </div>
    </main>
  );
}
