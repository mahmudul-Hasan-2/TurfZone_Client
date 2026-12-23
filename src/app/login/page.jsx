"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Eye, EyeOff, Mail, Lock, ArrowRight, Trophy } from "lucide-react";
import { GoogleLogin } from "@react-oauth/google";
import { useAuth } from "@/context/AuthContext";

function LoginForm() {
  const { login, loginWithGoogle } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const redirectUser = (loggedInUser) => {
    if (redirectTo && redirectTo.startsWith("/")) {
      router.replace(redirectTo);
    } else if (loggedInUser?.role === "admin") {
      router.replace("/dashboard/admin");
    } else if (loggedInUser?.role === "owner") {
      router.replace("/dashboard/owner");
    } else {
      router.replace("/dashboard/player");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const loggedInUser = await login(email.trim(), password);
      redirectUser(loggedInUser);
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    setError("");
    setSubmitting(true);

    try {
      if (!credentialResponse?.credential) {
        throw new Error("Google credential missing");
      }
      const loggedInUser = await loginWithGoogle(credentialResponse.credential);
      redirectUser(loggedInUser);
    } catch (err) {
      setError(err.message || "Google sign-in failed");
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
          <span>TurfZone Portal</span>
        </div>

        {/* Heading */}
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-50">
          Welcome back
        </h1>
        <p className="mt-1.5 text-sm text-slate-400">
          Sign in as a player, turf owner, or admin.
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
              htmlFor="login-email"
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
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950/80 pl-10 pr-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition"
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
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
                id="login-password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950/80 pl-10 pr-11 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition"
                placeholder="••••••••"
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

          <button
            type="submit"
            disabled={submitting}
            className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 px-4 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 active:scale-[0.99] transition disabled:opacity-50"
          >
            <span>{submitting ? "Signing in..." : "Sign in"}</span>
            {!submitting && <ArrowRight size={16} />}
          </button>
        </form>

        {/* Divider & Google Login */}
        <div className="mt-5 flex flex-col items-center gap-3">
          <div className="flex w-full items-center gap-3 text-xs text-slate-500">
            <span className="h-px flex-1 bg-slate-800" />
            <span>OR</span>
            <span className="h-px flex-1 bg-slate-800" />
          </div>

          <div className="w-full flex justify-center">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() => setError("Google sign-in was cancelled or failed")}
              theme="filled_black"
              shape="pill"
              size="large"
              width="320"
            />
          </div>
        </div>

        {/* Footer Link */}
        <p className="mt-6 pt-5 border-t border-slate-800/80 text-center text-sm text-slate-400">
          New here?{" "}
          <Link
            href={
              redirectTo
                ? `/register?redirect=${encodeURIComponent(redirectTo)}`
                : "/register"
            }
            className="font-semibold text-emerald-400 hover:text-emerald-300 hover:underline transition"
          >
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 flex items-center justify-center p-8 text-sm text-slate-400">
          Loading...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
