"use client";
import React, { useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AuthProvider, useAuth } from "@/src/context/AuthContext";
import { GROUPS, RESOURCES } from "@/src/config/adminResources";

const focusRing = "focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2";

function NavLinks({ pathname }) {
  const link = (href, label) => {
    const active = pathname === href;
    return (
      <Link
        href={href}
        aria-current={active ? "page" : undefined}
        className={`block rounded-lg px-3 py-2 text-sm font-semibold ${focusRing} ${
          active ? "bg-brand-900 text-white" : "text-gray-700 hover:bg-brand-50"
        }`}
      >
        {label}
      </Link>
    );
  };

  return (
    <nav aria-label="Admin" className="space-y-5">
      <div>{link("/admin", "Dashboard")}</div>
      {GROUPS.map((group) => (
        <div key={group.title}>
          <p className="px-3 text-xs font-bold uppercase tracking-widest text-gray-500">{group.title}</p>
          <ul className="mt-2 space-y-1">
            {group.keys.map((key) => (
              <li key={key}>{link(`/admin/${key}`, RESOURCES[key].label)}</li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function Frame({ children }) {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      <header className="bg-brand-900 text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <p className="font-heading text-lg font-semibold">Guruguru Admin</p>
          <div className="flex flex-wrap items-center gap-4 text-sm">
            <Link href="/" target="_blank" className={`rounded font-semibold text-gold-300 hover:underline ${focusRing}`}>
              View website ↗
            </Link>
            <span className="hidden text-white/80 sm:inline">{user?.email}</span>
            <button
              type="button"
              onClick={logout}
              className={`rounded-full bg-white/10 px-4 py-1.5 font-semibold ring-1 ring-white/30 hover:bg-white/20 ${focusRing}`}
            >
              Log out
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl gap-8 px-4 py-8 sm:px-6 md:flex">
        <aside className="mb-6 md:mb-0 md:w-60 md:flex-none">
          <details className="rounded-xl bg-white p-3 shadow-sm ring-1 ring-brand-900/5 md:hidden">
            <summary className="cursor-pointer text-sm font-bold text-brand-900">Menu</summary>
            <div className="mt-3">
              <NavLinks pathname={pathname} />
            </div>
          </details>
          <div className="hidden md:block">
            <NavLinks pathname={pathname} />
          </div>
        </aside>
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}

// Decides what to show: the login page, the admin area, or a redirect
function Guard({ children }) {
  const { status } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const onLoginPage = pathname === "/admin/login";

  useEffect(() => {
    if (status === "out" && !onLoginPage) router.replace("/admin/login");
    if (status === "in" && onLoginPage) router.replace("/admin");
  }, [status, onLoginPage, router]);

  if (status === "loading") {
    return <p className="p-10 text-center text-gray-600">Checking your session…</p>;
  }
  if (onLoginPage) return status === "out" ? children : null;
  if (status !== "in") return null;
  return <Frame>{children}</Frame>;
}

export default function AdminShell({ children }) {
  return (
    <AuthProvider>
      <Guard>{children}</Guard>
    </AuthProvider>
  );
}
