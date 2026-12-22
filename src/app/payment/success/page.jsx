"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  XCircle,
  Loader2,
  Calendar,
  Clock,
  MapPin,
  Receipt,
  ArrowRight,
  LayoutDashboard,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

function PaymentSuccessContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, loading: authLoading } = useAuth();

  const sessionId = searchParams.get("session_id");

  const [statusState, setStatusState] = useState("verifying"); // "verifying" | "verified" | "error"
  const [booking, setBooking] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      const currentPath = sessionId
        ? `/payment/success?session_id=${encodeURIComponent(sessionId)}`
        : "/payment/success";
      router.replace(`/login?redirect=${encodeURIComponent(currentPath)}`);
      return;
    }

    if (!sessionId) {
      setStatusState("error");
      setErrorMessage("Missing Stripe checkout session_id in the URL.");
      return;
    }

    let active = true;
    setStatusState("verifying");
    setErrorMessage("");

    apiFetch("/bookings/verify-payment", {
      method: "POST",
      body: JSON.stringify({ sessionId }),
    })
      .then((res) => {
        if (!active) return;
        setBooking(res.data || null);
        setStatusState("verified");
      })
      .catch((err) => {
        if (!active) return;
        setErrorMessage(
          err.message || "Could not verify payment with the server.",
        );
        setStatusState("error");
      });

    return () => {
      active = false;
    };
  }, [authLoading, user, sessionId, router]);

  return (
    <div className="flex-1 w-full flex items-center justify-center px-4 py-14">
      <div className="w-full max-w-lg rounded-2xl border border-slate-800/90 bg-slate-900/60 p-7 sm:p-8 shadow-2xl shadow-black/50 backdrop-blur-md">
        {/* Verifying State */}
        {statusState === "verifying" && (
          <div className="text-center py-6 space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-500/25 bg-emerald-500/10 text-emerald-400">
              <Loader2 size={28} className="animate-spin" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-50">
                Verifying Payment
              </h1>
              <p className="mt-1.5 text-sm text-slate-400">
                Confirming your Stripe checkout session and updating your
                slot...
              </p>
            </div>
          </div>
        )}

        {/* Verified State */}
        {statusState === "verified" && (
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1 text-xs font-semibold text-emerald-300 mb-5">
              <CheckCircle2 size={14} />
              <span>Payment Confirmed</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-50">
              Your turf slot is booked!
            </h1>
            <p className="mt-1.5 text-sm text-slate-400">
              Payment has been verified on the server and your booking status is
              now updated.
            </p>

            {booking && (
              <div className="mt-6 rounded-xl border border-slate-800/90 bg-slate-950/75 p-4 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-800/80">
                  <span className="font-semibold text-slate-100">
                    {booking.turfName || "Turf Booking"}
                  </span>
                  <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-semibold text-emerald-300">
                    {booking.status || "Paid"}
                  </span>
                </div>

                {booking.date && (
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="inline-flex items-center gap-1.5 text-slate-400">
                      <Calendar size={14} className="text-emerald-400" />
                      Date
                    </span>
                    <span className="font-medium">{booking.date}</span>
                  </div>
                )}

                {booking.timeSlot && (
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="inline-flex items-center gap-1.5 text-slate-400">
                      <Clock size={14} className="text-emerald-400" />
                      Time Slot
                    </span>
                    <span className="font-medium">{booking.timeSlot}</span>
                  </div>
                )}

                {typeof booking.totalPrice === "number" && (
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="inline-flex items-center gap-1.5 text-slate-400">
                      <Receipt size={14} className="text-emerald-400" />
                      Amount Paid
                    </span>
                    <span className="font-bold text-emerald-300">
                      ${booking.totalPrice}
                    </span>
                  </div>
                )}

                {booking._id && (
                  <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin size={12} className="text-slate-500" />
                      Booking Ref
                    </span>
                    <span className="font-mono text-slate-400">
                      {booking._id}
                    </span>
                  </div>
                )}
              </div>
            )}

            <div className="mt-7 flex flex-col sm:flex-row gap-3">
              <Link
                href="/dashboard/player"
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 px-4 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 transition"
              >
                <LayoutDashboard size={16} />
                <span>Go to Dashboard</span>
              </Link>
              <Link
                href="/turfs"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-950/70 py-2.5 px-4 text-sm font-medium text-slate-200 hover:bg-slate-800 transition"
              >
                <span>Browse Turfs</span>
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        )}

        {/* Error State */}
        {statusState === "error" && (
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-red-500/30 bg-red-500/10 px-3.5 py-1 text-xs font-semibold text-red-300 mb-5">
              <XCircle size={14} />
              <span>Verification Failed</span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-50">
              Could not confirm payment
            </h1>
            <p className="mt-2 text-sm text-red-300 rounded-xl border border-red-500/25 bg-red-500/10 p-3.5">
              {errorMessage}
            </p>

            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <Link
                href="/dashboard/player"
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 px-4 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition"
              >
                <span>Check My Bookings</span>
              </Link>
              <Link
                href="/turfs"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-800 bg-slate-950/70 py-2.5 px-4 text-sm font-medium text-slate-200 hover:bg-slate-800 transition"
              >
                <span>Back to Turfs</span>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 flex items-center justify-center p-8 text-sm text-slate-400">
          Loading payment confirmation...
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
