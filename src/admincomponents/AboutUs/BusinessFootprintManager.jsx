import React, { useEffect, useState } from "react";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import {
  MapPin,
  Plus,
  Trash2,
  Save,
  RefreshCw,
  LoaderCircle,
  Building2,
} from "lucide-react";

import { db } from "../../firebase/firebase";
import {
  DEFAULT_REGIONS,
  INDIA_STATE_OPTIONS,
  DEFAULT_OUTLINE,
  getStateMapIdByName,
  getStateNameById,
} from "./footprintData";

const footprintDocRef = doc(db, "aboutPage", "footprint");


const inputClass =
  "mt-1.5 w-full rounded-lg border border-neutral-border bg-neutral-white px-3.5 py-2.5 text-sm text-brand-charcoal outline-none transition placeholder:text-neutral-muted/60 focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/15";

const labelClass = "block text-xs font-semibold uppercase tracking-wider text-brand-charcoal";

const slugify = (text) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "") || `region-${Date.now()}`;

const BusinessFootprintManager = () => {
  const [regions, setRegions] = useState(DEFAULT_REGIONS);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const [newBranchName, setNewBranchName] = useState("");
  const [newOfficeRole, setNewOfficeRole] = useState("Branch Office");
  const [newOfficeCity, setNewOfficeCity] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadFootprint = async () => {
    setLoading(true);
    setError("");

    try {
      const snap = await getDoc(footprintDocRef);
      if (snap.exists() && Array.isArray(snap.data().regions) && snap.data().regions.length > 0) {
        setRegions(
          snap.data().regions.map((region) => ({
            ...region,
            mapStateId: region.mapStateId || getStateMapIdByName(region.name),
          }))
        );
        setSelectedIndex(0);
      }
    } catch (err) {
      console.error("Error loading presence regions:", err);
      setError("Could not load presence regions from Firestore.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFootprint();
  }, []);

  const currentRegion = regions[selectedIndex] || regions[0];

  const updateCurrentRegion = (updater) => {
    setRegions((prev) =>
      prev.map((region, idx) => {
        if (idx !== selectedIndex) return region;
        return typeof updater === "function" ? updater(region) : { ...region, ...updater };
      })
    );
  };

  const handleAddState = () => {
    setError("");
    setSuccess("");

    const newState = {
      id: `state-${Date.now()}`,
      name: "",
      mapStateId: "",
      badge: "Regional Operations",
      offices: [{ role: "Regional Office", city: "City Name" }],
      branches: [],
      note: "Add operational notes for this state or region.",
      outlinePath: DEFAULT_OUTLINE,
      marker: { x: 180, y: 160 },
    };

    const updated = [...regions, newState];
    setRegions(updated);
    setSelectedIndex(updated.length - 1);
  };

  const handleRemoveState = (indexToRemove) => {
    if (regions.length <= 1) {
      setError("At least one state or region must remain.");
      return;
    }

    setError("");
    setSuccess("");

    const updated = regions.filter((_, idx) => idx !== indexToRemove);
    setRegions(updated);
    setSelectedIndex((prev) => Math.max(0, Math.min(prev, updated.length - 1)));
  };

  const handleAddBranch = (e) => {
    e.preventDefault();
    const trimmed = newBranchName.trim();
    if (!trimmed) return;

    updateCurrentRegion((region) => {
      if (region.branches.some((b) => b.toLowerCase() === trimmed.toLowerCase())) {
        return region;
      }
      return {
        ...region,
        branches: [...region.branches, trimmed],
      };
    });

    setNewBranchName("");
  };

  const handleRemoveBranch = (branchToRemove) => {
    updateCurrentRegion((region) => ({
      ...region,
      branches: region.branches.filter((b) => b !== branchToRemove),
    }));
  };

  const handleAddOffice = (e) => {
    e.preventDefault();
    const city = newOfficeCity.trim();
    const role = newOfficeRole.trim() || "Office";
    if (!city) return;

    updateCurrentRegion((region) => ({
      ...region,
      offices: [...(region.offices || []), { role, city }],
    }));

    setNewOfficeCity("");
  };

  const handleRemoveOffice = (idxToRemove) => {
    updateCurrentRegion((region) => ({
      ...region,
      offices: (region.offices || []).filter((_, idx) => idx !== idxToRemove),
    }));
  };

  const handleSaveAll = async () => {
    setError("");
    setSuccess("");

    const seenStateIds = new Set();
    for (let index = 0; index < regions.length; index += 1) {
      const region = regions[index];
      const mapStateId = region.mapStateId || getStateMapIdByName(region.name);

      if (!mapStateId) {
        setSelectedIndex(index);
        setError("Please select a State / Union Territory for every region before saving.");
        return;
      }

      if (seenStateIds.has(mapStateId)) {
        setSelectedIndex(index);
        setError("Each State / Union Territory can only be assigned to one region.");
        return;
      }

      seenStateIds.add(mapStateId);
    }

    const cleanedRegions = regions.map((r) => {
      const mapStateId = r.mapStateId || getStateMapIdByName(r.name);
      const stateName = getStateNameById(mapStateId);

      return {
        ...r,
        id: r.id || slugify(stateName || r.name),
        name: stateName || (r.name || "").trim(),
        mapStateId,
        badge: (r.badge || "").trim() || "Regional Operations",
        note: (r.note || "").trim(),
        outlinePath: (r.outlinePath || "").trim() || DEFAULT_OUTLINE,
        marker: {
          x: Number(r.marker?.x) || 180,
          y: Number(r.marker?.y) || 160,
        },
        offices: Array.isArray(r.offices) ? r.offices : [],
        branches: Array.isArray(r.branches) ? r.branches : [],
      };
    });

    setSaving(true);
    try {
      await setDoc(
        footprintDocRef,
        {
          regions: cleanedRegions,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      setRegions(cleanedRegions);
      setSuccess("States, offices, and branch places saved to Firestore.");
    } catch (err) {
      console.error("Save error:", err);
      setError("Could not save changes. Check Firebase permissions.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-xl border border-neutral-border bg-neutral-white p-12">
        <LoaderCircle className="animate-spin text-brand-gold" />
        <span className="ml-3 text-sm text-neutral-muted">
          Loading states &amp; places...
        </span>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1400px] space-y-6">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
            About Page Management
          </p>
          <h1 className="mt-2 text-3xl font-bold text-brand-charcoal">
            States &amp; Places Manager
          </h1>
          <p className="mt-1.5 text-sm text-neutral-muted">
            Add new states/regions, offices, and branch towns without touching code.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={loadFootprint}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg border border-neutral-border bg-neutral-white px-4 py-2.5 text-xs font-semibold text-neutral-muted hover:bg-brand-offwhite"
          >
            <RefreshCw size={14} />
            Reload
          </button>

          <button
            type="button"
            onClick={handleAddState}
            className="inline-flex items-center gap-2 rounded-lg bg-brand-charcoal px-4 py-2.5 text-xs font-semibold text-neutral-white transition hover:bg-brand-charcoal/90"
          >
            <Plus size={15} />
            Add State / Region
          </button>

          <button
            type="button"
            onClick={handleSaveAll}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-brand-gold px-5 py-2.5 text-xs font-bold text-brand-charcoal transition hover:bg-brand-charcoal hover:text-neutral-white disabled:opacity-60"
          >
            {saving ? <LoaderCircle size={15} className="animate-spin" /> : <Save size={15} />}
            {saving ? "Saving..." : "Save All Changes"}
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-brand-red/30 bg-brand-red/10 px-4 py-3 text-sm text-brand-red">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {success}
        </div>
      )}

      {/* STATE SELECTOR STRIP */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-neutral-border bg-neutral-white p-3">
        {regions.map((region, idx) => {
          const active = idx === selectedIndex;
          return (
            <button
              key={region.id || idx}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition ${
                active
                  ? "bg-brand-charcoal text-neutral-white"
                  : "bg-brand-offwhite text-neutral-muted hover:text-brand-charcoal"
              }`}
            >
              <MapPin size={13} className="text-brand-gold" />
              <span>{region.name || "Select a State / UT"}</span>
            </button>
          );
        })}
      </div>

      {/* EDITOR GRID */}
      {currentRegion && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* LEFT: State Info + Offices */}
          <div className="space-y-6 rounded-2xl border border-neutral-border bg-neutral-white p-6 lg:col-span-6">
            <div className="flex items-center justify-between border-b border-neutral-border pb-4">
              <h2 className="text-lg font-bold text-brand-charcoal">
                Region Details
              </h2>

              {regions.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveState(selectedIndex)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-brand-red/30 px-3 py-1.5 text-xs font-semibold text-brand-red hover:bg-brand-red/10"
                >
                  <Trash2 size={13} />
                  Remove State
                </button>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass} htmlFor="footprint-state-select">
                  State / Union Territory
                </label>
                <select
                  id="footprint-state-select"
                  value={currentRegion.mapStateId || getStateMapIdByName(currentRegion.name)}
                  onChange={(event) => {
                    const selectedState = INDIA_STATE_OPTIONS.find(
                      (state) => state.id === event.target.value
                    );
                    if (selectedState) {
                      updateCurrentRegion({
                        name: selectedState.name,
                        mapStateId: selectedState.id,
                      });
                    }
                  }}
                  className={inputClass}
                >
                  <option value="">Choose a state or union territory</option>
                  <optgroup label="States">
                    {INDIA_STATE_OPTIONS.filter((state) => state.type === "State").map((state) => {
                      const linkedElsewhere = regions.some(
                        (region, index) =>
                          index !== selectedIndex &&
                          (region.mapStateId || getStateMapIdByName(region.name)) === state.id
                      );
                      return (
                        <option key={state.id} value={state.id} disabled={linkedElsewhere}>
                          {state.name}{linkedElsewhere ? " — already added" : ""}
                        </option>
                      );
                    })}
                  </optgroup>
                  <optgroup label="Union Territories">
                    {INDIA_STATE_OPTIONS.filter((state) => state.type === "Union Territory").map((state) => {
                      const linkedElsewhere = regions.some(
                        (region, index) =>
                          index !== selectedIndex &&
                          (region.mapStateId || getStateMapIdByName(region.name)) === state.id
                      );
                      return (
                        <option key={state.id} value={state.id} disabled={linkedElsewhere}>
                          {state.name}{linkedElsewhere ? " — already added" : ""}
                        </option>
                      );
                    })}
                  </optgroup>
                </select>
                <p className="mt-1.5 text-[11px] leading-5 text-neutral-muted">
                  Select the state this region represents. Its official name and map link are filled in automatically.
                </p>
              </div>

              <div>
                <label className={labelClass}>Status Label</label>
                <input
                  type="text"
                  value={currentRegion.badge}
                  onChange={(e) => updateCurrentRegion({ badge: e.target.value })}
                  placeholder="e.g. Head & Corporate Hubs"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Regional Summary Note</label>
              <textarea
                rows={3}
                value={currentRegion.note}
                onChange={(e) => updateCurrentRegion({ note: e.target.value })}
                className={inputClass}
              />
            </div>

            {/* OFFICES LIST */}
            <div className="space-y-3 border-t border-neutral-border pt-5">
              <div className="flex items-center gap-2">
                <Building2 size={16} className="text-brand-gold" />
                <h3 className="text-sm font-bold text-brand-charcoal">
                  Key Offices ({(currentRegion.offices || []).length})
                </h3>
              </div>

              <div className="space-y-2">
                {(currentRegion.offices || []).map((office, oIdx) => (
                  <div
                    key={`${office.city}-${oIdx}`}
                    className="flex items-center justify-between rounded-xl border border-neutral-border bg-brand-offwhite px-4 py-2.5 text-sm"
                  >
                    <div>
                      <span className="text-xs font-semibold text-brand-gold">
                        {office.role}:
                      </span>{" "}
                      <span className="font-semibold text-brand-charcoal">
                        {office.city}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveOffice(oIdx)}
                      className="rounded p-1 text-neutral-muted hover:text-brand-red"
                      aria-label="Remove office"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddOffice} className="grid gap-2 pt-2 sm:grid-cols-12">
                <input
                  type="text"
                  value={newOfficeRole}
                  onChange={(e) => setNewOfficeRole(e.target.value)}
                  placeholder="Office Role (e.g. Branch Hub)"
                  className={`${inputClass} mt-0 sm:col-span-5`}
                />
                <input
                  type="text"
                  value={newOfficeCity}
                  onChange={(e) => setNewOfficeCity(e.target.value)}
                  placeholder="City name"
                  className={`${inputClass} mt-0 sm:col-span-5`}
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1 rounded-lg bg-brand-charcoal px-3 py-2.5 text-xs font-semibold text-neutral-white hover:bg-brand-charcoal/90 sm:col-span-2"
                >
                  <Plus size={14} />
                  Add
                </button>
              </form>
            </div>
          </div>

          {/* RIGHT: Branch Towns / Places + Map Outline */}
          <div className="space-y-6 rounded-2xl border border-neutral-border bg-neutral-white p-6 lg:col-span-6">
            <h2 className="border-b border-neutral-border pb-4 text-lg font-bold text-brand-charcoal">
              Branches &amp; Places in {currentRegion.name || "the selected region"}
            </h2>

            <form onSubmit={handleAddBranch} className="flex gap-2">
              <input
                type="text"
                value={newBranchName}
                onChange={(e) => setNewBranchName(e.target.value)}
                placeholder="Add new town, city, or branch location..."
                className={`${inputClass} mt-0 flex-1`}
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand-gold px-4 py-2.5 text-xs font-bold text-brand-charcoal transition hover:bg-brand-charcoal hover:text-neutral-white"
              >
                <Plus size={15} />
                Add Place
              </button>
            </form>

            <div className="flex flex-wrap gap-2">
              {(currentRegion.branches || []).length === 0 ? (
                <p className="text-xs text-neutral-muted">
                  No branch places added yet for this region.
                </p>
              ) : (
                (currentRegion.branches || []).map((place) => (
                  <span
                    key={place}
                    className="inline-flex items-center gap-2 rounded-full border border-neutral-border bg-brand-offwhite px-3.5 py-1.5 text-xs font-medium text-brand-charcoal"
                  >
                    <span>{place}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveBranch(place)}
                      className="text-neutral-muted hover:text-brand-red"
                      aria-label={`Remove ${place}`}
                    >
                      <Trash2 size={12} />
                    </button>
                  </span>
                ))
              )}
            </div>

            {/* MAP LINK STATUS */}
            <div className="rounded-xl border border-brand-gold/20 bg-brand-gold/5 p-4">
              <div className="flex items-start gap-2.5">
                <MapPin size={17} className="mt-0.5 shrink-0 text-brand-gold" />
                <div>
                  <p className="text-xs font-bold text-brand-charcoal">India map connection</p>
                  <p className="mt-1 text-xs leading-5 text-neutral-muted">
                    {currentRegion.mapStateId || getStateMapIdByName(currentRegion.name)
                      ? `${getStateNameById(currentRegion.mapStateId || getStateMapIdByName(currentRegion.name))} is linked to the public interactive India map.`
                      : "Choose a State / Union Territory in Region Details to link this entry to the public India map."}
                  </p>
                  <p className="mt-1 text-[11px] leading-5 text-neutral-muted">
                    State boundaries and map positions are handled automatically. No image or coordinate editing is required.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BusinessFootprintManager;