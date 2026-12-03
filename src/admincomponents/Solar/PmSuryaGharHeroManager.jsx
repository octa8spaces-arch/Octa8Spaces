import React, { useEffect, useState } from "react";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import {
  ImagePlus,
  Save,
  X,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import { db } from "../../firebase/firebase";
import {
  uploadHeroImage,
  getOptimizedImageUrl,
} from "../../config/cloudinary";

const pmSuryaGharHeroRef = doc(db, "pmSuryaGharPage", "hero");

const INITIAL_FORM = {
  eyebrow: "SOLAR SOLUTIONS · PM SURYA GHAR: MUFT BIJLI YOJANA",
  badgeText: "Scheme Window: Active Through 31 March 2027",
  title: "Up to ₹78,000 Subsidy.",
  highlight: "Guided End to End.",
  description:
    "Structured portal registration, DCR-compliant rooftop installation, and DISCOM net-metering support across Telangana, Andhra Pradesh, and Puducherry—backed by 180+ assisted subsidy beneficiaries.",
  imageUrl: "",
  imagePublicId: "",
  isActive: true,
};

const inputClass =
  "mt-2 w-full rounded-lg border border-neutral-border bg-neutral-white px-4 py-3 text-sm text-brand-charcoal outline-none transition placeholder:text-neutral-muted/70 focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/15";

const labelClass = "block text-sm font-semibold text-brand-charcoal";

const PmSuryaGharHeroManager = () => {
  const [form, setForm] = useState(INITIAL_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadHero = async () => {
    setLoading(true);
    setError("");

    try {
      const snap = await getDoc(pmSuryaGharHeroRef);
      if (snap.exists()) {
        setForm({
          ...INITIAL_FORM,
          ...snap.data(),
        });
      }
    } catch (err) {
      console.error("PM Surya Ghar hero load error:", err);
      setError("Could not load PM Surya Ghar Hero settings from Firestore.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHero();
  }, []);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setError("");
    setSuccess("");

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/avif",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPG, PNG, WEBP, or AVIF image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      return;
    }

    setUploading(true);

    try {
      const uploaded = await uploadHeroImage(file);
      setForm((prev) => ({
        ...prev,
        imageUrl: uploaded.url,
        imagePublicId: uploaded.publicId || "",
      }));
      setSuccess("PM Surya Ghar hero image uploaded.");
    } catch (err) {
      console.error("PM Surya Ghar hero image upload error:", err);
      setError(err.message || "Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.title.trim()) {
      setError("Please enter a main heading.");
      return;
    }

    if (!form.description.trim()) {
      setError("Please enter a short description.");
      return;
    }

    if (uploading) {
      setError("Please wait for the image upload to finish.");
      return;
    }

    setSaving(true);

    try {
      await setDoc(
        pmSuryaGharHeroRef,
        {
          eyebrow: form.eyebrow.trim(),
          badgeText: form.badgeText.trim(),
          title: form.title.trim(),
          highlight: form.highlight.trim(),
          description: form.description.trim(),
          imageUrl: form.imageUrl,
          imagePublicId: form.imagePublicId || "",
          isActive: Boolean(form.isActive),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      setSuccess("PM Surya Ghar Hero saved to Firestore.");
    } catch (err) {
      console.error("PM Surya Ghar hero save error:", err);
      setError("Could not save PM Surya Ghar Hero settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-xl border border-neutral-border bg-neutral-white p-12">
        <LoaderCircle className="animate-spin text-brand-gold" />
        <span className="ml-3 text-sm text-neutral-muted">
          Loading PM Surya Ghar Hero settings...
        </span>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1400px] space-y-6">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-gold">
            Solar Page Management
          </p>
          <h1 className="mt-2 font-heading text-3xl font-bold text-brand-charcoal">
            PM Surya Ghar Hero Manager
          </h1>
          <p className="mt-2 text-sm text-neutral-muted">
            Edit the PM Surya Ghar hero headline, scheme window badge, description, and background image.
          </p>
        </div>

        <button
          type="button"
          onClick={loadHero}
          disabled={loading || saving}
          className="inline-flex items-center gap-2 rounded-lg border border-neutral-border bg-neutral-white px-4 py-2.5 text-xs font-semibold text-neutral-muted transition hover:bg-brand-offwhite hover:text-brand-charcoal"
        >
          <RefreshCw size={14} />
          Reload
        </button>
      </div>

      {/* ALERTS */}
      {error && (
        <div className="rounded-lg border border-brand-red/30 bg-brand-red/10 px-4 py-3 text-sm text-brand-red">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-neutral-border bg-brand-offwhite px-4 py-3 text-sm font-medium text-brand-charcoal">
          {success}
        </div>
      )}

      {/* FORM + PREVIEW */}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.9fr)]">
        <form
          onSubmit={handleSave}
          className="space-y-5 rounded-xl border border-neutral-border bg-neutral-white p-5 sm:p-7"
        >
          {/* BACKGROUND IMAGE */}
          <div>
            <label className={labelClass}>Hero Background Image</label>

            <div className="mt-2 overflow-hidden rounded-xl border border-dashed border-neutral-border bg-brand-offwhite">
              {form.imageUrl ? (
                <div className="relative">
                  <img
                    src={getOptimizedImageUrl(form.imageUrl, 1000)}
                    alt="PM Surya Ghar hero preview"
                    className="h-48 w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      updateField("imageUrl", "");
                      updateField("imagePublicId", "");
                    }}
                    className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-brand-charcoal/85 text-neutral-white transition hover:bg-brand-red"
                    aria-label="Remove image"
                  >
                    <X size={15} />
                  </button>
                </div>
              ) : (
                <label className="flex min-h-40 cursor-pointer flex-col items-center justify-center px-5 py-6 text-center">
                  {uploading ? (
                    <LoaderCircle
                      size={28}
                      className="animate-spin text-brand-gold"
                    />
                  ) : (
                    <ImagePlus size={30} className="text-brand-gold" />
                  )}
                  <span className="mt-2 text-sm font-semibold text-brand-charcoal">
                    {uploading
                      ? "Uploading..."
                      : "Upload PM Surya Ghar hero image"}
                  </span>
                  <span className="mt-1 text-xs text-neutral-muted">
                    JPG, PNG, WEBP, or AVIF · Max 5 MB
                  </span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    onChange={handleImageUpload}
                    disabled={uploading}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          {/* FIELDS */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Eyebrow Label</label>
              <input
                type="text"
                value={form.eyebrow}
                onChange={(e) => updateField("eyebrow", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Scheme Window Badge</label>
              <input
                type="text"
                value={form.badgeText}
                onChange={(e) => updateField("badgeText", e.target.value)}
                placeholder="e.g. Scheme Window: Active Through 31 March 2027"
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Main Heading</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => updateField("title", e.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Gold Highlight</label>
              <input
                type="text"
                value={form.highlight}
                onChange={(e) => updateField("highlight", e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Description</label>
            <textarea
              required
              rows={3}
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              className={inputClass}
            />
          </div>

          <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-neutral-border bg-brand-offwhite px-4 py-3">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => updateField("isActive", e.target.checked)}
              className="h-4 w-4 accent-brand-gold"
            />
            <span className="text-sm font-semibold text-brand-charcoal">
              Show dynamic Firestore content on PM Surya Ghar page
            </span>
          </label>

          <button
            type="submit"
            disabled={saving || uploading}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-brand-gold px-6 py-3 text-sm font-bold text-brand-charcoal transition hover:bg-brand-charcoal hover:text-neutral-white disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>

        {/* LIVE PREVIEW */}
        <div className="space-y-3 xl:sticky xl:top-6">
          <h2 className="font-heading text-lg font-semibold text-brand-charcoal">
            Live Preview
          </h2>
          <div className="relative overflow-hidden rounded-2xl border border-neutral-border bg-brand-charcoal p-6 text-neutral-white">
            {form.imageUrl && (
              <img
                src={getOptimizedImageUrl(form.imageUrl, 900)}
                alt=""
                className="absolute inset-0 h-full w-full object-cover opacity-35"
              />
            )}
            <div className="relative">
              {form.badgeText && (
                <span className="inline-block rounded-full border border-brand-gold/40 bg-brand-charcoal/80 px-3 py-1 text-[11px] font-semibold text-brand-gold">
                  {form.badgeText}
                </span>
              )}
              <p className="mt-3 text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
                {form.eyebrow || "SOLAR SOLUTIONS · PM SURYA GHAR"}
              </p>
              <h3 className="mt-2 font-heading text-2xl font-bold leading-tight text-neutral-white">
                {form.title || "Main Heading"}{" "}
                {form.highlight && (
                  <span className="text-brand-gold">{form.highlight}</span>
                )}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-neutral-border/85">
                {form.description || "Short description goes here."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PmSuryaGharHeroManager;