"use client";

import Link from "next/link";
import { useState } from "react";

const navItems = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/transform", label: "Transformation" },
  { href: "/history", label: "Historique" },
  { href: "/login", label: "Connexion" },
];

export function PlatformShell({
  title,
  subtitle,
  children,
}: Readonly<{
  title: string;
  subtitle: string;
  children: React.ReactNode;
}>) {
  const [token, setToken] = useState(() => {
    if (typeof window === "undefined") {
      return "";
    }

    return window.localStorage.getItem("swift_platform_token") ?? "";
  });

  function signOut() {
    window.localStorage.removeItem("swift_platform_token");
    setToken("");
  }

  return (
    <main className="min-h-screen text-slate-100">
      <section className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <header className="glass flex flex-col gap-4 rounded-[28px] px-6 py-5 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.32em] text-sky-300/80">Swift Migration Platform</p>
            <h1 className="mt-2 text-2xl font-semibold text-white md:text-3xl">{title}</h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-300">{subtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="glass-strong rounded-2xl px-4 py-3 text-sm text-slate-200">
              <div className="text-xs uppercase tracking-[0.22em] text-slate-400">Session</div>
              <div className="mt-1 font-medium text-white">{token ? "JWT chargé" : "Déconnecté"}</div>
            </div>
            {token ? (
              <button
                className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                type="button"
                onClick={signOut}
              >
                Se déconnecter
              </button>
            ) : null}
          </div>
        </header>

        <nav className="glass flex flex-wrap gap-2 rounded-[24px] p-2">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-2xl px-4 py-2 text-sm text-slate-200 transition hover:bg-white/10"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {children}
      </section>
    </main>
  );
}
