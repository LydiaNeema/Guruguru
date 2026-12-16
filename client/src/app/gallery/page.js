import React from "react";
import GallerySection from "@/src/components/GallerySection";

export const metadata = {
  title: "Gallery | Guruguru Christian School",
};

export default function Gallery() {
  return (
    <main className="min-h-screen bg-gray-50 py-16">
      <div className="max-w-6xl mx-auto px-6">
        <h1 className="text-3xl font-bold text-center mb-2">Gallery</h1>
        <p className="text-center text-gray-600 max-w-2xl mx-auto mb-10">
          Moments from life at Guruguru Christian School.
        </p>
        <GallerySection />
      </div>
    </main>
  );
}
