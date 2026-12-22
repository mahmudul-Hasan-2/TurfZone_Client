import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck2,
  ShieldCheck,
  Zap,
  Trophy,
} from "lucide-react";

const features = [
  {
    icon: Zap,
    title: "Instant Slot Check",
    description:
      "Browse Football, Cricket, and Badminton turfs with real-time slot availability.",
  },
  {
    icon: ShieldCheck,
    title: "No Double Booking",
    description:
      "Server-enforced unique slot protection ensures your booked time is strictly yours.",
  },
  {
    icon: CalendarCheck2,
    title: "Verified Checkout",
    description:
      "Book online with secure payment verification and track status from your dashboard.",
  },
];

export default function Home() {
  return (
    <div className="flex-1 flex flex-col w-full">
      {/* Hero Section */}
      <section className="relative flex-1 flex items-center justify-center px-4 py-20 sm:py-28">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-300 mb-6">
            <Trophy size={14} />
            <span>Football • Cricket • Badminton</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-bold tracking-tight text-slate-50 leading-[1.1]">
            Book your next{" "}
            <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">
              turf match
            </span>{" "}
            in seconds
          </h1>

          <p className="mt-5 max-w-2xl mx-auto text-base sm:text-lg text-slate-400 leading-relaxed">
            Discover nearby courts, lock your preferred date and time slot with
            zero double-booking clashes, and manage everything from one crisp
            dashboard.
          </p>

          <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <Link
              href="/turfs"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 transition"
            >
              <span>Explore Turfs</span>
              <ArrowRight size={16} />
            </Link>

            <Link
              href="/register"
              className="w-full sm:w-auto inline-flex items-center justify-center rounded-xl border border-slate-700/80 bg-slate-900/70 px-6 py-3 text-sm font-semibold text-slate-200 hover:bg-slate-800 hover:border-slate-600 transition"
            >
              Create Account
            </Link>
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="border-t border-slate-800/80 bg-slate-950/50 px-4 py-16">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-5">
          {features.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="rounded-2xl border border-slate-800/90 bg-slate-900/50 p-6 backdrop-blur-sm hover:border-emerald-500/40 transition"
            >
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mb-4">
                <Icon size={20} />
              </div>
              <h2 className="text-base font-semibold text-slate-100 mb-1.5">
                {title}
              </h2>
              <p className="text-sm text-slate-400 leading-relaxed">
                {description}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
