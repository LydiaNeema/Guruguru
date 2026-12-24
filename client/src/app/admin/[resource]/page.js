// src/app/admin/[resource]/page.js
import { notFound } from "next/navigation";
import ResourceManager from "@/src/components/admin/ResourceManager";
import { RESOURCES } from "@/src/config/adminResources";

export function generateStaticParams() {
  return Object.keys(RESOURCES).map((resource) => ({ resource }));
}

// Any other address under /admin shows the "not found" page
export const dynamicParams = false;

export default async function AdminResourcePage({ params }) {
  const { resource } = await params;
  if (!RESOURCES[resource]) notFound();
  return <ResourceManager key={resource} resourceKey={resource} />;
}
