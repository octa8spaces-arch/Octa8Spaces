import React, { useEffect, useState } from "react";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import {
  Save,
  RefreshCw,
  LoaderCircle,
  ImagePlus,
  X,
  Plus,
  Trash2,
} from "lucide-react";

import { db } from "../../firebase/firebase";
import {
  uploadHeroImage,
  getOptimizedImageUrl,
} from "../../config/cloudinary";
import { DEFAULT_VISION_MISSION } from "../../components/about/VisionCollaborationSection";

const visionMissionRef = doc(db, "aboutPage", "visionMission");

const inputClass =
  "mt-1.5 w-full rounded-lg border border-neutral-border bg-neutral-white px-3.5 py-2.5 text-sm text-brand-charcoal outline-none transition placeholder:text-neutral-muted/70 focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/15";

const labelClass =
  "block text-xs font-semibold uppercase tracking-wider text-brand-charcoal";

const VisionMissionManager = () => {
  const [form, setForm] = useState(DEFAULT_VISION_MISSION);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingField, setUploadingField] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const snap = await getDoc(visionMissionRef);
      if (snap.exists()) {
        const data = snap.data();
        setForm({
          ...DEFAULT_VISION_MISSION,
          ...data,
          pillars:
            Array.isArray(data.pillars) && data.pillars.length > 0
              ? data.pillars
              : DEFAULT_VISION_MISSION.pillars,
        });
      }
    } catch (err) {
      console.error("VisionMissionManager load error:", err);
      setError("Could not load Vision & Mission content from Firestore.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = async (event, targetField) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setError("");
    setSuccess("");

    const allowed = ["image/jpeg", "image/png", "image/webp", "image/avif"];
    if (!allowed.includes(file.type)) {
      setError("Please choose a JPG, PNG, WEBP, or AVIF image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be under 5 MB.");
      return;
    }

    setUploadingField(targetField);
    try {
      const uploaded = await uploadHeroImage(file);
      updateField(targetField, uploaded.url);
      setSuccess("Image uploaded to Cloudinary.");
    } catch (err) {
      console.error("Image upload failed:", err);
      setError(err.message || "Could not upload image.");
    } finally {
      setUploadingField("");
    }
  };

  const updatePillar = (index, field, value) => {
    setForm((prev) => ({
      ...prev,
      pillars: prev.pillars.map((p, idx) =>
        idx === index ? { ...p, [field]: value } : p
      ),
    }));
  };

  const addPillar = () => {
    setForm((prev) => ({
      ...prev,
      pillars: [
        ...prev.pillars,
        {
          id: `pillar-${Date.now()}`,
          tag: "Focus Area",
          title: "New Focus Pillar",
          highlight: "Key highlight",
          detail: "Short description of this focus area.",
        },
      ],
    }));
  };

  const removePillar = (index) => {
    if (form.pillars.length <= 1) {
      setError("Keep at least one interactive focus area.");
      return;
    }
    setForm((prev) => ({
      ...prev,
      pillars: prev.pillars.filter((_, idx) => idx !== index),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (uploadingField) {
      setError("Please wait for the active image upload to finish.");
      return;
    }

    setSaving(true);
    try {
      await setDoc(
        visionMissionRef,
        {
          eyebrow: (form.eyebrow || "").trim(),
          visionTitle: (form.visionTitle || "").trim(),
          visionSummary: (form.visionSummary || "").trim(),
          visionImageUrl: form.visionImageUrl || "",
          missionTitle: (form.missionTitle || "").trim(),
          missionSummary: (form.missionSummary || "").trim(),
          missionImageUrl: form.missionImageUrl || "",
          pillars: form.pillars,
          ctaLabel: (form.ctaLabel || "Start an Enquiry").trim(),
          ctaLink: (form.ctaLink || "/contact").trim(),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      setSuccess("Vision & Mission saved to Firestore.");
    } catch (err) {
      console.error("VisionMissionManager save error:", err);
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
          Loading Vision &amp; Mission settings...
        </span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="mx-auto max-w-[1400px] space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
            About Page Management
          </p>
          <h1 className="mt-2 font-heading text-3xl font-bold text-brand-charcoal">
            Vision &amp; Mission Manager
          </h1>
          <p className="mt-1.5 text-sm text-neutral-muted">
            Edit Vision/Mission statements, background images, and interactive focus areas.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={loadData}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg border border-neutral-border bg-neutral-white px-4 py-2.5 text-xs font-semibold text-neutral-muted hover:bg-brand-offwhite"
          >
            <RefreshCw size={14} />
            Reload
          </button>

          <button
            type="submit"
            disabled={saving || Boolean(uploadingField)}
            className="inline-flex items-center gap-2 rounded-lg bg-brand-gold px-5 py-2.5 text-xs font-bold text-brand-charcoal transition hover:bg-brand-charcoal hover:text-neutral-white disabled:opacity-60"
          >
            {saving ? (
              <LoaderCircle size={15} className="animate-spin" />
            ) : (
              <Save size={15} />
            )}
            {saving ? "Saving..." : "Save Changes"}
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

      {/* VISION & MISSION CARDS */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* VISION */}
        <div className="space-y-4 rounded-2xl border border-neutral-border bg-neutral-white p-6">
          <h2 className="font-heading text-lg font-bold text-brand-charcoal">
            Vision Tab
          </h2>

          <div>
            <label className={labelClass}>Vision Image</label>
            <div className="mt-1.5 overflow-hidden rounded-xl border border-dashed border-neutral-border bg-brand-offwhite">
              {form.visionImageUrl ? (
                <div className="relative h-40">
                  <img
                    src={getOptimizedImageUrl(form.visionImageUrl, 900)}
                    alt="Vision preview"
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => updateField("visionImageUrl", "")}
                    className="absolute right-2.5 top-2.5 rounded-full bg-brand-charcoal/80 p-1.5 text-neutral-white hover:bg-brand-red"
                    aria-label="Remove vision image"
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <label className="flex h-36 cursor-pointer flex-col items-center justify-center text-center">
                  {uploadingField === "visionImageUrl" ? (
                    <LoaderCircle className="animate-spin text-brand-gold" />
                  ) : (
                    <ImagePlus className="text-brand-gold" />
                  )}
                  <span className="mt-2 text-xs font-semibold text-brand-charcoal">
                    {uploadingField === "visionImageUrl"
                      ? "Uploading..."
                      : "Upload Vision Image"}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    onChange={(e) => handleImageUpload(e, "visionImageUrl")}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          <div>
            <label className={labelClass}>Vision Statement</label>
            <textarea
              rows={2}
              value={form.visionTitle}
              onChange={(e) => updateField("visionTitle", e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Vision Summary</label>
            <textarea
              rows={3}
              value={form.visionSummary}
              onChange={(e) => updateField("visionSummary", e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        {/* MISSION */}
        <div className="space-y-4 rounded-2xl border border-neutral-border bg-neutral-white p-6">
          <h2 className="font-heading text-lg font-bold text-brand-charcoal">
            Mission Tab
          </h2>

          <div>
            <label className={labelClass}>Mission Image</label>
            <div className="mt-1.5 overflow-hidden rounded-xl border border-dashed border-neutral-border bg-brand-offwhite">
              {form.missionImageUrl ? (
                <div className="relative h-40">
                  <img
                    src={getOptimizedImageUrl(form.missionImageUrl, 900)}
                    alt="Mission preview"
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => updateField("missionImageUrl", "")}
                    className="absolute right-2.5 top-2.5 rounded-full bg-brand-charcoal/80 p-1.5 text-neutral-white hover:bg-brand-red"
                    aria-label="Remove mission image"
                  >
                    <X size={14} />
                  </button>
                </div>
              ) : (
                <label className="flex h-36 cursor-pointer flex-col items-center justify-center text-center">
                  {uploadingField === "missionImageUrl" ? (
                    <LoaderCircle className="animate-spin text-brand-gold" />
                  ) : (
                    <ImagePlus className="text-brand-gold" />
                  )}
                  <span className="mt-2 text-xs font-semibold text-brand-charcoal">
                    {uploadingField === "missionImageUrl"
                      ? "Uploading..."
                      : "Upload Mission Image"}
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    onChange={(e) => handleImageUpload(e, "missionImageUrl")}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          <div>
            <label className={labelClass}>Mission Statement</label>
            <textarea
              rows={2}
              value={form.missionTitle}
              onChange={(e) => updateField("missionTitle", e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>Mission Summary</label>
            <textarea
              rows={3}
              value={form.missionSummary}
              onChange={(e) => updateField("missionSummary", e.target.value)}
              className={inputClass}
            />
          </div>
        </div>
      </div>

      {/* INTERACTIVE FOCUS AREAS */}
      <div className="space-y-4 rounded-2xl border border-neutral-border bg-neutral-white p-6">
        <div className="flex items-center justify-between border-b border-neutral-border pb-4">
          <div>
            <h2 className="font-heading text-lg font-bold text-brand-charcoal">
              Interactive Focus Areas
            </h2>
            <p className="text-xs text-neutral-muted">
              Visitors click these tabs to inspect each focus point.
            </p>
          </div>
          <button
            type="button"
            onClick={addPillar}
            className="inline-flex items-center gap-1.5 rounded-lg bg-brand-charcoal px-3.5 py-2 text-xs font-semibold text-neutral-white hover:bg-brand-charcoal/90"
          >
            <Plus size={14} />
            Add Focus Area
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {form.pillars.map((pillar, idx) => (
            <div
              key={pillar.id || idx}
              className="space-y-3 rounded-xl border border-neutral-border bg-brand-offwhite p-4"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-brand-gold">
                  Focus 0{idx + 1}
                </span>
                {form.pillars.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removePillar(idx)}
                    className="rounded p-1 text-neutral-muted hover:text-brand-red"
                    aria-label="Remove focus area"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Short Tag</label>
                  <input
                    type="text"
                    value={pillar.tag}
                    onChange={(e) => updatePillar(idx, "tag", e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Highlight Line</label>
                  <input
                    type="text"
                    value={pillar.highlight}
                    onChange={(e) =>
                      updatePillar(idx, "highlight", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Title</label>
                <input
                  type="text"
                  value={pillar.title}
                  onChange={(e) => updatePillar(idx, "title", e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Description</label>
                <textarea
                  rows={2}
                  value={pillar.detail}
                  onChange={(e) => updatePillar(idx, "detail", e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </form>
  );
};

export default VisionMissionManager;