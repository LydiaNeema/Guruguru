// src/app/admin/layout.js
import React from "react";
import AdminShell from "@/src/components/admin/AdminShell";

// Keep the admin area out of search engines
export const metadata = {
  title: "Admin | Guruguru Christian School",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }) {
  return <AdminShell>{children}</AdminShell>;
}
