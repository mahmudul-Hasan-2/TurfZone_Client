"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Eye,
  EyeOff,
  User,
  Mail,
  Lock,
  UserCheck,
  ArrowRight,
  Trophy,
  Loader2,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";

function RegisterFormContent() {
  const { register } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();

  const redirectTo = searchParams.get("redirect");

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "player",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const payload = {
        ...form,
        name: form.name.trim(),
        email: form.email.trim(),
      };

      const createdUser = await register(payload);
      const resolvedRole = createdUser?.role || form.role;

      if (redirectTo && redirectTo.startsWith("/")) {
        router.replace(redirectTo);
      } else {
        router.replace(
          resolvedRole === "owner" ? "/dashboard/owner" : "/dashboard/player",
        );
      }
    } catch (err) {
      setError(err.message || "Registration failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex-1 w-full flex items-center justify-center px-4 py-14">
      <div className="w-full max-w-md rounded-2xl border border-slate-800/90 bg-slate-900/60 p-7 sm:p-8 shadow-2xl shadow-black/50 backdrop-blur-md">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300 mb-5">
          <Trophy size={13} />
          <span>Join TurfZone</span>
        </div>

        {/* Heading */}
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-50">
          Create your account
        </h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Register as a player to book slots or as a turf owner to list turfs.
        </p>

        {/* Error Alert */}
        {error && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
          >
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="register-name"
              className="block text-sm font-medium text-slate-300 mb-1.5"
            >
              Full name
            </label>
            <div className="relative">
              <User
                size={17}
                className="pointer-events-none absolute inset-y-0 left-3.5 my-auto text-slate-500"
              />
              <input
                id="register-name"
                type="text"
                required
                autoComplete="name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-slate-800 bg-slate-950/80 pl-10 pr-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition"
                placeholder="Mahmudul Hasan"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="block text-sm font-medium text-slate-300 mb-1.5"
            >
              Email address
            </label>
            <div className="relative">
              <Mail
                size={17}
                className="pointer-events-none absolute inset-y-0 left-3.5 my-auto text-slate-500"
              />
              <input
                id="register-email"
                type="email"
                required
                autoComplete="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-xl border border-slate-800 bg-slate-950/80 pl-10 pr-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition"
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="register-password"
              className="block text-sm font-medium text-slate-300 mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <Lock
                size={17}
                className="pointer-events-none absolute inset-y-0 left-3.5 my-auto text-slate-500"
              />
              <input
                id="register-password"
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                autoComplete="new-password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full rounded-xl border border-slate-800 bg-slate-950/80 pl-10 pr-11 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition"
                placeholder="At least 6 characters"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400 hover:text-emerald-400 transition"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="register-role"
              className="block text-sm font-medium text-slate-300 mb-1.5"
            >
              Account role
            </label>
            <div className="relative">
              <UserCheck
                size={17}
                className="pointer-events-none absolute inset-y-0 left-3.5 my-auto text-slate-500"
              />
              <select
                id="register-role"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="w-full rounded-xl border border-slate-800 bg-slate-950/80 pl-10 pr-3.5 py-2.5 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition"
              >
                <option value="player" className="bg-slate-900 text-slate-100">
                  Player — Book turf slots
                </option>
                <option value="owner" className="bg-slate-900 text-slate-100">
                  Turf Owner — List turfs &amp; approve bookings
                </option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 px-4 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 active:scale-[0.99] transition disabled:opacity-50"
          >
            {submitting && <Loader2 size={16} className="animate-spin" />}
            <span>{submitting ? "Creating account..." : "Create account"}</span>
            {!submitting && <ArrowRight size={16} />}
          </button>
        </form>

        {/* Footer Link */}
        <p className="mt-6 pt-5 border-t border-slate-800/80 text-center text-sm text-slate-400">
          Already have an account?{" "}
          <Link
            href={
              redirectTo
                ? `/login?redirect=${encodeURIComponent(redirectTo)}`
                : "/login"
            }
            className="font-semibold text-emerald-400 hover:text-emerald-300 hover:underline transition"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 flex items-center justify-center p-8 text-sm text-slate-400">
          Loading registration form...
        </div>
      }
    >
      <RegisterFormContent />
    </Suspense>
  );
}
