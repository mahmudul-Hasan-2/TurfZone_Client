"use client";

import { useState } from "react";
import { PlusCircle, MapPin, DollarSign, Clock, Loader2 } from "lucide-react";
import { apiFetch } from "@/lib/api";

const SPORT_OPTIONS = ["Football", "Cricket", "Badminton", "Tennis", "Padel"];
const DEFAULT_SLOTS = [
  "06:00 AM - 07:00 AM",
  "07:00 AM - 08:00 AM",
  "04:00 PM - 05:00 PM",
  "05:00 PM - 06:00 PM",
  "08:00 PM - 09:00 PM",
  "09:00 PM - 10:00 PM",
];

export default function CreateTurfForm({ onCreated }) {
  const [name, setName] = useState("");
  const [sportType, setSportType] = useState("Football");
  const [location, setLocation] = useState("");
  const [pricePerHour, setPricePerHour] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [description, setDescription] = useState("");
  const [selectedSlots, setSelectedSlots] = useState([
    "05:00 PM - 06:00 PM",
    "08:00 PM - 09:00 PM",
  ]);
  const [customSlot, setCustomSlot] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const toggleSlot = (slot) => {
    setSelectedSlots((prev) =>
      prev.includes(slot)
        ? prev.filter((item) => item !== slot)
        : [...prev, slot],
    );
  };

  const handleAddCustomSlot = () => {
    const trimmed = customSlot.trim();
    if (!trimmed) return;
    if (!selectedSlots.includes(trimmed)) {
      setSelectedSlots((prev) => [...prev, trimmed]);
    }
    setCustomSlot("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!name.trim() || !location.trim() || !pricePerHour) {
      setError("Turf name, location, and hourly price are required.");
      return;
    }

    if (selectedSlots.length === 0) {
      setError("Please select or add at least one time slot.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        name: name.trim(),
        sportType,
        location: location.trim(),
        pricePerHour: Number(pricePerHour),
        imageUrl: imageUrl.trim(),
        description: description.trim(),
        slots: selectedSlots,
      };

      const res = await apiFetch("/turfs", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setSuccess("New turf created successfully.");
      setName("");
      setLocation("");
      setPricePerHour("");
      setImageUrl("");
      setDescription("");

      if (typeof onCreated === "function") {
        onCreated(res.data);
      }
    } catch (err) {
      setError(err.message || "Failed to create turf.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-800/90 bg-slate-900/60 p-6 sm:p-7 backdrop-blur-md space-y-5"
    >
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
        <div>
          <h2 className="text-xl font-bold text-slate-50">Add New Turf</h2>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Publish a turf with hourly pricing and available time slots.
          </p>
        </div>
        <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
          Owner
        </span>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          {success}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium uppercase tracking-wider text-slate-400 mb-1.5">
            Turf Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Arena Pro Dhaka"
            className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium uppercase tracking-wider text-slate-400 mb-1.5">
            Sport Type
          </label>
          <select
            value={sportType}
            onChange={(e) => setSportType(e.target.value)}
            className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-2.5 text-sm text-slate-100 focus:border-emerald-500 focus:outline-none"
          >
            {SPORT_OPTIONS.map((sport) => (
              <option key={sport} value={sport}>
                {sport}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-slate-400 mb-1.5">
            <MapPin size={13} className="text-emerald-400" />
            <span>Location</span>
          </label>
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g., Uttara Sector 7, Dhaka"
            className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:border-emerald-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-slate-400 mb-1.5">
            <DollarSign size={13} className="text-emerald-400" />
            <span>Price Per Hour ($)</span>
          </label>
          <input
            type="number"
            min="1"
            step="0.01"
            value={pricePerHour}
            onChange={(e) => setPricePerHour(e.target.value)}
            placeholder="40"
            className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:border-emerald-500 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-medium uppercase tracking-wider text-slate-400 mb-1.5">
          Image URL (Optional)
        </label>
        <input
          type="url"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="https://..."
          className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:border-emerald-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="block text-xs font-medium uppercase tracking-wider text-slate-400 mb-1.5">
          Description (Optional)
        </label>
        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Floodlights, FIFA-grade artificial grass, changing rooms..."
          className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:border-emerald-500 focus:outline-none"
        />
      </div>

      <div>
        <label className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-slate-400 mb-2">
          <Clock size={13} className="text-emerald-400" />
          <span>Time Slots</span>
        </label>

        <div className="flex flex-wrap gap-2 mb-3">
          {Array.from(new Set([...DEFAULT_SLOTS, ...selectedSlots])).map(
            (slot) => {
              const active = selectedSlots.includes(slot);
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => toggleSlot(slot)}
                  className={`rounded-xl px-3 py-1.5 text-xs font-medium border transition ${
                    active
                      ? "bg-emerald-500 text-slate-950 border-emerald-400 font-semibold"
                      : "bg-slate-950/70 text-slate-300 border-slate-800 hover:bg-slate-800/70"
                  }`}
                >
                  {slot}
                </button>
              );
            },
          )}
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            value={customSlot}
            onChange={(e) => setCustomSlot(e.target.value)}
            placeholder="Custom slot, e.g., 10:00 PM - 11:00 PM"
            className="flex-1 rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-2 text-xs sm:text-sm text-slate-100 placeholder:text-slate-600 focus:border-emerald-500 focus:outline-none"
          />
          <button
            type="button"
            onClick={handleAddCustomSlot}
            className="rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-200 hover:bg-slate-800 transition"
          >
            Add Slot
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3 px-5 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 transition disabled:opacity-50"
      >
        {submitting ? (
          <Loader2 size={16} className="animate-spin" />
        ) : (
          <PlusCircle size={16} />
        )}
        <span>{submitting ? "Creating Turf..." : "Create Turf"}</span>
      </button>
    </form>
  );
}
