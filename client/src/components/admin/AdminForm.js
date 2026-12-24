"use client";
import React, { useState } from "react";
import { getFieldErrors, errorMessage } from "@/src/utils/api";

const inputClass =
  "w-full rounded-lg border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-500";

// The browser's date inputs want "2026-12-17" or "2026-12-17T11:09".
function toInputValue(field, value) {
  if (value === null || value === undefined) return "";
  if (field.type === "datetime-local") return String(value).slice(0, 16);
  if (field.type === "date") return String(value).slice(0, 10);
  return String(value);
}

function initialValues(fields, item) {
  return Object.fromEntries(
    fields.map((f) => {
      if (item) return [f.name, toInputValue(f, item[f.name])];
      const start = typeof f.defaultValue === "function" ? f.defaultValue() : f.defaultValue;
      return [f.name, start ?? ""];
    })
  );
}

/**
 * Add / edit form.
 * fields   -- same shape as in src/config/adminResources.js
 * item     -- the record being edited (omit to add a new one)
 * onSubmit -- async function that saves; if it throws, the error is shown here
 */
export default function AdminForm({ fields, item, onSubmit, onCancel, submitLabel = "Save" }) {
  const [values, setValues] = useState(() => initialValues(fields, item));
  const [saving, setSaving] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFieldErrors({});
    setMessage("");

    // Number boxes give text; the API wants real numbers.
    const payload = { ...values };
    fields.forEach((f) => {
      if (f.type === "number" && payload[f.name] !== "") payload[f.name] = Number(payload[f.name]);
    });

    try {
      await onSubmit(payload);
    } catch (err) {
      setFieldErrors(getFieldErrors(err));
      setMessage(errorMessage(err));
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {message && (
        <div role="alert" className="rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-800">
          {message}
        </div>
      )}

      {fields.map((f) => {
        const helpId = f.help ? `${f.name}-help` : undefined;
        const common = {
          id: f.name,
          name: f.name,
          value: values[f.name],
          onChange: handleChange,
          required: f.required,
          "aria-describedby": helpId,
          className: inputClass,
        };
        return (
          <div key={f.name}>
            <label htmlFor={f.name} className="mb-1 block text-sm font-medium text-gray-700">
              {f.label}
              {f.required ? " *" : ""}
            </label>
            {f.type === "textarea" ? (
              <textarea {...common} rows={f.rows || 3} />
            ) : (
              <input {...common} type={f.type || "text"} maxLength={f.maxLength} min={f.min} step={f.step} />
            )}
            {f.help && (
              <p id={helpId} className="mt-1 text-xs text-gray-500">
                {f.help}
              </p>
            )}
            {fieldErrors[f.name] && <p className="mt-1 text-sm text-red-600">{fieldErrors[f.name]}</p>}
          </div>
        );
      })}

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-gold-400 px-6 py-2.5 font-bold text-brand-900 shadow-sm transition hover:bg-gold-500 disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2"
        >
          {saving ? "Saving..." : submitLabel}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="rounded-full border border-gray-300 px-6 py-2.5 font-semibold text-gray-700 hover:bg-gray-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
