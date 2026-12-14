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

const interiorsHeroRef = doc(db, "interiorsPage", "hero");

const INITIAL_FORM = {
  eyebrow: "OCTA8 SPACES · INTERIOR DESIGN",
  title: "Interiors shaped around",
  highlight: "the way you live.",
  description:
    "Thoughtful residential and commercial interiors, planned around your routines, your taste, and the way each space needs to work.",
  imageUrl: "",
  imagePublicId: "",
  primaryCtaLabel: "Plan Your Space",
  secondaryCtaLabel: "Explore Our Approach",
  isActive: true,
};

const inputClass =
  "mt-2 w-full rounded-lg border border-neutral-border bg-neutral-white px-4 py-3 text-sm text-brand-charcoal outline-none transition placeholder:text-neutral-muted/70 focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/15";

const labelClass = "block text-sm font-semibold text-brand-charcoal";

const InteriorsHeroManager = () => {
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
      const snapshot = await getDoc(interiorsHeroRef);
      if (snapshot.exists()) {
        setForm({
          ...INITIAL_FORM,
          ...snapshot.data(),
        });
      } else {
        setForm(INITIAL_FORM);
      }
    } catch (loadError) {
      console.error("Interiors hero load error:", loadError);
      setError("Could not load Interiors Hero settings from Firestore.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHero();
    // The manager reads one fixed Firestore document on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateField = (field, value) => {
    setForm((previous) => ({ ...previous, [field]: value }));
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
      setForm((previous) => ({
        ...previous,
        imageUrl: uploaded.url,
        imagePublicId: uploaded.publicId || "",
      }));
      setSuccess("Interiors hero image uploaded. Save changes to publish it.");
    } catch (uploadError) {
      console.error("Interiors hero image upload error:", uploadError);
      setError(uploadError.message || "Image upload failed.");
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
        interiorsHeroRef,
        {
          eyebrow: form.eyebrow.trim(),
          title: form.title.trim(),
          highlight: form.highlight.trim(),
          description: form.description.trim(),
          imageUrl: form.imageUrl,
          imagePublicId: form.imagePublicId || "",
          primaryCtaLabel: form.primaryCtaLabel.trim() || "Plan Your Space",
          secondaryCtaLabel: form.secondaryCtaLabel.trim() || "Explore Our Approach",
          isActive: Boolean(form.isActive),
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      setSuccess("Interiors Hero saved to Firestore.");
    } catch (saveError) {
      console.error("Interiors hero save error:", saveError);
      setError("Could not save Interiors Hero settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-xl border border-neutral-border bg-neutral-white p-12">
        <LoaderCircle className="animate-spin text-brand-gold" />
        <span className="ml-3 text-sm text-neutral-muted">
          Loading Interiors Hero settings...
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
            Interiors Page Management
          </p>
          <h1 className="mt-2 font-heading text-3xl font-bold text-brand-charcoal">
            Interiors Hero Manager
          </h1>
          <p className="mt-2 text-sm text-neutral-muted">
            Edit the hero heading, supporting text, call-to-action labels and feature image.
          </p>
        </div>

        <button
          type="button"
          onClick={loadHero}
          disabled={loading || saving || uploading}
          className="inline-flex items-center gap-2 rounded-lg border border-neutral-border bg-neutral-white px-4 py-2.5 text-xs font-semibold text-neutral-muted transition hover:bg-brand-offwhite hover:text-brand-charcoal disabled:cursor-not-allowed disabled:opacity-60"
        >
          <RefreshCw size={14} />
          Reload
        </button>
      </div>

      {/* ALERTS */}
      {error && (
        <div role="alert" className="rounded-lg border border-brand-red/30 bg-brand-red/10 px-4 py-3 text-sm text-brand-red">
          {error}
        </div>
      )}

      {success && (
        <div role="status" className="rounded-lg border border-neutral-border bg-brand-offwhite px-4 py-3 text-sm font-medium text-brand-charcoal">
          {success}
        </div>
      )}

      {/* FORM + LIVE PREVIEW */}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.9fr)]">
        <form
          onSubmit={handleSave}
          className="space-y-5 rounded-xl border border-neutral-border bg-neutral-white p-5 sm:p-7"
        >
          {/* BACKGROUND IMAGE */}
          <div>
            <label className={labelClass}>Hero Feature Image</label>
            <p className="mt-1 text-xs leading-5 text-neutral-muted">
              Choose a wide, high-quality interior photograph. Landscape images work best.
            </p>

            <div className="mt-2 overflow-hidden rounded-xl border border-dashed border-neutral-border bg-brand-offwhite">
              {form.imageUrl ? (
                <div className="relative">
                  <img
                    src={getOptimizedImageUrl(form.imageUrl, 1100)}
                    alt="Interiors hero preview"
                    className="h-52 w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      updateField("imageUrl", "");
                      updateField("imagePublicId", "");
                    }}
                    className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-brand-charcoal/85 text-neutral-white transition hover:bg-brand-red"
                    aria-label="Remove hero image"
                  >
                    <X size={15} />
                  </button>
                </div>
              ) : (
                <label className="flex min-h-40 cursor-pointer flex-col items-center justify-center px-5 py-6 text-center">
                  {uploading ? (
                    <LoaderCircle size={28} className="animate-spin text-brand-gold" />
                  ) : (
                    <ImagePlus size={30} className="text-brand-gold" />
                  )}
                  <span className="mt-2 text-sm font-semibold text-brand-charcoal">
                    {uploading ? "Uploading..." : "Upload interiors hero image"}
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

            {form.imageUrl && (
              <label className="mt-3 inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-brand-gold hover:text-brand-charcoal">
                <ImagePlus size={14} />
                Replace image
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

          {/* TEXT FIELDS */}
          <div>
            <label className={labelClass}>Eyebrow Label</label>
            <input
              type="text"
              value={form.eyebrow}
              onChange={(event) => updateField("eyebrow", event.target.value)}
              className={inputClass}
              placeholder="OCTA8 SPACES · INTERIOR DESIGN"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Main Heading</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(event) => updateField("title", event.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Gold Highlight</label>
              <input
                type="text"
                value={form.highlight}
                onChange={(event) => updateField("highlight", event.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Description</label>
            <textarea
              required
              rows={4}
              value={form.description}
              onChange={(event) => updateField("description", event.target.value)}
              className={inputClass}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelClass}>Primary Button Label</label>
              <input
                type="text"
                value={form.primaryCtaLabel}
                onChange={(event) => updateField("primaryCtaLabel", event.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Secondary Button Label</label>
              <input
                type="text"
                value={form.secondaryCtaLabel}
                onChange={(event) => updateField("secondaryCtaLabel", event.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          {/* ACTIVE STATUS */}
          <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-neutral-border bg-brand-offwhite px-4 py-3">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(event) => updateField("isActive", event.target.checked)}
              className="h-4 w-4 accent-brand-gold"
            />
            <span className="text-sm font-semibold text-brand-charcoal">
              Show dynamic Firestore content on Interiors page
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

          <div className="overflow-hidden rounded-2xl border border-neutral-border bg-brand-offwhite p-4">
            <div className="grid gap-3 sm:grid-cols-[0.9fr_1.1fr] xl:grid-cols-1">
              <div className="flex flex-col justify-center py-3">
                <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-brand-gold">
                  {form.eyebrow || "INTERIOR DESIGN"}
                </p>
                <h3 className="mt-3 font-heading text-xl font-semibold leading-tight text-brand-charcoal">
                  {form.title || "Main heading"}{" "}
                  <span className="text-brand-gold">
                    {form.highlight || "Gold highlight"}
                  </span>
                </h3>
                <p className="mt-3 text-xs leading-5 text-neutral-muted">
                  {form.description || "Your hero description will appear here."}
                </p>
                <span className="mt-4 inline-flex w-fit rounded-full bg-brand-charcoal px-4 py-2 text-[10px] font-semibold text-neutral-white">
                  {form.primaryCtaLabel || "Plan Your Space"}
                </span>
              </div>

              <div className="relative min-h-44 overflow-hidden rounded-xl bg-brand-charcoal">
                {form.imageUrl ? (
                  <img
                    src={getOptimizedImageUrl(form.imageUrl, 800)}
                    alt=""
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-brand-charcoal to-brand-gold/40 text-sm text-neutral-white/70">
                    Upload a hero image
                  </div>
                )}
              </div>
            </div>
          </div>
          <p className="text-xs leading-5 text-neutral-muted">
            Preview is a compact representation. The published page uses the full responsive hero layout.
          </p>
        </div>
      </div>
    </div>
  );
};

export default InteriorsHeroManager;
