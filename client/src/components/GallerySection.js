"use client";
import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { getGallery } from "@/src/utils/api";

/**
 * limit         -- show at most this many photos (omit to show all)
 * compact       -- small square thumbnails (used on the Home page)
 * initialPhotos -- photos already fetched on the server. When given (even an
 *                  empty list) the browser does not fetch again.
 *
 * Clicking a photo opens it in a viewer (a native <dialog>): arrow keys or the
 * buttons move between photos, Escape or clicking outside closes it.
 */
export default function GallerySection({ limit, compact = false, initialPhotos }) {
  const [photos, setPhotos] = useState(initialPhotos ?? null); // null = still loading
  const [failed, setFailed] = useState(false);
  const [active, setActive] = useState(null); // index of the photo open in the viewer
  const dialogRef = useRef(null);

  useEffect(() => {
    if (initialPhotos) return;
    let cancelled = false;
    getGallery()
      .then((data) => {
        if (!cancelled) setPhotos(Array.isArray(data) ? data : []);
      })
      .catch((err) => {
        console.warn("Could not load gallery:", err.message);
        if (!cancelled) {
          setPhotos([]);
          setFailed(true);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [initialPhotos]);

  if (photos === null) {
    return <p className="text-center text-gray-500">Loading photos...</p>;
  }

  if (photos.length === 0) {
    if (compact) {
      return (
        <p className="text-center text-gray-500">
          {failed ? "Photos are unavailable right now. Please try again later." : "Photos coming soon."}
        </p>
      );
    }
    return (
      <div className="mx-auto max-w-xl rounded-2xl bg-brand-50 p-10 text-center">
        <div className="text-5xl" aria-hidden="true">📷</div>
        <h2 className="mt-4 text-2xl font-semibold text-brand-900">
          {failed ? "Photos are unavailable right now" : "Our gallery is coming soon"}
        </h2>
        <p className="mt-2 text-gray-600">
          {failed
            ? "Please try again in a little while."
            : "We are putting together photos from school life. In the meantime, you are always welcome to visit us or get in touch."}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/contact"
            className="inline-flex items-center justify-center rounded-full bg-gold-400 px-6 py-3 font-bold text-brand-900 shadow-md transition hover:bg-gold-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2"
          >
            Contact us
          </Link>
          <Link
            href="/about"
            className="inline-flex items-center justify-center rounded-full border border-brand-700 px-6 py-3 font-semibold text-brand-700 transition hover:bg-brand-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2"
          >
            About the school
          </Link>
        </div>
      </div>
    );
  }

  const shown = limit ? photos.slice(0, limit) : photos;
  const current = active === null ? null : shown[active];
  const textFor = (photo) => photo.caption || photo.name;

  const openAt = (index) => {
    setActive(index);
    dialogRef.current?.showModal();
  };
  const closeViewer = () => dialogRef.current?.close();
  const step = (delta) => setActive((i) => (i + delta + shown.length) % shown.length);

  const handleKeyDown = (e) => {
    if (shown.length < 2) return;
    if (e.key === "ArrowRight") step(1);
    if (e.key === "ArrowLeft") step(-1);
  };
  // A click on the dark area around the photo (the dialog itself) closes the viewer
  const handleDialogClick = (e) => {
    if (e.target === dialogRef.current) closeViewer();
  };

  const navButton =
    "rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white ring-1 ring-white/30 transition hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400";

  return (
    <>
      <ul
        className={
          compact
            ? "grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6"
            : "grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6"
        }
      >
        {shown.map((photo, index) => (
          <li key={photo.id}>
            <button
              type="button"
              onClick={() => openAt(index)}
              aria-label={`View larger: ${textFor(photo)}`}
              className="group relative block w-full overflow-hidden rounded-xl bg-gray-100 shadow-sm focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2"
            >
              {/* Photos come from the database and may be hosted anywhere, so a plain <img> is used. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photo.url}
                alt={textFor(photo)}
                loading="lazy"
                className={`w-full object-cover transition duration-300 group-hover:scale-105 ${
                  compact ? "aspect-square" : "aspect-[4/3]"
                }`}
              />
              {!compact && photo.caption && (
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 text-left text-sm font-semibold text-white">
                  {photo.caption}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label="Photo viewer"
        onClose={() => setActive(null)}
        onKeyDown={handleKeyDown}
        onClick={handleDialogClick}
        className="m-auto w-[min(92vw,56rem)] max-w-none rounded-2xl bg-brand-900 p-0 text-white backdrop:bg-black/80"
      >
        {current && (
          <div>
            <div className="flex justify-end p-3">
              <button type="button" onClick={closeViewer} className={navButton} aria-label="Close photo viewer">
                Close ✕
              </button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={current.url} alt={textFor(current)} className="max-h-[65vh] w-full bg-black object-contain" />
            <div className="flex flex-wrap items-center justify-between gap-3 p-4">
              <p className="text-sm">
                {textFor(current)}
                <span className="ml-2 text-white/70" aria-hidden="true">
                  {active + 1} / {shown.length}
                </span>
              </p>
              {shown.length > 1 && (
                <div className="flex gap-2">
                  <button type="button" onClick={() => step(-1)} className={navButton} aria-label="Previous photo">
                    ← Prev
                  </button>
                  <button type="button" onClick={() => step(1)} className={navButton} aria-label="Next photo">
                    Next →
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
