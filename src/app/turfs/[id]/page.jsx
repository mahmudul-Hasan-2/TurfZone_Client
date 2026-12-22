"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  CreditCard,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

function TurfDetailsContent() {
  const params = useParams();
  const id = Array.isArray(params?.id) ? params.id[0] : params?.id;
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user } = useAuth();

  const paymentCancelled = searchParams.get("payment") === "cancelled";

  const [turf, setTurf] = useState(null);
  const [date, setDate] = useState("");
  const [selectedSlot, setSelectedSlot] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [bookingError, setBookingError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    setError("");
    setSelectedSlot("");

    apiFetch(`/turfs/${id}`)
      .then((res) => {
        if (!active) return;
        const data = res?.data || null;
        setTurf(data);
        if (Array.isArray(data?.slots) && data.slots.length > 0) {
          setSelectedSlot(data.slots[0]);
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || "Failed to load turf details");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleBookNow = async () => {
    setBookingError("");

    if (!user) {
      router.push(`/login?redirect=${encodeURIComponent(`/turfs/${id}`)}`);
      return;
    }

    if (!date) {
      setBookingError("Please select a booking date.");
      return;
    }

    if (!selectedSlot) {
      setBookingError("Please select a time slot.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch("/bookings/create-checkout", {
        method: "POST",
        body: JSON.stringify({
          turfId: id,
          date,
          timeSlot: selectedSlot,
        }),
      });

      if (res?.checkoutUrl) {
        window.location.assign(res.checkoutUrl);
      } else {
        setBookingError("Could not get payment URL from server.");
      }
    } catch (err) {
      setBookingError(
        err?.message || "Booking failed. Please try another slot.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 w-full max-w-5xl mx-auto px-4 py-10">
        <div className="h-96 rounded-2xl border border-slate-800/80 bg-slate-900/40 animate-pulse" />
      </div>
    );
  }

  if (error || !turf) {
    return (
      <div className="flex-1 w-full max-w-5xl mx-auto px-4 py-12">
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-sm text-red-300 mb-5">
          {error || "Turf not found"}
        </div>
        <Link
          href="/turfs"
          className="inline-flex items-center gap-2 text-sm font-medium text-emerald-400 hover:text-emerald-300 transition"
        >
          <ArrowLeft size={16} />
          <span>Back to all turfs</span>
        </Link>
      </div>
    );
  }

  const today = new Date().toISOString().split("T")[0];

  return (
    <div className="flex-1 w-full max-w-5xl mx-auto px-4 py-10 sm:py-12">
      {/* Back Link */}
      <Link
        href="/turfs"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-emerald-400 transition"
      >
        <ArrowLeft size={16} />
        <span>Back to Turfs</span>
      </Link>

      {/* Cancelled Notice */}
      {paymentCancelled && (
        <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          <AlertCircle size={18} className="text-amber-400 shrink-0 mt-0.5" />
          <span>
            Payment was cancelled. You can choose a date and time slot and try
            again.
          </span>
        </div>
      )}

      {/* Main Details & Booking Card */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 rounded-2xl border border-slate-800/90 bg-slate-900/60 overflow-hidden shadow-2xl shadow-black/40 backdrop-blur-md">
        {/* Image Column */}
        <div className="lg:col-span-5 relative min-h-64 lg:min-h-full border-b lg:border-b-0 lg:border-r border-slate-800/80">
          <img
            src={
              turf.imageUrl ||
              "https://images.unsplash.com/photo-1575361204480-aadea25e6e68?auto=format&fit=crop&w=800&q=60"
            }
            alt={turf.name}
            className="w-full h-full object-cover"
          />
          <span className="absolute top-4 left-4 rounded-full border border-emerald-400/30 bg-slate-950/85 backdrop-blur-md px-3 py-1 text-xs font-semibold text-emerald-300">
            {turf.sportType}
          </span>
        </div>

        {/* Details & Slot Picker Column */}
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-50">
                  {turf.name}
                </h1>
                <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm text-slate-400">
                  <MapPin size={15} className="text-emerald-400 shrink-0" />
                  <span>{turf.location}</span>
                </p>
              </div>

              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3.5 py-2 text-right">
                <p className="text-xl font-bold text-emerald-300">
                  ${turf.pricePerHour}
                </p>
                <p className="text-[11px] uppercase tracking-wider text-slate-400">
                  per hour
                </p>
              </div>
            </div>

            {turf.description && (
              <p className="mt-4 text-sm text-slate-300 leading-relaxed border-t border-slate-800/80 pt-4">
                {turf.description}
              </p>
            )}

            {/* Date & Slot Controls */}
            <div className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="booking-date"
                  className="flex items-center gap-1.5 text-sm font-medium text-slate-300 mb-2"
                >
                  <Calendar size={15} className="text-emerald-400" />
                  <span>Select Date</span>
                </label>
                <input
                  id="booking-date"
                  type="date"
                  min={today}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-2.5 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition"
                />
              </div>

              <div>
                <span className="flex items-center gap-1.5 text-sm font-medium text-slate-300 mb-2.5">
                  <Clock size={15} className="text-emerald-400" />
                  <span>Select Time Slot</span>
                </span>

                {turf.slots && turf.slots.length > 0 ? (
                  <div className="flex flex-wrap gap-2.5">
                    {turf.slots.map((slot) => {
                      const isSelected = selectedSlot === slot;
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setSelectedSlot(slot)}
                          className={`rounded-xl px-3.5 py-2 text-xs sm:text-sm font-medium border transition ${
                            isSelected
                              ? "bg-emerald-500 text-slate-950 border-emerald-400 font-semibold shadow-sm shadow-emerald-500/25"
                              : "bg-slate-950/70 text-slate-300 border-slate-800 hover:border-slate-700 hover:bg-slate-800/60"
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">
                    No time slots configured for this turf.
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Booking Error & Checkout Button */}
          <div className="mt-8 pt-5 border-t border-slate-800/80">
            {bookingError && (
              <div
                role="alert"
                className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300"
              >
                {bookingError}
              </div>
            )}

            <button
              type="button"
              onClick={handleBookNow}
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 px-5 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 active:scale-[0.99] transition disabled:opacity-50"
            >
              <CreditCard size={17} />
              <span>
                {submitting
                  ? "Redirecting to Stripe..."
                  : user
                    ? `Book & Pay $${turf.pricePerHour}`
                    : "Login to Book This Slot"}
              </span>
            </button>

            <div className="mt-3 flex items-center justify-center gap-1.5 text-xs text-slate-500">
              <ShieldCheck size={14} className="text-emerald-400" />
              <span>
                Protected against double-booking &amp; verified at checkout
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TurfDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex-1 w-full max-w-5xl mx-auto px-4 py-10">
          <div className="h-96 rounded-2xl border border-slate-800/80 bg-slate-900/40 animate-pulse" />
        </div>
      }
    >
      <TurfDetailsContent />
    </Suspense>
  );
}
