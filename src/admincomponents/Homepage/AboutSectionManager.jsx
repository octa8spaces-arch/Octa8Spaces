import React, { useEffect, useRef, useState } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import {
  Save,
  Loader2,
  Plus,
  Trash2,
  Upload,
  Image as ImageIcon,
} from "lucide-react";

import { db } from "../../firebase/firebase";
import { uploadImage } from "../../config/cloudinary";

const DEFAULT_CARDS = [
  {
    id: "solar",
    title: "Solar Energy Solutions",
    subtitle: "Powering a sustainable tomorrow",
    image:
      "https://images.unsplash.com/photo-1509391366360-2e959784a276?w=1200&q=85",
    link: "#solar-solutions",
  },
  {
    id: "interiors",
    title: "Interior Solutions",
    subtitle: "Designing spaces that inspire",
    image:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200&q=85",
    link: "#business-verticals",
  },
];

const AboutSectionManager = () => {
  const [cards, setCards] = useState(DEFAULT_CARDS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingCard, setUploadingCard] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fileInputRefs = useRef({});

  useEffect(() => {
    let isMounted = true;

    const loadCards = async () => {
      try {
        const snapshot = await getDoc(
          doc(db, "aboutSection", "content")
        );

        if (snapshot.exists() && isMounted) {
          const data = snapshot.data();

          if (Array.isArray(data.cards)) {
            setCards(data.cards);
          }
        }
      } catch (err) {
        console.error("About cards loading error:", err);

        if (isMounted) {
          setError(
            "Unable to load About cards. Check Firebase permissions."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadCards();

    return () => {
      isMounted = false;
    };
  }, []);

  const updateCard = (index, field, value) => {
    setCards((previous) =>
      previous.map((card, i) =>
        i === index ? { ...card, [field]: value } : card
      )
    );

    setMessage("");
    setError("");
  };

  const addCard = () => {
    const newCard = {
      id: `project-${Date.now()}`,
      title: "",
      subtitle: "",
      image: "",
      link: "#",
    };

    setCards((previous) => [...previous, newCard]);
    setMessage("");
    setError("");
  };

  const removeCard = (index) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this card?"
    );

    if (!confirmed) return;

    setCards((previous) =>
      previous.filter((_, i) => i !== index)
    );

    setMessage("");
    setError("");
  };

  const handleImageUpload = async (event, index) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size should not exceed 5 MB.");
      event.target.value = "";
      return;
    }

    setUploadingCard(index);
    setMessage("");
    setError("");

    try {
      const result = await uploadImage(file);

      setCards((previous) =>
        previous.map((card, i) =>
          i === index
            ? {
                ...card,
                image: result.url,
                imagePublicId: result.publicId || "",
              }
            : card
        )
      );

      setMessage(
        "Image uploaded successfully. Save Changes to publish the card."
      );
    } catch (err) {
      console.error("About card image upload error:", err);
      setError(err.message || "Image upload failed.");
    } finally {
      setUploadingCard(null);
      event.target.value = "";
    }
  };

  const handleSave = async (event) => {
    event.preventDefault();

    const incompleteCard = cards.find(
      (card) =>
        !card.title.trim() ||
        !card.subtitle.trim() ||
        !card.image
    );

    if (incompleteCard) {
      setError(
        "Every card must have a title, subtitle and image before saving."
      );
      return;
    }

    setSaving(true);
    setMessage("");
    setError("");

    try {
      await setDoc(
        doc(db, "aboutSection", "content"),
        {
          cards,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );

      setMessage("About cards updated successfully!");
    } catch (err) {
      console.error("About cards saving error:", err);
      setError(
        "Unable to save cards. Check your Firebase permissions."
      );
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-neutral-border bg-neutral-white px-4 py-3 text-sm text-brand-charcoal outline-none transition focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/10";

  const labelClass =
    "mb-2 block text-sm font-semibold text-brand-charcoal";

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-neutral-muted">
        <Loader2 className="mr-2 animate-spin" size={20} />
        Loading About cards...
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">

      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
            Homepage Content
          </p>

          <h2 className="mt-2 font-heading text-2xl font-bold text-brand-charcoal">
            About Section Cards
          </h2>

          <p className="mt-2 text-sm text-neutral-muted">
            Manage the business and project cards displayed below
            the About introduction.
          </p>
        </div>

        <button
          type="button"
          onClick={addCard}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-brand-gold px-5 py-3 text-sm font-semibold text-brand-gold transition hover:bg-brand-offwhite"
        >
          <Plus size={17} />
          Add New Card
        </button>
      </div>

      {/* STATUS */}
      {error && (
        <div className="rounded-lg border border-brand-red/30 bg-brand-red/10 p-4 text-sm text-brand-red">
          {error}
        </div>
      )}

      {message && (
        <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          {message}
        </div>
      )}

      {/* CARDS */}
      {cards.map((card, index) => (
        <div
          key={card.id}
          className="overflow-hidden rounded-xl border border-neutral-border bg-neutral-white"
        >
          {/* CARD HEADER */}
          <div className="flex items-center justify-between border-b border-neutral-border bg-brand-offwhite px-5 py-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-gold">
                Card {String(index + 1).padStart(2, "0")}
              </p>

              <h3 className="mt-1 font-heading font-bold text-brand-charcoal">
                {card.title || "New Card"}
              </h3>
            </div>

            <button
              type="button"
              onClick={() => removeCard(index)}
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-brand-red transition hover:bg-brand-red/10"
            >
              <Trash2 size={16} />
              Remove
            </button>
          </div>

          <div className="grid gap-6 p-5 lg:grid-cols-[0.85fr_1.15fr]">

            {/* IMAGE PREVIEW AND UPLOAD */}
            <div>
              <label className={labelClass}>
                Card Image
              </label>

              <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl bg-brand-offwhite">
                {card.image ? (
                  <img
                    src={card.image}
                    alt={card.title || "Card preview"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="text-center text-neutral-muted">
                    <ImageIcon
                      size={38}
                      className="mx-auto text-brand-gold"
                    />
                    <p className="mt-3 text-sm">
                      No image uploaded
                    </p>
                  </div>
                )}
              </div>

              <input
                ref={(element) => {
                  fileInputRefs.current[card.id] = element;
                }}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) =>
                  handleImageUpload(event, index)
                }
              />

              <button
                type="button"
                disabled={uploadingCard === index}
                onClick={() =>
                  fileInputRefs.current[card.id]?.click()
                }
                className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand-charcoal px-4 py-3 text-sm font-semibold text-neutral-white transition hover:bg-brand-gold disabled:opacity-50"
              >
                {uploadingCard === index ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Upload size={17} />
                )}

                {uploadingCard === index
                  ? "Uploading..."
                  : card.image
                    ? "Replace Image"
                    : "Upload Image"}
              </button>
            </div>

            {/* CARD DETAILS */}
            <div className="space-y-5">

              <div>
                <label className={labelClass}>
                  Card Title
                </label>

                <input
                  type="text"
                  className={inputClass}
                  placeholder="Example: Solar Energy Solutions"
                  value={card.title}
                  maxLength={80}
                  onChange={(event) =>
                    updateCard(index, "title", event.target.value)
                  }
                  required
                />
              </div>

              <div>
                <label className={labelClass}>
                  Card Subtitle
                </label>

                <input
                  type="text"
                  className={inputClass}
                  placeholder="Example: Powering a sustainable tomorrow"
                  value={card.subtitle}
                  maxLength={120}
                  onChange={(event) =>
                    updateCard(index, "subtitle", event.target.value)
                  }
                  required
                />
              </div>

              <div>
                <label className={labelClass}>
                  Card Link
                </label>

                <input
                  type="text"
                  className={inputClass}
                  placeholder="#solar-solutions or /projects"
                  value={card.link || ""}
                  onChange={(event) =>
                    updateCard(index, "link", event.target.value)
                  }
                />

                <p className="mt-2 text-xs text-neutral-muted">
                  Where should visitors go when they click this card?
                </p>
              </div>

            </div>
          </div>
        </div>
      ))}

      {/* EMPTY STATE */}
      {cards.length === 0 && (
        <div className="rounded-xl border-2 border-dashed border-neutral-border bg-neutral-white p-10 text-center">
          <ImageIcon
            size={38}
            className="mx-auto text-brand-gold"
          />

          <h3 className="mt-4 font-heading font-bold text-brand-charcoal">
            No cards added
          </h3>

          <p className="mt-2 text-sm text-neutral-muted">
            Add your first business or project card.
          </p>

          <button
            type="button"
            onClick={addCard}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-brand-charcoal px-5 py-3 text-sm font-semibold text-neutral-white hover:bg-brand-gold"
          >
            <Plus size={17} />
            Add Card
          </button>
        </div>
      )}

      {/* SAVE BUTTON */}
      <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-neutral-border bg-neutral-white p-5 sm:flex-row sm:items-center">
        <p className="text-sm text-neutral-muted">
          {cards.length} card{cards.length === 1 ? "" : "s"} configured.
        </p>

        <button
          type="submit"
          disabled={saving || uploadingCard !== null}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-charcoal px-6 py-3 text-sm font-semibold text-neutral-white transition hover:bg-brand-gold disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? (
            <Loader2 size={17} className="animate-spin" />
          ) : (
            <Save size={17} />
          )}

          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>

    </form>
  );
};

export default AboutSectionManager;