import React, { useEffect, useState } from "react";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import {
  ImagePlus,
  Save,
  X,
  LoaderCircle,
  RefreshCw,
  Plus,
  Trash2,
  Layers,
} from "lucide-react";

import { db } from "../../firebase/firebase";
import {
  uploadHeroImage,
  getOptimizedImageUrl,
} from "../../config/cloudinary";

const solarPathwaysRef = doc(db, "solarPage", "pathways");

export const DEFAULT_SOLAR_PATHWAYS_DATA = {
  eyebrow: "Our Solar Solutions",
  heading: "The right solar solution",
  highlight: "for every space.",
  description:
    "From modern homes to large industrial facilities, discover thoughtfully designed solar solutions built around your energy requirements.",
  items: [
    {
      id: "residential",
      index: "01",
      category: "Residential Solar",
      title: "Solar Made for Modern Homes.",
      imageUrl:
        "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR8krEJHsxXCbKwrVIuTO99woxFNmy72BkYD8An8onAKDTjibf5JX9EQZ0&s=1024",
      imageAlt: "Modern residential rooftop solar installation",
      path: "/solar/residential",
      ctaLabel: "Explore Residential Solar",
      rotatingLines: [
        "Clean rooftop arrays tailored to your home's architecture and daily power needs.",
        "Seamless grid-connected setups with organized net-metering coordination.",
        "Dependable solar generation designed for long-term household savings.",
      ],
    },
    {
      id: "commercial",
      index: "02",
      category: "Commercial Solar",
      title: "Powering Business Continuity.",
      imageUrl:
        "https://regenpower-assets.cloud/How_to_get_my_business_running_on_solar_power_in_WA_ea650876e4.jpg",
      imageAlt: "Commercial rooftop solar panel array",
      path: "/solar/commercial",
      ctaLabel: "Explore Commercial Solar",
      rotatingLines: [
        "Offset daytime commercial tariffs across offices, clinics, and retail spaces.",
        "Scalable rooftop capacity planned around your business growth and roof layout.",
        "Structured execution that minimizes disruption to daily operations.",
      ],
    },
    {
      id: "industrial",
      index: "03",
      category: "Industrial Solar",
      title: "Engineered for Heavy Loads.",
      imageUrl:
        "https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=1800&q=85",
      imageAlt: "Large-scale industrial solar power plant",
      path: "/solar/industrial",
      ctaLabel: "Explore Industrial Solar",
      rotatingLines: [
        "High-capacity solar plants built for manufacturing units and warehouses.",
        "Disciplined EPC site planning, safety standards, and commissioning.",
        "Long-term energy cost control for demanding industrial facilities.",
      ],
    },
    {
      id: "pm-surya-ghar",
      index: "04",
      category: "PM Surya Ghar",
      title: "Guided Subsidy Support.",
      imageUrl:
        "https://www.bluekraft.in/wp-content/uploads/2025/06/Muft-Bijli-Yojana.jpg",
      imageAlt: "Solar panels under sunlight for PM Surya Ghar scheme",
      path: "/solar/pm-surya-ghar",
      ctaLabel: "Explore PM Surya Ghar",
      rotatingLines: [
        "End-to-end documentation and portal guidance for eligible residential homes.",
        "DCR-compliant solar installations aligned with government scheme norms.",
        "Clear, transparent coordination from application to final commissioning.",
      ],
    },
  ],
};

const inputClass =
  "mt-1.5 w-full rounded-lg border border-neutral-border bg-neutral-white px-3.5 py-2.5 text-sm text-brand-charcoal outline-none transition placeholder:text-neutral-muted/70 focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/15";

const labelClass =
  "block text-xs font-semibold uppercase tracking-wider text-brand-charcoal";

const SolarPathwaysManager = () => {
  const [data, setData] = useState(DEFAULT_SOLAR_PATHWAYS_DATA);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [newLineText, setNewLineText] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadPathways = async () => {
    setLoading(true);
    setError("");
    try {
      const snap = await getDoc(solarPathwaysRef);
      if (snap.exists()) {
        const fetched = snap.data();
        setData({
          ...DEFAULT_SOLAR_PATHWAYS_DATA,
          ...fetched,
          items:
            Array.isArray(fetched.items) && fetched.items.length > 0
              ? fetched.items
              : DEFAULT_SOLAR_PATHWAYS_DATA.items,
        });
        setSelectedIndex(0);
      }
    } catch (err) {
      console.error("SolarPathwaysManager load error:", err);
      setError("Could not load Solar Pathways from Firestore.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPathways();
  }, []);

  const currentItem = data.items[selectedIndex] || data.items[0];

  const updateIntroField = (field, value) => {
    setData((prev) => ({ ...prev, [field]: value }));
  };

  const updateCurrentItem = (updater) => {
    setData((prev) => ({
      ...prev,
      items: prev.items.map((item, idx) => {
        if (idx !== selectedIndex) return item;
        return typeof updater === "function"
          ? updater(item)
          : { ...item, ...updater };
      }),
    }));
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
      updateCurrentItem({ imageUrl: uploaded.url });
      setSuccess(`Image uploaded for ${currentItem.category}.`);
    } catch (err) {
      console.error("Solar pathway image upload error:", err);
      setError(err.message || "Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleAddItem = () => {
    setError("");
    setSuccess("");
    const nextNum = String(data.items.length + 1).padStart(2, "0");
    const newItem = {
      id: `solar-item-${Date.now()}`,
      index: nextNum,
      category: `Solar Track ${nextNum}`,
      title: "New Solar Solution.",
      imageUrl: "",
      imageAlt: "Solar installation",
      path: "/solar",
      ctaLabel: "Explore Solution",
      rotatingLines: ["Add a rotating highlight line here."],
    };

    const updatedItems = [...data.items, newItem];
    setData((prev) => ({ ...prev, items: updatedItems }));
    setSelectedIndex(updatedItems.length - 1);
  };

  const handleRemoveItem = (idxToRemove) => {
    if (data.items.length <= 1) {
      setError("At least one solar showcase card must remain.");
      return;
    }
    const updated = data.items.filter((_, idx) => idx !== idxToRemove);
    setData((prev) => ({ ...prev, items: updated }));
    setSelectedIndex((prev) => Math.max(0, Math.min(prev, updated.length - 1)));
  };

  const handleUpdateLine = (lineIdx, value) => {
    updateCurrentItem((item) => ({
      ...item,
      rotatingLines: (item.rotatingLines || []).map((line, idx) =>
        idx === lineIdx ? value : line
      ),
    }));
  };

  const handleAddLine = (e) => {
    e.preventDefault();
    const trimmed = newLineText.trim();
    if (!trimmed) return;

    updateCurrentItem((item) => ({
      ...item,
      rotatingLines: [...(item.rotatingLines || []), trimmed],
    }));
    setNewLineText("");
  };

  const handleRemoveLine = (lineIdx) => {
    if ((currentItem.rotatingLines || []).length <= 1) {
      setError("Keep at least one description line per card.");
      return;
    }
    updateCurrentItem((item) => ({
      ...item,
      rotatingLines: item.rotatingLines.filter((_, idx) => idx !== lineIdx),
    }));
  };

  const handleSave = async () => {
    setError("");
    setSuccess("");

    if (uploading) {
      setError("Please wait for the image upload to finish.");
      return;
    }

    setSaving(true);
    try {
      const cleanedItems = data.items.map((item, idx) => ({
        ...item,
        index: (item.index || String(idx + 1).padStart(2, "0")).trim(),
        category: (item.category || "").trim() || `Solar Track ${idx + 1}`,
        title: (item.title || "").trim() || "Solar Solution",
        imageUrl: (item.imageUrl || "").trim(),
        imageAlt: (item.imageAlt || item.category || "Solar installation").trim(),
        path: (item.path || "/solar").trim(),
        ctaLabel: (item.ctaLabel || "Explore Solution").trim(),
        rotatingLines: (item.rotatingLines || [])
          .map((l) => l.trim())
          .filter(Boolean),
      }));

      await setDoc(
        solarPathwaysRef,
        {
          eyebrow: (data.eyebrow || "").trim(),
          heading: (data.heading || "").trim(),
          highlight: (data.highlight || "").trim(),
          description: (data.description || "").trim(),
          items: cleanedItems,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      setData((prev) => ({ ...prev, items: cleanedItems }));
      setSuccess("Solar Pathways saved to Firestore.");
    } catch (err) {
      console.error("SolarPathwaysManager save error:", err);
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
          Loading Solar Pathways...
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
            Solar Page Management
          </p>
          <h1 className="mt-2 font-heading text-3xl font-bold text-brand-charcoal">
            Solar Pathways Manager
          </h1>
          <p className="mt-1.5 text-sm text-neutral-muted">
            Edit the section intro, showcase cards, images, and auto-rotating lines.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={loadPathways}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg border border-neutral-border bg-neutral-white px-4 py-2.5 text-xs font-semibold text-neutral-muted transition hover:bg-brand-offwhite hover:text-brand-charcoal"
          >
            <RefreshCw size={14} />
            Reload
          </button>

          <button
            type="button"
            onClick={handleAddItem}
            className="inline-flex items-center gap-2 rounded-lg bg-brand-charcoal px-4 py-2.5 text-xs font-semibold text-neutral-white transition hover:bg-brand-charcoal/90"
          >
            <Plus size={15} />
            Add Card
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving || uploading}
            className="inline-flex items-center gap-2 rounded-lg bg-brand-gold px-5 py-2.5 text-xs font-bold text-brand-charcoal transition hover:bg-brand-charcoal hover:text-neutral-white disabled:opacity-60"
          >
            {saving ? (
              <LoaderCircle size={15} className="animate-spin" />
            ) : (
              <Save size={15} />
            )}
            {saving ? "Saving..." : "Save All Changes"}
          </button>
        </div>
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

      {/* SECTION INTRO EDITOR */}
      <div className="rounded-2xl border border-neutral-border bg-neutral-white p-6">
        <h2 className="border-b border-neutral-border pb-3 font-heading text-base font-bold text-brand-charcoal">
          Section Intro Copy
        </h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div>
            <label className={labelClass}>Eyebrow</label>
            <input
              type="text"
              value={data.eyebrow}
              onChange={(e) => updateIntroField("eyebrow", e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Heading</label>
            <input
              type="text"
              value={data.heading}
              onChange={(e) => updateIntroField("heading", e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Gold Highlight</label>
            <input
              type="text"
              value={data.highlight}
              onChange={(e) => updateIntroField("highlight", e.target.value)}
              className={inputClass}
            />
          </div>
        </div>
        <div className="mt-4">
          <label className={labelClass}>Intro Description</label>
          <textarea
            rows={2}
            value={data.description}
            onChange={(e) => updateIntroField("description", e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      {/* CARD SELECTOR STRIP */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-neutral-border bg-neutral-white p-3">
        {data.items.map((item, idx) => {
          const active = idx === selectedIndex;
          return (
            <button
              key={item.id || idx}
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition ${
                active
                  ? "bg-brand-charcoal text-neutral-white"
                  : "bg-brand-offwhite text-neutral-muted hover:text-brand-charcoal"
              }`}
            >
              <Layers size={13} className="text-brand-gold" />
              <span>
                {item.index} · {item.category}
              </span>
            </button>
          );
        })}
      </div>

      {/* SELECTED CARD EDITOR */}
      {currentItem && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* LEFT: Image + Core Details */}
          <div className="space-y-5 rounded-2xl border border-neutral-border bg-neutral-white p-6 lg:col-span-6">
            <div className="flex items-center justify-between border-b border-neutral-border pb-4">
              <h2 className="font-heading text-lg font-bold text-brand-charcoal">
                Card Details
              </h2>
              {data.items.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemoveItem(selectedIndex)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-brand-red/30 px-3 py-1.5 text-xs font-semibold text-brand-red hover:bg-brand-red/10"
                >
                  <Trash2 size={13} />
                  Remove Card
                </button>
              )}
            </div>

            {/* IMAGE UPLOAD OR URL */}
            <div>
              <label className={labelClass}>Showcase Image</label>
              <div className="mt-2 overflow-hidden rounded-xl border border-dashed border-neutral-border bg-brand-offwhite">
                {currentItem.imageUrl ? (
                  <div className="relative h-48">
                    <img
                      src={getOptimizedImageUrl(currentItem.imageUrl, 1000)}
                      alt={currentItem.imageAlt || currentItem.category}
                      className="h-full w-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => updateCurrentItem({ imageUrl: "" })}
                      className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-brand-charcoal/85 text-neutral-white hover:bg-brand-red"
                      aria-label="Remove image"
                    >
                      <X size={15} />
                    </button>
                  </div>
                ) : (
                  <label className="flex h-40 cursor-pointer flex-col items-center justify-center px-4 text-center">
                    {uploading ? (
                      <LoaderCircle className="animate-spin text-brand-gold" />
                    ) : (
                      <ImagePlus size={28} className="text-brand-gold" />
                    )}
                    <span className="mt-2 text-xs font-semibold text-brand-charcoal">
                      {uploading ? "Uploading..." : "Upload image to Cloudinary"}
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

              <input
                type="url"
                value={currentItem.imageUrl || ""}
                onChange={(e) => updateCurrentItem({ imageUrl: e.target.value })}
                placeholder="Or paste an image URL..."
                className={`${inputClass} mt-2 text-xs`}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className={labelClass}>Number</label>
                <input
                  type="text"
                  value={currentItem.index}
                  onChange={(e) => updateCurrentItem({ index: e.target.value })}
                  className={inputClass}
                />
              </div>
              <div className="sm:col-span-2">
                <label className={labelClass}>Category</label>
                <input
                  type="text"
                  value={currentItem.category}
                  onChange={(e) =>
                    updateCurrentItem({ category: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Card Heading</label>
              <input
                type="text"
                value={currentItem.title}
                onChange={(e) => updateCurrentItem({ title: e.target.value })}
                className={inputClass}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Button Label</label>
                <input
                  type="text"
                  value={currentItem.ctaLabel}
                  onChange={(e) =>
                    updateCurrentItem({ ctaLabel: e.target.value })
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Target Route Path</label>
                <input
                  type="text"
                  value={currentItem.path}
                  onChange={(e) => updateCurrentItem({ path: e.target.value })}
                  placeholder="/solar/residential"
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* RIGHT: Rotating Description Lines */}
          <div className="space-y-5 rounded-2xl border border-neutral-border bg-neutral-white p-6 lg:col-span-6">
            <h2 className="border-b border-neutral-border pb-4 font-heading text-lg font-bold text-brand-charcoal">
              Rotating Description Lines ({(currentItem.rotatingLines || []).length})
            </h2>

            <div className="space-y-3">
              {(currentItem.rotatingLines || []).map((line, lIdx) => (
                <div
                  key={lIdx}
                  className="flex items-start gap-2 rounded-xl border border-neutral-border bg-brand-offwhite p-3"
                >
                  <span className="mt-2 font-heading text-xs font-bold text-brand-gold">
                    0{lIdx + 1}
                  </span>
                  <textarea
                    rows={2}
                    value={line}
                    onChange={(e) => handleUpdateLine(lIdx, e.target.value)}
                    className={`${inputClass} mt-0 flex-1`}
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveLine(lIdx)}
                    className="mt-2 rounded p-1.5 text-neutral-muted hover:text-brand-red"
                    aria-label="Remove line"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddLine} className="flex gap-2 border-t border-neutral-border pt-4">
              <input
                type="text"
                value={newLineText}
                onChange={(e) => setNewLineText(e.target.value)}
                placeholder="Add another rotating highlight sentence..."
                className={`${inputClass} mt-0 flex-1`}
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-brand-gold px-4 py-2.5 text-xs font-bold text-brand-charcoal transition hover:bg-brand-charcoal hover:text-neutral-white"
              >
                <Plus size={14} />
                Add Line
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default SolarPathwaysManager;