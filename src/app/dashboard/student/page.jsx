"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Calendar,
  Clock,
  Receipt,
  PlusCircle,
  XCircle,
  RefreshCw,
  Loader2,
  ShieldAlert,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

function getStatusBadgeClass(status) {
  switch (status) {
    case "Approved":
    case "Completed":
      return "border-emerald-500/35 bg-emerald-500/15 text-emerald-300";
    case "Paid":
      return "border-sky-500/35 bg-sky-500/15 text-sky-300";
    case "Pending":
      return "border-amber-500/35 bg-amber-500/15 text-amber-300";
    case "Cancelled":
      return "border-rose-500/35 bg-rose-500/15 text-rose-300";
    default:
      return "border-slate-700 bg-slate-800/80 text-slate-300";
  }
}

export default function PlayerDashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiFetch("/bookings/my");
      setBookings(res.data || []);
    } catch (err) {
      setError(err.message || "Could not load your bookings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.replace(
        `/login?redirect=${encodeURIComponent("/dashboard/player")}`,
      );
      return;
    }

    loadBookings();
  }, [authLoading, user, router, loadBookings]);

  const handleCancelBooking = async (bookingId) => {
    setActionMessage("");
    setError("");
    setCancellingId(bookingId);

    try {
      const res = await apiFetch(`/bookings/${bookingId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: "Cancelled" }),
      });

      const updatedBooking = res.data;
      setBookings((prev) =>
        prev.map((item) =>
          item._id === bookingId
            ? updatedBooking || { ...item, status: "Cancelled" }
            : item,
        ),
      );
      setActionMessage("Booking cancelled successfully.");
    } catch (err) {
      setError(err.message || "Could not cancel booking.");
    } finally {
      setCancellingId(null);
    }
  };

  if (authLoading || (!user && loading)) {
    return (
      <div className="flex-1 w-full max-w-6xl mx-auto px-4 py-12">
        <div className="h-72 rounded-2xl border border-slate-800/80 bg-slate-900/40 animate-pulse" />
      </div>
    );
  }

  const totalBookings = bookings.length;
  const activeBookings = bookings.filter((b) =>
    ["Pending", "Paid", "Approved"].includes(b.status),
  ).length;
  const totalSpent = bookings
    .filter((b) => b.paymentStatus === "Paid")
    .reduce((sum, b) => sum + Number(b.totalPrice || 0), 0);

  return (
    <div className="flex-1 w-full max-w-6xl mx-auto px-4 py-10 sm:py-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-1.5">
            Player Workspace
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-50">
            My Bookings
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Track your turf reservations, payment status, and upcoming slots.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={loadBookings}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800 transition disabled:opacity-50"
          >
            <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
            <span>Refresh</span>
          </button>

          <Link
            href="/turfs"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 transition"
          >
            <PlusCircle size={16} />
            <span>Book a Turf</span>
          </Link>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-5 backdrop-blur-md">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Total Bookings
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-50">
            {totalBookings}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-5 backdrop-blur-md">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Active Slots
          </p>
          <p className="mt-2 text-2xl font-bold text-emerald-300">
            {activeBookings}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-5 backdrop-blur-md">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Paid Total
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-50">${totalSpent}</p>
        </div>
      </div>

      {/* Feedback Banners */}
      {actionMessage && (
        <div className="mb-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          {actionMessage}
        </div>
      )}

      {error && (
        <div className="mb-6 flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          <ShieldAlert size={18} className="text-red-400 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-24 rounded-2xl border border-slate-800/80 bg-slate-900/40 animate-pulse"
            />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && bookings.length === 0 && (
        <div className="rounded-2xl border border-slate-800/90 bg-slate-900/50 p-12 text-center">
          <p className="text-base font-semibold text-slate-200">
            You have no turf bookings yet.
          </p>
          <p className="mt-1 text-sm text-slate-400">
            Explore available turfs and reserve your preferred time slot.
          </p>
          <Link
            href="/turfs"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition"
          >
            <PlusCircle size={16} />
            <span>Explore Turfs</span>
          </Link>
        </div>
      )}

      {/* Bookings List */}
      {!loading && bookings.length > 0 && (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const canCancel = ["Pending", "Paid"].includes(booking.status);
            const isCancelling = cancellingId === booking._id;

            return (
              <div
                key={booking._id}
                className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-5 backdrop-blur-md flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 hover:border-slate-700/90 transition"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-lg font-semibold text-slate-100">
                      {booking.turfName || "Turf Slot"}
                    </h2>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getStatusBadgeClass(
                        booking.status,
                      )}`}
                    >
                      {booking.status}
                    </span>
                    <span className="rounded-full border border-slate-800 bg-slate-950/70 px-2.5 py-0.5 text-xs text-slate-400">
                      Payment: {booking.paymentStatus || "Unpaid"}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-slate-400">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar size={14} className="text-emerald-400" />
                      {booking.date}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock size={14} className="text-emerald-400" />
                      {booking.timeSlot}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
                      <Receipt size={14} className="text-emerald-400" />$
                      {booking.totalPrice}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 self-end lg:self-center">
                  {booking.turfId && (
                    <Link
                      href={`/turfs/${booking.turfId}`}
                      className="rounded-xl border border-slate-800 bg-slate-950/70 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-200 hover:bg-slate-800 transition"
                    >
                      View Turf
                    </Link>
                  )}

                  {canCancel && (
                    <button
                      type="button"
                      onClick={() => handleCancelBooking(booking._id)}
                      disabled={isCancelling}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs sm:text-sm font-medium text-rose-300 hover:bg-rose-500/20 transition disabled:opacity-50"
                    >
                      {isCancelling ? (
                        <Loader2 size={14} className="animate-spin" />
                      ) : (
                        <XCircle size={14} />
                      )}
                      <span>
                        {isCancelling ? "Cancelling..." : "Cancel Booking"}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
 