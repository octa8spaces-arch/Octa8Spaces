
import React, { useEffect, useState } from "react";

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";

import {
  ImagePlus,
  Save,
  X,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  LoaderCircle,
  Plus,
  RefreshCw,
  ExternalLink,
} from "lucide-react";

import { db } from "../../firebase/firebase";
import {
  uploadHeroImage,
  getOptimizedImageUrl,
} from "../../config/cloudinary";

const heroCollection = collection(db, "heroSlides");

const EMPTY_FORM = {
  eyebrow: "SOLAR ENERGY SOLUTIONS",
  title: "",
  highlight: "",
  description: "",
  imageUrl: "",
  imagePublicId: "",
  primaryButtonText: "Explore Solutions",
  primaryButtonLink: "/solar",
  secondaryButtonText: "Contact Us",
  secondaryButtonLink: "/contact",
  sortOrder: 1,
  isActive: true,
};

const inputClass =
  "mt-2 w-full rounded-lg border border-[#E8E1DA] bg-white px-4 py-3 text-sm text-[#1B1719] outline-none transition placeholder:text-[#A49B97] focus:border-[#CB8E35] focus:ring-2 focus:ring-[#CB8E35]/15";

const labelClass =
  "block text-sm font-semibold text-[#1B1719]";

const HeroSectionManager = () => {
  const [slides, setSlides] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Load all slides from Firestore.
  const loadSlides = async () => {
    setLoading(true);
    setError("");

    try {
      const snapshot = await getDocs(heroCollection);

      const items = snapshot.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      }));

      items.sort(
        (a, b) =>
          Number(a.sortOrder || 0) - Number(b.sortOrder || 0)
      );

      setSlides(items);
    } catch (err) {
      console.error("Hero slides loading error:", err);
      setError(
        "Could not load hero slides. Please check Firebase access and try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSlides();
  }, []);

  // Update a single form field.
  const updateField = (field, value) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  // Upload a selected image to the Hero folder in Cloudinary.
  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];

    // Allow selecting the same file again later.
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
      setError("Please select a JPG, PNG, WEBP or AVIF image.");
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
        imagePublicId: uploaded.publicId,
      }));

      setSuccess("Hero image uploaded successfully.");
    } catch (err) {
      console.error("Hero image upload error:", err);
      setError(err.message || "Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  // Prepare a new slide.
  const handleNewSlide = () => {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      sortOrder: slides.length + 1,
    });
    setError("");
    setSuccess("");
  };

  // Load an existing slide into the form.
  const handleEdit = (slide) => {
    setEditingId(slide.id);

    setForm({
      ...EMPTY_FORM,
      ...slide,
      sortOrder: Number(slide.sortOrder || 1),
    });

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  // Save a new slide or update an existing one.
  const handleSave = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!form.title.trim()) {
      setError("Please enter a slide heading.");
      return;
    }

    if (!form.description.trim()) {
      setError("Please enter a slide description.");
      return;
    }

    if (!form.imageUrl) {
      setError("Please upload a background image.");
      return;
    }

    if (uploading) {
      setError("Please wait for the image upload to finish.");
      return;
    }

    const payload = {
      eyebrow: form.eyebrow.trim(),
      title: form.title.trim(),
      highlight: form.highlight.trim(),
      description: form.description.trim(),

      imageUrl: form.imageUrl,
      imagePublicId: form.imagePublicId || "",

      primaryButtonText: form.primaryButtonText.trim(),
      primaryButtonLink: form.primaryButtonLink.trim(),

      secondaryButtonText: form.secondaryButtonText.trim(),
      secondaryButtonLink: form.secondaryButtonLink.trim(),

      sortOrder: Math.max(1, Number(form.sortOrder) || 1),
      isActive: Boolean(form.isActive),

      updatedAt: serverTimestamp(),
    };

    setSaving(true);

    try {
      if (editingId) {
        await updateDoc(
          doc(db, "heroSlides", editingId),
          payload
        );

        setSuccess("Hero slide updated successfully.");
      } else {
        await addDoc(heroCollection, {
          ...payload,
          createdAt: serverTimestamp(),
        });

        setSuccess("New hero slide created successfully.");
      }

      setEditingId(null);
      setForm({
        ...EMPTY_FORM,
        sortOrder: slides.length + 2,
      });

      await loadSlides();
    } catch (err) {
      console.error("Hero slide save error:", err);
      setError(
        "Could not save the slide. Check your Firebase login and security rules."
      );
    } finally {
      setSaving(false);
    }
  };

  // Enable or disable a slide without deleting it.
  const handleToggleActive = async (slide) => {
    setError("");
    setSuccess("");

    try {
      await updateDoc(doc(db, "heroSlides", slide.id), {
        isActive: !slide.isActive,
        updatedAt: serverTimestamp(),
      });

      setSuccess(
        slide.isActive
          ? "Slide deactivated."
          : "Slide activated."
      );

      await loadSlides();
    } catch (err) {
      console.error("Slide status update error:", err);
      setError("Could not update slide status.");
    }
  };

  // Delete a slide document from Firestore.
  const handleDelete = async (slide) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this hero slide?"
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    try {
      await deleteDoc(doc(db, "heroSlides", slide.id));

      if (editingId === slide.id) {
        handleNewSlide();
      }

      setSuccess("Hero slide deleted from Firebase.");
      await loadSlides();
    } catch (err) {
      console.error("Slide deletion error:", err);
      setError("Could not delete this slide.");
    }
  };

  const handleCancel = () => {
    handleNewSlide();
  };

  return (
    <div className="mx-auto max-w-[1400px] space-y-7">

      {/* PAGE HEADING */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#CB8E35]">
            Homepage Management
          </p>

          <h1 className="mt-2 font-heading text-3xl font-bold text-[#1B1719]">
            Hero Section
          </h1>

          <p className="mt-2 text-sm text-[#71696A]">
            Manage homepage slideshow images, content and buttons.
          </p>
        </div>

        <button
          type="button"
          onClick={handleNewSlide}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1B1719] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#342B2E]"
        >
          <Plus size={17} />
          Add New Slide
        </button>
      </div>

      {/* STATUS MESSAGES */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          {success}
        </div>
      )}

      {/* EDITOR AND PREVIEW */}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.5fr)_minmax(320px,0.8fr)]">

        {/* FORM */}
        <form
          onSubmit={handleSave}
          className="space-y-6 rounded-xl border border-[#E8E1DA] bg-white p-5 sm:p-7"
        >
          <div className="flex items-center justify-between border-b border-[#E8E1DA] pb-4">
            <div>
              <h2 className="font-heading text-xl font-semibold text-[#1B1719]">
                {editingId ? "Edit Hero Slide" : "Create Hero Slide"}
              </h2>

              <p className="mt-1 text-xs text-[#71696A]">
                Enter the content displayed on the homepage.
              </p>
            </div>

            {editingId && (
              <span className="rounded-full bg-[#CB8E35]/15 px-3 py-1 text-[10px] font-semibold uppercase tracking-wide text-[#93601F]">
                Editing
              </span>
            )}
          </div>

          {/* IMAGE UPLOAD */}
          <div>
            <label className={labelClass}>
              Background Image
            </label>

            <div className="mt-2 overflow-hidden rounded-xl border border-dashed border-[#D8C9B6] bg-[#F7F6F3]">
              {form.imageUrl ? (
                <div className="relative">
                  <img
                    src={getOptimizedImageUrl(form.imageUrl, 1200)}
                    alt="Hero slide preview"
                    className="h-56 w-full object-cover"
                  />

                  <button
                    type="button"
                    onClick={() =>
                      updateField("imageUrl", "")
                    }
                    className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#1B1719]/80 text-white transition hover:bg-red-600"
                    aria-label="Remove selected image"
                  >
                    <X size={17} />
                  </button>
                </div>
              ) : (
                <label className="flex min-h-48 cursor-pointer flex-col items-center justify-center px-5 py-8 text-center">
                  {uploading ? (
                    <LoaderCircle
                      size={32}
                      className="animate-spin text-[#CB8E35]"
                    />
                  ) : (
                    <ImagePlus size={34} className="text-[#CB8E35]" />
                  )}

                  <span className="mt-3 text-sm font-semibold text-[#1B1719]">
                    {uploading
                      ? "Uploading image..."
                      : "Click to upload a hero image"}
                  </span>

                  <span className="mt-1 text-xs text-[#71696A]">
                    JPG, PNG, WEBP or AVIF · Maximum 5 MB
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

              {form.imageUrl && (
                <label className="flex cursor-pointer items-center justify-center gap-2 border-t border-[#E8E1DA] px-4 py-3 text-sm font-semibold text-[#94601E] hover:bg-[#CB8E35]/10">
                  <ImagePlus size={17} />
                  {uploading ? "Uploading..." : "Change Image"}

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

          {/* TEXT CONTENT */}
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className={labelClass}>
                Small Label / Eyebrow
              </label>

              <input
                type="text"
                value={form.eyebrow}
                onChange={(event) =>
                  updateField("eyebrow", event.target.value)
                }
                placeholder="SOLAR ENERGY SOLUTIONS"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                Main Heading
              </label>

              <input
                type="text"
                required
                value={form.title}
                onChange={(event) =>
                  updateField("title", event.target.value)
                }
                placeholder="Powering a"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>
                Highlight Heading
              </label>

              <input
                type="text"
                value={form.highlight}
                onChange={(event) =>
                  updateField("highlight", event.target.value)
                }
                placeholder="Brighter Tomorrow."
                className={inputClass}
              />
            </div>

            <div className="sm:col-span-2">
              <label className={labelClass}>
                Description
              </label>

              <textarea
                required
                rows={4}
                value={form.description}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
                placeholder="Write a short description for this slide..."
                className={inputClass}
              />
            </div>
          </div>

          {/* PRIMARY BUTTON */}
          <div className="space-y-4 rounded-xl bg-[#F7F6F3] p-4">
            <h3 className="font-heading text-base font-semibold text-[#1B1719]">
              Primary Button
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Button Text</label>

                <input
                  type="text"
                  value={form.primaryButtonText}
                  onChange={(event) =>
                    updateField("primaryButtonText", event.target.value)
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Button Link</label>

                <input
                  type="text"
                  value={form.primaryButtonLink}
                  onChange={(event) =>
                    updateField("primaryButtonLink", event.target.value)
                  }
                  placeholder="/solar"
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* SECONDARY BUTTON */}
          <div className="space-y-4 rounded-xl bg-[#F7F6F3] p-4">
            <h3 className="font-heading text-base font-semibold text-[#1B1719]">
              Secondary Button
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Button Text</label>

                <input
                  type="text"
                  value={form.secondaryButtonText}
                  onChange={(event) =>
                    updateField("secondaryButtonText", event.target.value)
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className={labelClass}>Button Link</label>

                <input
                  type="text"
                  value={form.secondaryButtonLink}
                  onChange={(event) =>
                    updateField("secondaryButtonLink", event.target.value)
                  }
                  placeholder="/contact"
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* DISPLAY SETTINGS */}
          <div className="grid items-end gap-5 sm:grid-cols-2">
            <div>
              <label className={labelClass}>
                Slide Order
              </label>

              <input
                type="number"
                min="1"
                value={form.sortOrder}
                onChange={(event) =>
                  updateField("sortOrder", event.target.value)
                }
                className={inputClass}
              />
            </div>

            <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-[#E8E1DA] px-4 py-3">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(event) =>
                  updateField("isActive", event.target.checked)
                }
                className="h-4 w-4 accent-[#CB8E35]"
              />

              <span className="text-sm font-semibold text-[#1B1719]">
                Display this slide
              </span>
            </label>
          </div>

          {/* FORM BUTTONS */}
          <div className="flex flex-wrap gap-3 border-t border-[#E8E1DA] pt-5">
            <button
              type="submit"
              disabled={saving || uploading}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-[#CB8E35] px-5 py-3 text-sm font-bold text-[#1B1719] transition hover:bg-[#B77D27] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {saving ? (
                <LoaderCircle size={17} className="animate-spin" />
              ) : (
                <Save size={17} />
              )}

              {saving
                ? "Saving..."
                : editingId
                  ? "Update Slide"
                  : "Save Slide"}
            </button>

            <button
              type="button"
              onClick={handleCancel}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-[#E8E1DA] px-5 py-3 text-sm font-semibold text-[#71696A] transition hover:bg-[#F7F6F3]"
            >
              <X size={17} />
              Clear Form
            </button>
          </div>
        </form>

        {/* LIVE PREVIEW */}
        <div className="space-y-4 xl:sticky xl:top-6">
          <div>
            <h2 className="font-heading text-lg font-semibold text-[#1B1719]">
              Slide Preview
            </h2>

            <p className="mt-1 text-xs text-[#71696A]">
              Approximate preview of the public hero content.
            </p>
          </div>

          <div className="relative min-h-[340px] overflow-hidden rounded-xl bg-[#1B1719] text-white shadow-sm">
            {form.imageUrl && (
              <img
                src={getOptimizedImageUrl(form.imageUrl, 900)}
                alt=""
                className="absolute inset-0 h-full w-full object-cover opacity-60"
              />
            )}

            <div className="absolute inset-0 bg-gradient-to-r from-[#1B1719]/95 via-[#1B1719]/70 to-[#1B1719]/30" />

            <div className="relative flex min-h-[340px] flex-col justify-center p-6 sm:p-8">
              <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.2em] text-[#E2B15E]">
                {form.eyebrow || "YOUR SMALL LABEL"}
              </p>

              <h3 className="font-heading text-3xl font-bold leading-tight">
                {form.title || "Your main heading"}

                {form.highlight && (
                  <span className="mt-1 block text-[#CB8E35]">
                    {form.highlight}
                  </span>
                )}
              </h3>

              <p className="mt-4 max-w-sm text-sm leading-6 text-white/80">
                {form.description ||
                  "Your slide description will appear here."}
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                {form.primaryButtonText && (
                  <span className="rounded-md bg-[#CB8E35] px-3 py-2 text-xs font-semibold text-[#1B1719]">
                    {form.primaryButtonText}
                  </span>
                )}

                {form.secondaryButtonText && (
                  <span className="rounded-md border border-white/50 px-3 py-2 text-xs font-semibold text-white">
                    {form.secondaryButtonText}
                  </span>
                )}
              </div>
            </div>
          </div>

          <p className="text-xs leading-5 text-[#71696A]">
            The public website uses its own responsive layout and slideshow
            animations. This preview is for checking your content and image.
          </p>
        </div>
      </div>

      {/* EXISTING SLIDES */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-xl font-semibold text-[#1B1719]">
              Existing Hero Slides
            </h2>

            <p className="mt-1 text-xs text-[#71696A]">
              These slides are stored in the Firebase heroSlides collection.
            </p>
          </div>

          <button
            type="button"
            onClick={loadSlides}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-[#E8E1DA] bg-white px-3 py-2 text-xs font-semibold text-[#71696A] hover:bg-[#F7F6F3]"
          >
            <RefreshCw
              size={14}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center rounded-xl border border-[#E8E1DA] bg-white p-12">
            <LoaderCircle className="animate-spin text-[#CB8E35]" />
            <span className="ml-3 text-sm text-[#71696A]">
              Loading slides...
            </span>
          </div>
        ) : slides.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#D8D0C8] bg-white p-10 text-center">
            <ImagePlus
              size={32}
              className="mx-auto text-[#CB8E35]"
            />

            <h3 className="mt-3 font-heading font-semibold text-[#1B1719]">
              No hero slides found
            </h3>

            <p className="mt-1 text-sm text-[#71696A]">
              Create your first slide using the form above.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
            {slides.map((slide) => (
              <article
                key={slide.id}
                className="overflow-hidden rounded-xl border border-[#E8E1DA] bg-white"
              >
                <div className="relative h-44 bg-[#F7F6F3]">
                  {slide.imageUrl && (
                    <img
                      src={getOptimizedImageUrl(slide.imageUrl, 700)}
                      alt={slide.title || "Hero slide"}
                      className="h-full w-full object-cover"
                    />
                  )}

                  <span
                    className={`absolute left-3 top-3 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wide ${
                      slide.isActive
                        ? "bg-green-100 text-green-800"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {slide.isActive ? "Active" : "Inactive"}
                  </span>

                  <span className="absolute right-3 top-3 rounded-full bg-[#1B1719]/80 px-3 py-1 text-[10px] font-semibold text-white">
                    Order: {slide.sortOrder || 0}
                  </span>
                </div>

                <div className="p-4">
                  <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#A66B20]">
                    {slide.eyebrow || "OCTA8 SPACES"}
                  </p>

                  <h3 className="mt-2 font-heading text-lg font-semibold text-[#1B1719]">
                    {slide.title}
                  </h3>

                  <p className="text-sm font-semibold text-[#CB8E35]">
                    {slide.highlight}
                  </p>

                  <p className="mt-2 line-clamp-2 text-xs leading-5 text-[#71696A]">
                    {slide.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2 border-t border-[#E8E1DA] pt-4">
                    <button
                      type="button"
                      onClick={() => handleEdit(slide)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#E8E1DA] px-3 py-2 text-xs font-semibold text-[#1B1719] hover:bg-[#F7F6F3]"
                    >
                      <Pencil size={13} />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleToggleActive(slide)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-[#E8E1DA] px-3 py-2 text-xs font-semibold text-[#1B1719] hover:bg-[#F7F6F3]"
                    >
                      {slide.isActive ? (
                        <EyeOff size={13} />
                      ) : (
                        <Eye size={13} />
                      )}
                      {slide.isActive ? "Hide" : "Show"}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(slide)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-red-200 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50"
                    >
                      <Trash2 size={13} />
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default HeroSectionManager;
