"use client";
import React from "react";
import { usePathname } from "next/navigation";

// The public website's header and footer are hidden inside /admin,
// which has its own layout.
export default function ChromeGate({ top, bottom, children }) {
  const pathname = usePathname();
  const inAdmin = pathname === "/admin" || pathname.startsWith("/admin/");
  return (
    <>
      {!inAdmin && top}
      {children}
      {!inAdmin && bottom}
    </>
  );
}
