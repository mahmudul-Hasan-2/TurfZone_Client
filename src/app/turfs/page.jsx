"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";

export default function TurfsPage() {
  const [turfs, setTurfs] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    totalPages: 1,
    total: 0,
  });

  const [q, setQ] = useState("");
  const [sportType, setSportType] = useState("All");
  const [location, setLocation] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    const params = new URLSearchParams({
      q,
      sportType,
      location,
      sort,
      page: String(page),
      limit: "6",
    });

    apiFetch(`/turfs?${params.toString()}`)
      .then((res) => {
        if (!active) return;
        setTurfs(res.data || []);
        setPagination(res.pagination || { page: 1, totalPages: 1, total: 0 });
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message || "Could not load turfs");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [q, sportType, location, sort, page]);

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-bold">Explore Turfs</h1>
          <p className="text-gray-500 text-sm">
            Search, filter by sport or location, sort by price, and book your
            slot.
          </p>
        </div>
      </div>

      {/* Search, Filter & Sort Controls */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6 bg-gray-50 p-4 rounded-xl border">
        <input
          type="text"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
          placeholder="Search turf name or area..."
          className="border rounded-lg px-3 py-2 bg-white"
        />

        <select
          value={sportType}
          onChange={(e) => {
            setSportType(e.target.value);
            setPage(1);
          }}
          className="border rounded-lg px-3 py-2 bg-white"
        >
          <option value="All">All Sports</option>
          <option value="Football">Football</option>
          <option value="Cricket">Cricket</option>
          <option value="Badminton">Badminton</option>
        </select>

        <input
          type="text"
          value={location}
          onChange={(e) => {
            setLocation(e.target.value);
            setPage(1);
          }}
          placeholder="Filter by location..."
          className="border rounded-lg px-3 py-2 bg-white"
        />

        <select
          value={sort}
          onChange={(e) => {
            setSort(e.target.value);
            setPage(1);
          }}
          className="border rounded-lg px-3 py-2 bg-white"
        >
          <option value="newest">Newest First</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
        </select>
      </div>

      {/* States: Loading / Error / Empty / Data */}
      {loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-60 rounded-xl bg-gray-100 animate-pulse"
            />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="p-4 rounded-xl bg-red-50 text-red-700 border border-red-200">
          {error}
        </div>
      )}

      {!loading && !error && turfs.length === 0 && (
        <div className="p-10 text-center border rounded-xl bg-gray-50">
          <p className="text-gray-600 font-medium">
            No turfs match your current filters.
          </p>
        </div>
      )}

      {!loading && !error && turfs.length > 0 && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {turfs.map((turf) => (
              <div
                key={turf._id}
                className="border rounded-xl overflow-hidden bg-white shadow-sm flex flex-col justify-between"
              >
                <div>
                  <img
                    src={
                      turf.imageUrl ||
                      "https://images.unsplash.com/photo-1575361204480-aadea25e6e68?auto=format&fit=crop&w=800&q=60"
                    }
                    alt={turf.name}
                    className="w-full h-44 object-cover"
                  />
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h2 className="text-lg font-semibold">{turf.name}</h2>
                      <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-medium">
                        {turf.sportType}
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 mb-3">
                      {turf.location}
                    </p>
                    <p className="text-base font-bold text-gray-900">
                      ${turf.pricePerHour}{" "}
                      <span className="text-xs font-normal text-gray-500">
                        / hour
                      </span>
                    </p>
                  </div>
                </div>

                <div className="px-4 pb-4">
                  <Link
                    href={`/turfs/${turf._id}`}
                    className="block w-full text-center py-2 rounded-lg bg-gray-900 text-white text-sm font-medium hover:bg-gray-800"
                  >
                    View Details & Book
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between mt-8">
            <p className="text-sm text-gray-500">
              Page {pagination.page} of {pagination.totalPages} (
              {pagination.total} turfs)
            </p>
            <div className="flex gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-4 py-2 rounded-lg border text-sm disabled:opacity-40"
              >
                Previous
              </button>
              <button
                disabled={page >= pagination.totalPages}
                onClick={() =>
                  setPage((p) => Math.min(pagination.totalPages, p + 1))
                }
                className="px-4 py-2 rounded-lg border text-sm disabled:opacity-40"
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
