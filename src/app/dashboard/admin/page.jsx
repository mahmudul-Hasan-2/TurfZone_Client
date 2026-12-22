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
  Trophy,
  ClipboardList,
  Users,
  Ban,
  Check,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

function getBookingStatusBadgeClass(status) {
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

function getTurfApprovalBadgeClass(approvalStatus) {
  const normalized = approvalStatus || "Approved";
  switch (normalized) {
    case "Approved":
    case "Active":
      return "border-emerald-500/35 bg-emerald-500/15 text-emerald-300";
    case "Pending":
      return "border-amber-500/35 bg-amber-500/15 text-amber-300";
    case "Rejected":
      return "border-rose-500/35 bg-rose-500/15 text-rose-300";
    default:
      return "border-slate-700 bg-slate-800/80 text-slate-300";
  }
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [activeSection, setActiveSection] = useState("bookings"); // "bookings" | "turfs" | "users"
  const [bookings, setBookings] = useState([]);
  const [turfs, setTurfs] = useState([]);
  const [users, setUsers] = useState([]);
  const [overviewStats, setOverviewStats] = useState(null);

  const [statusFilter, setStatusFilter] = useState("All");
  const [turfFilter, setTurfFilter] = useState("All");
  const [userFilter, setUserFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [updatingKey, setUpdatingKey] = useState("");

  const isAdmin = user?.role === "admin";

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [overviewRes, bookingsRes, turfsRes, usersRes] =
        await Promise.allSettled([
          apiFetch("/admin/overview"),
          apiFetch("/bookings/owner"),
          apiFetch("/turfs"),
          apiFetch("/admin/users"),
        ]);

      const errors = [];

      if (overviewRes.status === "fulfilled") {
        setOverviewStats(overviewRes.value?.stats || null);
      }

      if (bookingsRes.status === "fulfilled") {
        setBookings(
          bookingsRes.value?.data || bookingsRes.value?.bookings || [],
        );
      } else {
        errors.push(bookingsRes.reason?.message || "Could not load bookings.");
      }

      if (turfsRes.status === "fulfilled") {
        setTurfs(turfsRes.value?.data || turfsRes.value?.turfs || []);
      } else {
        errors.push(turfsRes.reason?.message || "Could not load turfs.");
      }

      if (usersRes.status === "fulfilled") {
        setUsers(usersRes.value?.data || usersRes.value?.users || []);
      } else {
        errors.push(usersRes.reason?.message || "Could not load users.");
      }

      if (errors.length > 0) {
        setError(errors.join(" "));
      }
    } catch (err) {
      setError(err?.message || "Could not load admin dashboard data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;

    if (!user) {
      router.replace(
        `/login?redirect=${encodeURIComponent("/dashboard/admin")}`,
      );
      return;
    }

    if (user.role !== "admin") {
      setLoading(false);
      return;
    }

    loadDashboardData();
  }, [authLoading, user, router, loadDashboardData]);

  const handleBookingStatusUpdate = async (bookingId, nextStatus) => {
    setActionMessage("");
    setError("");
    const key = `booking:${bookingId}:${nextStatus}`;
    setUpdatingKey(key);

    try {
      const res = await apiFetch(`/bookings/${bookingId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: nextStatus }),
      });

      const updated = res?.data || res?.booking;
      setBookings((prev) =>
        prev.map((item) =>
          item._id === bookingId
            ? updated || { ...item, status: nextStatus }
            : item,
        ),
      );
      setActionMessage(`Booking updated to ${nextStatus}.`);
    } catch (err) {
      setError(err?.message || `Could not update status to ${nextStatus}.`);
    } finally {
      setUpdatingKey("");
    }
  };

  const handleTurfApprovalUpdate = async (turfId, nextApprovalStatus) => {
    setActionMessage("");
    setError("");
    const key = `turf:${turfId}:${nextApprovalStatus}`;
    setUpdatingKey(key);

    try {
      const res = await apiFetch(`/turfs/${turfId}`, {
        method: "PATCH",
        body: JSON.stringify({ approvalStatus: nextApprovalStatus }),
      });

      const updated = res?.data || res?.turf;
      setTurfs((prev) =>
        prev.map((item) =>
          item._id === turfId
            ? updated || { ...item, approvalStatus: nextApprovalStatus }
            : item,
        ),
      );
      setActionMessage(`Turf marked as ${nextApprovalStatus}.`);
    } catch (err) {
      setError(
        err?.message ||
          "Could not update turf approval status. Ensure PATCH /turfs/:id supports approvalStatus.",
      );
    } finally {
      setUpdatingKey("");
    }
  };

  const handleUserRoleUpdate = async (targetUserId, nextRole) => {
    setActionMessage("");
    setError("");
    const key = `user-role:${targetUserId}:${nextRole}`;
    setUpdatingKey(key);

    try {
      const res = await apiFetch(`/admin/users/${targetUserId}/role`, {
        method: "PATCH",
        body: JSON.stringify({ role: nextRole }),
      });

      const updated = res?.data || res?.user;
      setUsers((prev) =>
        prev.map((item) =>
          item._id === targetUserId
            ? updated || { ...item, role: nextRole }
            : item,
        ),
      );
      setActionMessage(`User role updated to ${nextRole}.`);
    } catch (err) {
      setError(err?.message || "Could not update user role.");
    } finally {
      setUpdatingKey("");
    }
  };

  const handleUserBlockToggle = async (targetUser) => {
    setActionMessage("");
    setError("");
    const currentlyBlocked = Boolean(targetUser.isBlocked);
    const nextBlocked = !currentlyBlocked;
    const key = `user-block:${targetUser._id}`;
    setUpdatingKey(key);

    try {
      const res = await apiFetch(`/admin/users/${targetUser._id}/block`, {
        method: "PATCH",
        body: JSON.stringify({ isBlocked: nextBlocked }),
      });

      const updated = res?.data || res?.user;
      setUsers((prev) =>
        prev.map((item) =>
          item._id === targetUser._id
            ? updated || { ...item, isBlocked: nextBlocked }
            : item,
        ),
      );
      setActionMessage(
        nextBlocked ? "User has been blocked." : "User has been unblocked.",
      );
    } catch (err) {
      setError(err?.message || "Could not update user block status.");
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

  if (user && !isAdmin) {
    return (
      <div className="flex-1 w-full max-w-3xl mx-auto px-4 py-14">
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-7 text-amber-100">
          <div className="flex items-center gap-2.5 text-amber-300 font-semibold text-lg">
            <ShieldAlert size={20} />
            <span>Admin Access Required</span>
          </div>
          <p className="mt-2 text-sm text-amber-200/90">
            This dashboard is restricted to administrators. Your current role is{" "}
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

  const totalBookingsCount = overviewStats?.totalBookings ?? bookings.length;
  const grossPaidVolume =
    overviewStats?.totalRevenue ??
    bookings
      .filter((b) => b.paymentStatus === "Paid" && b.status !== "Cancelled")
      .reduce((sum, b) => sum + Number(b.totalPrice || 0), 0);
  const totalUsersCount = overviewStats?.totalUsers ?? users.length;
  const totalTurfsCount = overviewStats?.totalTurfs ?? turfs.length;

  const filteredBookings =
    statusFilter === "All"
      ? bookings
      : bookings.filter((b) => b.status === statusFilter);

  const filteredTurfs =
    turfFilter === "All"
      ? turfs
      : turfs.filter(
          (t) =>
            (t.approvalStatus || "Approved").toLowerCase() ===
            turfFilter.toLowerCase(),
        );

  const filteredUsers =
    userFilter === "All"
      ? users
      : users.filter(
          (u) =>
            (u.role || "player").toLowerCase() === userFilter.toLowerCase(),
        );

  const bookingFilterOptions = [
    "All",
    "Pending",
    "Paid",
    "Approved",
    "Completed",
    "Cancelled",
  ];

  const turfFilterOptions = ["All", "Pending", "Approved", "Rejected"];
  const userFilterOptions = ["All", "player", "owner", "admin"];

  return (
    <div className="flex-1 w-full max-w-6xl mx-auto px-4 py-10 sm:py-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-400 mb-1.5">
            Admin Control Center
          </p>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-50">
            {activeSection === "bookings"
              ? "System Bookings Overview"
              : activeSection === "turfs"
                ? "Posted Turf Approvals"
                : "User Management"}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {activeSection === "bookings"
              ? "Monitor reservations across turfs, filter by status, and update booking states."
              : activeSection === "turfs"
                ? "Review newly posted turfs from owners and approve or reject listings separately."
                : "View registered users, change roles, and block or unblock accounts."}
          </p>
        </div>

        <button
          type="button"
          onClick={loadDashboardData}
          disabled={loading}
          className="self-start sm:self-auto inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/70 px-3.5 py-2.5 text-sm font-medium text-slate-200 hover:bg-slate-800 transition disabled:opacity-50"
        >
          <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-5 backdrop-blur-md">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Total Users
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-50">
            {totalUsersCount}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-5 backdrop-blur-md">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Total Turfs
          </p>
          <p className="mt-2 text-2xl font-bold text-emerald-300">
            {totalTurfsCount}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-5 backdrop-blur-md">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Total Bookings
          </p>
          <p className="mt-2 text-2xl font-bold text-slate-50">
            {totalBookingsCount}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-5 backdrop-blur-md">
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            Paid Revenue
          </p>
          <p className="mt-2 text-2xl font-bold text-emerald-300">
            ${grossPaidVolume}
          </p>
        </div>
      </div>

      {/* Primary Section Switcher */}
      <div className="flex flex-wrap items-center gap-3 border-b border-slate-800/80 pb-4 mb-6">
        <button
          type="button"
          onClick={() => setActiveSection("bookings")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold border transition ${
            activeSection === "bookings"
              ? "bg-emerald-500 text-slate-950 border-emerald-400 shadow-sm shadow-emerald-500/20"
              : "bg-slate-900/60 text-slate-300 border-slate-800 hover:bg-slate-800/70"
          }`}
        >
          <ClipboardList size={16} />
          <span>Booking List ({bookings.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection("turfs")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold border transition ${
            activeSection === "turfs"
              ? "bg-emerald-500 text-slate-950 border-emerald-400 shadow-sm shadow-emerald-500/20"
              : "bg-slate-900/60 text-slate-300 border-slate-800 hover:bg-slate-800/70"
          }`}
        >
          <Trophy size={16} />
          <span>Posted Turf Approve List ({turfs.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection("users")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold border transition ${
            activeSection === "users"
              ? "bg-emerald-500 text-slate-950 border-emerald-400 shadow-sm shadow-emerald-500/20"
              : "bg-slate-900/60 text-slate-300 border-slate-800 hover:bg-slate-800/70"
          }`}
        >
          <Users size={16} />
          <span>Users ({users.length})</span>
        </button>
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

      {/* Loading State */}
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

      {/* SECTION 1: BOOKING LIST */}
      {!loading && activeSection === "bookings" && (
        <>
          <div className="flex flex-wrap items-center gap-2 mb-6">
            {bookingFilterOptions.map((option) => {
              const active = statusFilter === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setStatusFilter(option)}
                  className={`rounded-xl px-3.5 py-1.5 text-xs sm:text-sm font-medium border transition ${
                    active
                      ? "bg-emerald-500 text-slate-950 border-emerald-400 font-semibold"
                      : "bg-slate-900/60 text-slate-300 border-slate-800 hover:bg-slate-800/70"
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>

          {filteredBookings.length === 0 ? (
            <div className="rounded-2xl border border-slate-800/90 bg-slate-900/50 p-12 text-center">
              <p className="text-base font-semibold text-slate-200">
                No bookings match the selected filter.
              </p>
              <p className="mt-1 text-sm text-slate-400">
                Try switching to another status tab or refresh the list.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredBookings.map((booking) => {
                const isPaid = booking.paymentStatus === "Paid";
                const canApprove = booking.status !== "Approved" && isPaid;
                const canComplete = booking.status !== "Completed";
                const canCancel = booking.status !== "Cancelled";

                const isApproving =
                  updatingKey === `booking:${booking._id}:Approved`;
                const isCompleting =
                  updatingKey === `booking:${booking._id}:Completed`;
                const isCancelling =
                  updatingKey === `booking:${booking._id}:Cancelled`;

                return (
                  <div
                    key={booking._id}
                    className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-5 backdrop-blur-md flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 hover:border-slate-700/90 transition"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="text-lg font-semibold text-slate-100">
                          {booking.turfName || "Turf Booking"}
                        </h2>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getBookingStatusBadgeClass(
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

                    <div className="flex flex-wrap items-center gap-2 self-end lg:self-center">
                      {booking.status !== "Approved" && (
                        <button
                          type="button"
                          onClick={() =>
                            handleBookingStatusUpdate(booking._id, "Approved")
                          }
                          disabled={!canApprove || Boolean(updatingKey)}
                          title={
                            !isPaid
                              ? "Only paid bookings can be approved"
                              : "Approve booking"
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition disabled:opacity-45 disabled:cursor-not-allowed"
                        >
                          {isApproving ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            <CheckCircle2 size={14} />
                          )}
                          <span>
                            {isApproving ? "Approving..." : "Approve"}
                          </span>
                        </button>
                      )}

                      {canComplete && (
                        <button
                          type="button"
                          onClick={() =>
                            handleBookingStatusUpdate(booking._id, "Completed")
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
                            handleBookingStatusUpdate(booking._id, "Cancelled")
                          }
                          disabled={Boolean(updatingKey)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs sm:text-sm font-medium text-rose-300 hover:bg-rose-500/20 transition disabled:opacity-50"
                        >
                          {isCancelling ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            <XCircle size={14} />
                          )}
                          <span>
                            {isCancelling ? "Cancelling..." : "Cancel"}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* SECTION 2: POSTED TURF APPROVE LIST */}
      {!loading && activeSection === "turfs" && (
        <>
          <div className="flex flex-wrap items-center gap-2 mb-6">
            {turfFilterOptions.map((option) => {
              const active = turfFilter === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setTurfFilter(option)}
                  className={`rounded-xl px-3.5 py-1.5 text-xs sm:text-sm font-medium border transition ${
                    active
                      ? "bg-emerald-500 text-slate-950 border-emerald-400 font-semibold"
                      : "bg-slate-900/60 text-slate-300 border-slate-800 hover:bg-slate-800/70"
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>

          {filteredTurfs.length === 0 ? (
            <div className="rounded-2xl border border-slate-800/90 bg-slate-900/50 p-12 text-center">
              <p className="text-base font-semibold text-slate-200">
                No posted turfs match this filter.
              </p>
              <p className="mt-1 text-sm text-slate-400">
                Check another approval tab or refresh the list.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredTurfs.map((turf) => {
                const approvalStatus = turf.approvalStatus || "Approved";
                const isApprovingTurf =
                  updatingKey === `turf:${turf._id}:Approved`;
                const isRejectingTurf =
                  updatingKey === `turf:${turf._id}:Rejected`;

                return (
                  <div
                    key={turf._id}
                    className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-5 backdrop-blur-md flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 hover:border-slate-700/90 transition"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="text-lg font-semibold text-slate-100">
                          {turf.name}
                        </h2>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${getTurfApprovalBadgeClass(
                            approvalStatus,
                          )}`}
                        >
                          {approvalStatus}
                        </span>
                        {turf.sportType && (
                          <span className="rounded-full border border-slate-800 bg-slate-950/70 px-2.5 py-0.5 text-xs text-slate-300">
                            {turf.sportType}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-slate-400">
                        {turf.location && (
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin size={14} className="text-emerald-400" />
                            {turf.location}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
                          <Receipt size={14} className="text-emerald-400" />$
                          {turf.pricePerHour}/hr
                        </span>
                        {Array.isArray(turf.slots) && (
                          <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                            <Clock size={14} className="text-emerald-400" />
                            {turf.slots.length} slots
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 self-end lg:self-center">
                      <Link
                        href={`/turfs/${turf._id}`}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-950/70 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-200 hover:bg-slate-800 transition"
                      >
                        <span>View</span>
                      </Link>

                      {approvalStatus !== "Approved" && (
                        <button
                          type="button"
                          onClick={() =>
                            handleTurfApprovalUpdate(turf._id, "Approved")
                          }
                          disabled={Boolean(updatingKey)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-950 hover:bg-emerald-400 transition disabled:opacity-50"
                        >
                          {isApprovingTurf ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            <CheckCircle2 size={14} />
                          )}
                          <span>
                            {isApprovingTurf ? "Approving..." : "Approve Turf"}
                          </span>
                        </button>
                      )}

                      {approvalStatus !== "Rejected" && (
                        <button
                          type="button"
                          onClick={() =>
                            handleTurfApprovalUpdate(turf._id, "Rejected")
                          }
                          disabled={Boolean(updatingKey)}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs sm:text-sm font-medium text-rose-300 hover:bg-rose-500/20 transition disabled:opacity-50"
                        >
                          {isRejectingTurf ? (
                            <Loader2 size={14} className="animate-spin" />
                          ) : (
                            <XCircle size={14} />
                          )}
                          <span>
                            {isRejectingTurf ? "Rejecting..." : "Reject"}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}

      {/* SECTION 3: USERS MANAGEMENT */}
      {!loading && activeSection === "users" && (
        <>
          <div className="flex flex-wrap items-center gap-2 mb-6">
            {userFilterOptions.map((option) => {
              const active = userFilter === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setUserFilter(option)}
                  className={`rounded-xl px-3.5 py-1.5 text-xs sm:text-sm font-medium border transition ${
                    active
                      ? "bg-emerald-500 text-slate-950 border-emerald-400 font-semibold"
                      : "bg-slate-900/60 text-slate-300 border-slate-800 hover:bg-slate-800/70"
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>

          {filteredUsers.length === 0 ? (
            <div className="rounded-2xl border border-slate-800/90 bg-slate-900/50 p-12 text-center">
              <p className="text-base font-semibold text-slate-200">
                No users found.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredUsers.map((u) => {
                const isBlocked = Boolean(u.isBlocked);
                const isSelf =
                  u._id === user?._id ||
                  u._id === user?.id ||
                  u.email === user?.email;
                const isTogglingBlock = updatingKey === `user-block:${u._id}`;

                return (
                  <div
                    key={u._id}
                    className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-5 backdrop-blur-md flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 hover:border-slate-700/90 transition"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="text-base sm:text-lg font-semibold text-slate-100">
                          {u.name || u.email}
                        </h2>
                        <span className="rounded-full border border-slate-800 bg-slate-950/70 px-2.5 py-0.5 text-xs font-mono text-emerald-300">
                          {u.role || "player"}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                            isBlocked
                              ? "border-rose-500/35 bg-rose-500/15 text-rose-300"
                              : "border-emerald-500/35 bg-emerald-500/15 text-emerald-300"
                          }`}
                        >
                          {isBlocked ? "Blocked" : "Active"}
                        </span>
                        {u.provider && (
                          <span className="rounded-full border border-slate-800 bg-slate-950/70 px-2.5 py-0.5 text-xs text-slate-400">
                            {u.provider}
                          </span>
                        )}
                      </div>
                      {u.email && (
                        <p className="text-sm text-slate-400">{u.email}</p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 self-end lg:self-center">
                      <select
                        value={u.role || "player"}
                        disabled={Boolean(updatingKey) || isSelf}
                        onChange={(e) =>
                          handleUserRoleUpdate(u._id, e.target.value)
                        }
                        aria-label={`Change role for ${u.email || u.name}`}
                        className="rounded-xl border border-slate-700 bg-slate-950/80 px-3 py-2 text-xs sm:text-sm text-slate-100 focus:border-emerald-500 focus:outline-none disabled:opacity-50"
                      >
                        <option value="player">player</option>
                        <option value="owner">owner</option>
                        <option value="admin">admin</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => handleUserBlockToggle(u)}
                        disabled={Boolean(updatingKey) || isSelf}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-medium transition disabled:opacity-50 ${
                          isBlocked
                            ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/20"
                            : "border-rose-500/30 bg-rose-500/10 text-rose-300 hover:bg-rose-500/20"
                        }`}
                      >
                        {isTogglingBlock ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : isBlocked ? (
                          <Check size={14} />
                        ) : (
                          <Ban size={14} />
                        )}
                        <span>{isBlocked ? "Unblock" : "Block"}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
