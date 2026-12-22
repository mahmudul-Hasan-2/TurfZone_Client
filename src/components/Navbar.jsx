"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { LogOut, LayoutDashboard, Trophy } from "lucide-react";

export default function Navbar() {
  const { user, logout } = useAuth();

  const dashboardHref =
    user?.role === "admin"
      ? "/dashboard/admin"
      : user?.role === "owner"
        ? "/dashboard/owner"
        : "/dashboard/player";

  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#030712]/80 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-lg font-bold tracking-tight text-slate-100 hover:text-emerald-400 transition"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
            <Trophy size={16} />
          </span>
          <span>
            Turf<span className="text-emerald-400">Zone</span>
          </span>
        </Link>

        {/* Navigation Links */}
        <nav className="flex items-center gap-2 sm:gap-4 text-sm font-medium">
          <Link
            href="/turfs"
            className="px-3 py-1.5 rounded-lg text-slate-300 hover:text-emerald-400 hover:bg-slate-800/60 transition"
          >
            Turfs
          </Link>

          {user ? (
            <>
              <Link
                href={dashboardHref}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-slate-300 hover:text-emerald-400 hover:bg-slate-800/60 transition"
              >
                <LayoutDashboard size={15} />
                <span className="hidden sm:inline">Dashboard</span>
              </Link>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700/80 bg-slate-900/70 text-slate-200 hover:bg-red-500/10 hover:text-red-400 hover:border-red-500/30 transition"
              >
                <LogOut size={15} />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="px-3 py-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800/60 transition"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="px-4 py-1.5 rounded-lg bg-emerald-500 text-slate-950 font-semibold shadow-sm shadow-emerald-500/20 hover:bg-emerald-400 transition"
              >
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
