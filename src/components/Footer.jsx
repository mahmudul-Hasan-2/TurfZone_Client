import Link from "next/link";
import { Trophy, ShieldCheck, Clock, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-800/80 bg-[#030712] text-slate-300">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-slate-800/70">
          {/* Brand & Summary */}
          <div className="md:col-span-2 space-y-3">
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

            <p className="text-sm text-slate-400 max-w-md leading-relaxed">
              Fast turf and court slot booking for Football, Cricket, and
              Badminton. Pick your date and time slot with conflict-free booking
              and instant confirmation.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck size={14} className="text-emerald-400" />
                <span>No Double Booking</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock size={14} className="text-emerald-400" />
                <span>Instant Slot Confirmation</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin size={14} className="text-emerald-400" />
                <span>Local Courts & Arenas</span>
              </span>
            </div>
          </div>

          {/* Platform Links */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3.5">
              Platform
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/"
                  className="text-slate-300 hover:text-emerald-400 transition"
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  href="/turfs"
                  className="text-slate-300 hover:text-emerald-400 transition"
                >
                  Explore Turfs
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/player"
                  className="text-slate-300 hover:text-emerald-400 transition"
                >
                  Player Dashboard
                </Link>
              </li>
            </ul>
          </div>

          {/* Account & Access */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3.5">
              Account
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  href="/login"
                  className="text-slate-300 hover:text-emerald-400 transition"
                >
                  Sign In
                </Link>
              </li>
              <li>
                <Link
                  href="/register"
                  className="text-slate-300 hover:text-emerald-400 transition"
                >
                  Create Account
                </Link>
              </li>
              <li>
                <Link
                  href="/dashboard/owner"
                  className="text-slate-300 hover:text-emerald-400 transition"
                >
                  Owner Portal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} TurfZone. All rights reserved.</p>
          <p>Football • Cricket • Badminton Slot Booking</p>
        </div>
      </div>
    </footer>
  );
}
