"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Calendar,
  Clock,
  Receipt,
  CheckCircle2,
  XCircle,
  Flag,
  RefreshCw,
  Loader2,
  ShieldAlert,
  User,
  MapPin,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";
import CreateTurfForm from "@/components/Turfs/CreateTurfForm";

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

export default function OwnerDashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [bookings, setBookings] = useState([]);
  const [createdTurfs, setCreatedTurfs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [updatingKey, setUpdatingKey] = useState("");

  const hasOwnerAccess = user && ["owner", "admin"].includes(user.role);

  const loadOwnerBookings = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await apiFetch("/bookings/owner");
      setBookings(res.data || []);
    } catch (err) {
      setError(err.message || "Could not load owner bookings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.replace(
        `/login?redirect=${encodeURIComponent("/dashboard/owner")}`,
      );
      return;
    }

    if (!["owner", "admin"].includes(user.role)) {
      setLoading(false);
      return;
    }

    loadOwnerBookings();
  }, [authLoading, user, router, loadOwnerBookings]);

  const handleTurfCreated = (newTurf) => {
    if (newTurf) {
      setCreatedTurfs((prev) => [newTurf, ...prev]);
    }
    setActionMessage("Turf published and ready for slot bookings.");
  };

  const handleStatusUpdate = async (bookingId, nextStatus) => {
    setActionMessage("");
    setError("");
    const key = `${bookingId}:${nextStatus}`;
    setUpdatingKey(key);

    try {
      const res = await apiFetch(`/bookings/${bookingId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });

      const updated = res.data;
      setBookings((prev) =>
        prev.map((item) =>
          item._id === bookingId
            ? updated || { ...item, status: nextStatus }
            : item,
        ),
      );
      setActionMessage(`Booking marked as ${nextStatus}.`);
    } catch (err) {
      setError(err.message || `Could not update status to ${nextStatus}.`);
    } finally {
      setUpdatingKey("");
    }
  };

  if (authLoading || (!user && loading)) {
    return (
      <div className="flex-1 w-full max-w-6xl mx-auto px-4 py-12">
        <div className="h-72 rounded-2xl border border-slate-800/80 bg-slate-900/40 animate-pulse" />
      </div>
    );
  }

  if (user && !hasOwnerAccess) {
    return (
      <div className="flex-1 w-full max-w-3xl mx-auto px-4 py-14">
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-7 text-amber-100">
          <div className="flex items-center gap-2.5 text-amber-300 font-semibold text-lg">
            <ShieldAlert size={20} />
            <span>Owner Access Required</span>
          </div>
          <p className="mt-2 text-sm text-amber-200/90">
            This dashboard is available only for turf owners and admins. Your
            current role is{" "}
            <span className="font-mono font-semibold">{user.role}</span>.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/dashboard/player"
              className="rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition"
            >
              Go to Player Dashboard
            </Link>
            <Link
              href="/turfs"
              className="rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800 transition"
            >
              Browse Turfs
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const totalCount = bookings.length;
  const approvedOrPaidCount = bookings.filter((b) =>
    ["Paid", "Approved"].includes(b.status),
  ).length;
  const completedRevenue = bookings
    .filter((b) => b.paymentStatus === "Paid" && b.status !== "Cancelled")
    .reduce((sum, b) => sum + Number(b.totalPrice || 0), 0);

  return (
    <div className="flex-1 w-full max-w-6xl mx-auto px-4 py-10 sm:py-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-1.5">
            Owner Workspace
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-50">
            Turf &amp; Booking Management
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Add new turfs, review incoming slot reservations, and update booking
            statuses.
          </p>
        </div>

        <button
          type="button"
          onClick={loadOwnerBookings}
          disabled={loading}
          className="self-start sm:self-auto inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800 transition disabled:opacity-50"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-5 backdrop-blur-md">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Total Bookings
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-50">{totalCount}</p>
        </div>

        <div className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-5 backdrop-blur-md">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Paid / Approved
          </p>
          <p className="mt-2 text-2xl font-bold text-emerald-300">
            {approvedOrPaidCount}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-5 backdrop-blur-md">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Confirmed Revenue
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-50">
            ${completedRevenue}
          </p>
        </div>
      </div>

      {/* Banners */}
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

      {/* Main Two-Column Layout: Create Turf + Bookings */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-5">
          <CreateTurfForm onCreated={handleTurfCreated} />

          {createdTurfs.length > 0 && (
            <div className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-5 backdrop-blur-md space-y-3">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-emerald-400">
                Recently Added Turfs
              </h3>
              <div className="space-y-2.5">
                {createdTurfs.map((turf, idx) => (
                  <div
                    key={turf?._id || idx}
                    className="rounded-xl border border-slate-800/80 bg-slate-950/70 p-3.5 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-100">
                        {turf?.name || "New Turf"}
                      </p>
                      <p className="text-xs text-slate-400 inline-flex items-center gap-1 mt-0.5">
                        <MapPin size={12} className="text-emerald-400" />
                        <span>
                          {turf?.location} • {turf?.sportType}
                        </span>
                      </p>
                    </div>
                    <span className="text-sm font-bold text-emerald-300 shrink-0">
                      ${turf?.pricePerHour}/hr
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="text-lg font-bold text-slate-100">
            Incoming Reservations
          </h2>

          {loading && (
            <div className="space-y-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-28 rounded-2xl border border-slate-800/80 bg-slate-900/40 animate-pulse"
                />
              ))}
            </div>
          )}

          {!loading && !error && bookings.length === 0 && (
            <div className="rounded-2xl border border-slate-800/90 bg-slate-900/50 p-10 text-center">
              <p className="text-base font-semibold text-slate-200">
                No bookings found for your turfs yet.
              </p>
              <p className="mt-1 text-sm text-slate-400">
                Reservations made by players will appear here automatically.
              </p>
            </div>
          )}

          {!loading &&
            bookings.map((booking) => {
              const canApprove =
                booking.status === "Paid" && booking.paymentStatus === "Paid";
              const canComplete = ["Paid", "Approved"].includes(booking.status);
              const canCancel = booking.status !== "Cancelled";

              const isApproving = updatingKey === `${booking._id}:Approved`;
              const isCompleting = updatingKey === `${booking._id}:Completed`;
              const isCancelling = updatingKey === `${booking._id}:Cancelled`;

              return (
                <div
                  key={booking._id}
                  className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-5 backdrop-blur-md flex flex-col gap-4 hover:border-slate-700/90 transition"
                >
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h3 className="text-lg font-semibold text-slate-100">
                        {booking.turfName || "Turf Booking"}
                      </h3>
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
                      {booking.playerEmail && (
                        <span className="inline-flex items-center gap-1.5">
                          <User size={14} className="text-emerald-400" />
                          {booking.playerEmail}
                        </span>
                      )}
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

                  <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-800/80">
                    {canApprove && (
                      <button
                        type="button"
                        onClick={() =>
                          handleStatusUpdate(booking._id, "Approved")
                        }
                        disabled={Boolean(updatingKey)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition disabled:opacity-50"
                      >
                        {isApproving ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <CheckCircle2 size={14} />
                        )}
                        <span>{isApproving ? "Approving..." : "Approve"}</span>
                      </button>
                    )}

                    {canComplete && (
                      <button
                        type="button"
                        onClick={() =>
                          handleStatusUpdate(booking._id, "Completed")
                        }
                        disabled={Boolean(updatingKey)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-sky-500/35 bg-sky-500/10 px-3.5 py-2 text-xs sm:text-sm font-medium text-sky-300 hover:bg-sky-500/20 transition disabled:opacity-50"
                      >
                        {isCompleting ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <Flag size={14} />
                        )}
                        <span>
                          {isCompleting ? "Completing..." : "Complete"}
                        </span>
                      </button>
                    )}

                    {canCancel && (
                      <button
                        type="button"
                        onClick={() =>
                          handleStatusUpdate(booking._id, "Cancelled")
                        }
                        disabled={Boolean(updatingKey)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs sm:text-sm font-medium text-rose-300 hover:bg-rose-500/20 transition disabled:opacity-50"
                      >
                        {isCancelling ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <XCircle size={14} />
                        )}
                        <span>{isCancelling ? "Cancelling..." : "Cancel"}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}
