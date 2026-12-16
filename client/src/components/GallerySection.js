"use client";
import React, { useEffect, useState } from "react";
import { getGallery } from "@/src/utils/api";

/**
 * limit   -- show at most this many photos (omit to show all)
 * compact -- small thumbnails for the Home page instead of the large grid
 */
export default function GallerySection({ limit, compact = false }) {
  const [photos, setPhotos] = useState(null); // null = still loading
  const [failed, setFailed] = useState(false);

  useEffect(() => {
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
  }, []);

  if (photos === null) {
    return <p className="text-center text-gray-500">Loading photos...</p>;
  }
  if (photos.length === 0) {
    return (
      <p className="text-center text-gray-500">
        {failed ? "Photos are unavailable right now. Please try again later." : "Photos coming soon."}
      </p>
    );
  }

  const shown = limit ? photos.slice(0, limit) : photos;

  return (
    <div
      className={
        compact
          ? "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3"
          : "grid grid-cols-2 md:grid-cols-3 gap-6"
      }
    >
      {shown.map((photo) => (
        <figure key={photo.id} className="rounded overflow-hidden shadow-sm bg-white">
          {/* Photos come from the database and may be hosted anywhere, so a plain <img> is used. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={photo.url}
            alt={photo.caption || photo.name}
            loading="lazy"
            className={compact ? "w-full h-28 object-cover" : "w-full h-56 object-cover"}
          />
          {!compact && photo.caption && (
            <figcaption className="p-3 text-sm text-gray-600">{photo.caption}</figcaption>
          )}
        </figure>
      ))}
    </div>
  );
}
