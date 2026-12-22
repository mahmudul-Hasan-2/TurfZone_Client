"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Search,
  MapPin,
  ArrowUpDown,
  Compass,
  ArrowRight,
  RotateCcw,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

const SPORT_FILTERS = [
  "All",
  "Football",
  "Cricket",
  "Badminton",
  "Tennis",
  "Padel",
];
const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1575361204480-aadea25e6e68?auto=format&fit=crop&w=800&q=60";

export default function TurfsPage() {
  const [turfs, setTurfs] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });

  const [q, setQ] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [sportType, setSportType] = useState("All");
  const [location, setLocation] = useState("");
  const [debouncedLocation, setDebouncedLocation] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQ(q.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [q]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedLocation(location.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [location]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    const params = new URLSearchParams({
      q: debouncedQ,
      sportType,
      location: debouncedLocation,
      sort,
      page: String(page),
      limit: "6",
    });

    apiFetch(`/turfs?${params.toString()}`)
      .then((res) => {
        if (!active) return;
        setTurfs(res?.data || []);
        setPagination(
          res?.pagination || {
            page: 1,
            totalPages: 1,
            total: res?.data?.length || 0,
          },
        );
      })
      .catch((err) => {
        if (!active) return;
        setError(err?.message || "Could not load turfs");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [debouncedQ, sportType, debouncedLocation, sort, page]);

  const hasActiveFilters =
    Boolean(q.trim()) ||
    sportType !== "All" ||
    Boolean(location.trim()) ||
    sort !== "newest";

  const handleResetFilters = () => {
    setQ("");
    setDebouncedQ("");
    setSportType("All");
    setLocation("");
    setDebouncedLocation("");
    setSort("newest");
    setPage(1);
  };

  return (
    <div className="flex-1 w-full max-w-6xl mx-auto px-4 py-10 sm:py-12">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300 mb-3">
            <Compass size={13} />
            <span>Available Venues</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-50">
            Explore Turfs
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            Search, filter by sport or location, sort by price, and book your
            slot.
          </p>
        </div>

        <div className="flex items-center gap-4">
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/70 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-emerald-500/40 hover:text-emerald-300 transition"
            >
              <RotateCcw size={13} />
              <span>Reset</span>
            </button>
          )}

          {!loading && !error && (
            <p className="text-xs font-medium text-slate-400">
              Showing{" "}
              <span className="text-slate-200 font-semibold">
                {pagination.total}
              </span>{" "}
              {pagination.total === 1 ? "turf" : "turfs"}
            </p>
          )}
        </div>
      </div>

      {/* Search, Filter & Sort Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-8 rounded-2xl border border-slate-800/90 bg-slate-900/60 p-4 backdrop-blur-md">
        <div className="relative">
          <Search
            size={16}
            className="pointer-events-none absolute inset-y-0 left-3.5 my-auto text-slate-500"
          />
          <input
            type="text"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Search turf name or area..."
            className="w-full rounded-xl border border-slate-800 bg-slate-950/80 pl-10 pr-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition"
          />
        </div>

        <select
          value={sportType}
          onChange={(e) => {
            setSportType(e.target.value);
            setPage(1);
          }}
          className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-2.5 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition"
        >
          {SPORT_FILTERS.map((sport) => (
            <option
              key={sport}
              value={sport}
              className="bg-slate-900 text-slate-100"
            >
              {sport === "All" ? "All Sports" : sport}
            </option>
          ))}
        </select>

        <div className="relative">
          <MapPin
            size={16}
            className="pointer-events-none absolute inset-y-0 left-3.5 my-auto text-slate-500"
          />
          <input
            type="text"
            value={location}
            onChange={(e) => {
              setLocation(e.target.value);
              setPage(1);
            }}
            placeholder="Filter by location..."
            className="w-full rounded-xl border border-slate-800 bg-slate-950/80 pl-10 pr-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition"
          />
        </div>

        <div className="relative">
          <ArrowUpDown
            size={15}
            className="pointer-events-none absolute inset-y-0 left-3.5 my-auto text-slate-500"
          />
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border border-slate-800 bg-slate-950/80 pl-10 pr-3.5 py-2.5 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 transition"
          >
            <option value="newest" className="bg-slate-900 text-slate-100">
              Newest First
            </option>
            <option value="price_asc" className="bg-slate-900 text-slate-100">
              Price: Low to High
            </option>
            <option value="price_desc" className="bg-slate-900 text-slate-100">
              Price: High to Low
            </option>
          </select>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div
              key={n}
              className="h-80 rounded-2xl border border-slate-800/80 bg-slate-900/40 animate-pulse"
            />
          ))}
        </div>
      )}

      {/* Error State */}
      {!loading && error && (
        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-5 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* Empty State */}
      {!loading && !error && turfs.length === 0 && (
        <div className="rounded-2xl border border-slate-800/90 bg-slate-900/50 p-12 text-center">
          <p className="text-base font-medium text-slate-200">
            No turfs match your current filters.
          </p>
          <p className="text-sm text-slate-400 mt-1">
            Try clearing your search keyword or switching sport categories.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 transition"
            >
              <RotateCcw size={14} />
              <span>Clear Filters</span>
            </button>
          )}
        </div>
      )}

      {/* Turfs Grid */}
      {!loading && !error && turfs.length > 0 && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {turfs.map((turf) => (
              <div
                key={turf._id}
                className="group rounded-2xl border border-slate-800/90 bg-slate-900/60 overflow-hidden shadow-lg shadow-black/30 hover:border-emerald-500/40 transition flex flex-col justify-between"
              >
                <div>
                  <div className="relative overflow-hidden">
                    <img
                      src={turf.imageUrl || FALLBACK_IMAGE}
                      alt={turf.name}
                      onError={(e) => {
                        if (e.currentTarget.src !== FALLBACK_IMAGE) {
                          e.currentTarget.src = FALLBACK_IMAGE;
                        }
                      }}
                      className="w-full h-48 object-cover group-hover:scale-[1.03] transition duration-300"
                    />
                    <span className="absolute top-3 right-3 rounded-full border border-emerald-400/30 bg-slate-950/80 backdrop-blur-md px-3 py-1 text-xs font-semibold text-emerald-300">
                      {turf.sportType}
                    </span>
                  </div>

                  <div className="p-5">
                    <h2 className="text-lg font-semibold text-slate-100 group-hover:text-emerald-300 transition line-clamp-1">
                      {turf.name}
                    </h2>

                    <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm text-slate-400 line-clamp-1">
                      <MapPin size={14} className="text-emerald-400 shrink-0" />
                      <span>{turf.location}</span>
                    </p>

                    <div className="mt-4 pt-4 border-t border-slate-800/80 flex items-baseline justify-between">
                      <span className="text-xs uppercase tracking-wider text-slate-500">
                        Rate
                      </span>
                      <p className="text-lg font-bold text-slate-50">
                        ${turf.pricePerHour}
                        <span className="text-xs font-normal text-slate-400">
                          {" "}
                          / hour
                        </span>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5">
                  <Link
                    href={`/turfs/${turf._id}`}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 px-4 text-sm font-semibold text-slate-950 shadow-sm shadow-emerald-500/20 hover:bg-emerald-400 transition"
                  >
                    <span>View Details &amp; Book</span>
                    <ArrowRight size={15} />
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-800/80 pt-6">
            <p className="text-sm text-slate-400">
              Page{" "}
              <span className="text-slate-200 font-medium">
                {pagination.page}
              </span>{" "}
              of{" "}
              <span className="text-slate-200 font-medium">
                {pagination.totalPages}
              </span>{" "}
              ({pagination.total} turfs)
            </p>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800 hover:border-slate-700 disabled:opacity-40 disabled:pointer-events-none transition"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={page >= pagination.totalPages}
                onClick={() =>
                  setPage((p) => Math.min(pagination.totalPages, p + 1))
                }
                className="rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800 hover:border-slate-700 disabled:opacity-40 disabled:pointer-events-none transition"
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
