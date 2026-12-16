"use client";
import React, { useState } from "react";
import { getFieldErrors, errorMessage } from "@/src/utils/api";

const inputClass =
  "w-full rounded border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-500";

function buildInitial(fields) {
  return Object.fromEntries(fields.map((f) => [f.name, f.defaultValue ?? ""]));
}

/**
 * A reusable form that sends its values to the API.
 *
 * fields       -- [{ name, label, type, required, maxLength, min, step, options, defaultValue }]
 *                 `name` must match the field name the API expects.
 *                 type: "text" (default), "email", "tel", "number", "textarea", "select".
 * submit       -- async function that takes the values and calls the API.
 * successMessage -- shown after the API accepts the form.
 */
export default function ApiForm({ fields, submit, submitLabel = "Submit", successMessage }) {
  const [form, setForm] = useState(() => buildInitial(fields));
  const [status, setStatus] = useState("idle"); // idle | sending | success | error
  const [fieldErrors, setFieldErrors] = useState({});
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("sending");
    setFieldErrors({});
    setMessage("");

    // Number inputs give us text; the API expects real numbers.
    const payload = { ...form };
    fields.forEach((f) => {
      if (f.type === "number" && payload[f.name] !== "") {
        payload[f.name] = Number(payload[f.name]);
      }
    });

    try {
      await submit(payload);
      setForm(buildInitial(fields));
      setStatus("success");
    } catch (err) {
      setFieldErrors(getFieldErrors(err));
      setMessage(errorMessage(err));
      setStatus("error");
    }
  };

  return (
    <>
      {status === "success" && (
        <div role="status" className="mb-6 rounded border border-green-300 bg-green-50 p-4 text-green-800">
          {successMessage}
        </div>
      )}
      {status === "error" && (
        <div role="alert" className="mb-6 rounded border border-red-300 bg-red-50 p-4 text-red-800">
          {message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5 bg-white p-6 rounded-lg shadow-sm border">
        {fields.map((f) => (
          <div key={f.name}>
            <label htmlFor={f.name} className="block text-sm font-medium text-gray-700 mb-1">
              {f.label}
              {f.required ? " *" : ""}
            </label>

            {f.type === "textarea" ? (
              <textarea
                id={f.name}
                name={f.name}
                rows={f.rows || 4}
                value={form[f.name]}
                onChange={handleChange}
                required={f.required}
                className={inputClass}
              />
            ) : f.type === "select" ? (
              <select
                id={f.name}
                name={f.name}
                value={form[f.name]}
                onChange={handleChange}
                required={f.required}
                className={inputClass}
              >
                {f.options.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            ) : (
              <input
                id={f.name}
                name={f.name}
                type={f.type || "text"}
                value={form[f.name]}
                onChange={handleChange}
                required={f.required}
                maxLength={f.maxLength}
                min={f.min}
                step={f.step}
                className={inputClass}
              />
            )}

            {fieldErrors[f.name] && <p className="mt-1 text-sm text-red-600">{fieldErrors[f.name]}</p>}
          </div>
        ))}

        <button
          type="submit"
          disabled={status === "sending"}
          className="rounded bg-yellow-500 px-5 py-2 font-semibold text-gray-900 hover:bg-yellow-400 disabled:opacity-60"
        >
          {status === "sending" ? "Sending..." : submitLabel}
        </button>
      </form>
    </>
  );
}
