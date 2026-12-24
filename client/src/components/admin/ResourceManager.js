"use client";
import React, { useCallback, useEffect, useState } from "react";
import AdminForm from "@/src/components/admin/AdminForm";
import { RESOURCES } from "@/src/config/adminResources";
import { createItem, deleteItem, listItems, updateItem } from "@/src/utils/adminApi";
import { errorMessage } from "@/src/utils/api";
import { formatValue } from "@/src/utils/format";

const focusRing = "focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2";
const btnPrimary = `rounded-full bg-gold-400 px-5 py-2 text-sm font-bold text-brand-900 shadow-sm transition hover:bg-gold-500 ${focusRing}`;
const btnSmall = `rounded-full border px-4 py-1.5 text-sm font-semibold transition ${focusRing}`;

const capitalise = (text) => text.charAt(0).toUpperCase() + text.slice(1);

function cellText(item, column) {
  return column.render ? column.render(item) : formatValue(item[column.key], column.format);
}

/**
 * One screen that lists, adds, edits and deletes a kind of content.
 * What it manages is described in src/config/adminResources.js.
 */
export default function ResourceManager({ resourceKey }) {
  const resource = RESOURCES[resourceKey];
  const [items, setItems] = useState(null); // null = still loading
  const [loadError, setLoadError] = useState("");
  const [mode, setMode] = useState({ type: "list" }); // list | create | edit
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoadError("");
    try {
      setItems(await listItems(resource.path));
    } catch (err) {
      setLoadError(errorMessage(err));
      setItems((current) => current ?? []);
    }
  }, [resource.path]);

  useEffect(() => {
    load();
  }, [load]);

  const titleOf = (item) => cellText(item, resource.columns[0]) || `${resource.noun} ${item.id}`;

  const handleSave = async (payload) => {
    const editing = mode.type === "edit";
    if (editing) await updateItem(resource.path, mode.item.id, payload);
    else await createItem(resource.path, payload);
    setMode({ type: "list" });
    setNotice(editing ? "Changes saved." : `${capitalise(resource.noun)} added.`);
    await load();
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Delete "${titleOf(item)}"? This cannot be undone.`)) return;
    setBusyId(item.id);
    setNotice("");
    try {
      await deleteItem(resource.path, item.id);
      setItems((list) => list.filter((i) => i.id !== item.id));
      setNotice(`${capitalise(resource.noun)} deleted.`);
    } catch (err) {
      setLoadError(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const canAdd = resource.editable && (!resource.maxItems || (items?.length ?? 0) < resource.maxItems);
  const detailColumns = resource.columns.slice(1);

  return (
    <div>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-brand-900">{resource.label}</h1>
          <p className="mt-1 text-sm text-gray-600">{resource.description}</p>
        </div>
        {canAdd && mode.type === "list" && (
          <button
            type="button"
            className={btnPrimary}
            onClick={() => {
              setNotice("");
              setMode({ type: "create" });
            }}
          >
            + Add {resource.noun}
          </button>
        )}
      </div>

      {notice && (
        <div role="status" className="mt-4 rounded-lg border border-green-300 bg-green-50 p-3 text-sm text-green-800">
          {notice}
        </div>
      )}
      {loadError && (
        <div role="alert" className="mt-4 flex flex-wrap items-center gap-3 rounded-lg border border-red-300 bg-red-50 p-3 text-sm text-red-800">
          <span>{loadError}</span>
          <button type="button" onClick={load} className="font-semibold underline">
            Try again
          </button>
        </div>
      )}

      {mode.type !== "list" && (
        <section className="mt-6 rounded-2xl bg-white p-6 shadow-sm ring-1 ring-brand-900/5" aria-label="Edit form">
          <h2 className="mb-4 text-lg font-semibold text-brand-900">
            {mode.type === "create" ? `Add ${resource.noun}` : `Edit ${resource.noun}`}
          </h2>
          <AdminForm
            key={mode.item?.id ?? "new"}
            fields={resource.fields}
            item={mode.item}
            onSubmit={handleSave}
            onCancel={() => setMode({ type: "list" })}
            submitLabel={mode.type === "create" ? `Add ${resource.noun}` : "Save changes"}
          />
        </section>
      )}

      {items === null ? (
        <p className="mt-8 text-gray-600">Loading…</p>
      ) : items.length === 0 ? (
        !loadError && (
          <p className="mt-8 rounded-2xl bg-white p-8 text-center text-gray-600 shadow-sm ring-1 ring-brand-900/5">
            Nothing here yet.
          </p>
        )
      ) : (
        <ul className="mt-6 space-y-4">
          {items.map((item) => (
            <li key={item.id}>
              <article className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-brand-900/5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <h2 className="text-lg font-semibold text-brand-900">{titleOf(item)}</h2>
                  <div className="flex gap-2">
                    {resource.editable && (
                      <button
                        type="button"
                        onClick={() => {
                          setNotice("");
                          setMode({ type: "edit", item });
                        }}
                        aria-label={`Edit ${titleOf(item)}`}
                        className={`${btnSmall} border-brand-700 text-brand-700 hover:bg-brand-50`}
                      >
                        Edit
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      disabled={busyId === item.id}
                      aria-label={`Delete ${titleOf(item)}`}
                      className={`${btnSmall} border-red-300 text-red-700 hover:bg-red-50 disabled:opacity-50`}
                    >
                      Delete
                    </button>
                  </div>
                </div>

                <dl className="mt-3 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
                  {detailColumns
                    .filter((c) => cellText(item, c))
                    .map((c) => (
                      <div key={c.key} className={c.long ? "sm:col-span-2" : ""}>
                        <dt className="font-semibold text-gray-500">{c.label}</dt>
                        <dd className={`break-words text-gray-800 ${c.long ? "whitespace-pre-wrap" : ""}`}>
                          {cellText(item, c)}
                        </dd>
                      </div>
                    ))}
                </dl>
              </article>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
