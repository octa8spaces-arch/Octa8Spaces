import React, { useEffect, useState } from "react";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import {
  Palette,
  Save,
  RotateCcw,
  RefreshCw,
  LoaderCircle,
  ArrowUpRight,
} from "lucide-react";

import { db } from "../firebase/firebase";
import {
  DEFAULT_THEME,
  isValidHex,
  applyThemeToDocument,
} from "../utils/themeUtils";

const THEME_REF = doc(db, "siteSettings", "theme");
const CACHE_KEY = "octa8_site_theme";

const COLOR_FIELDS = [
  {
    key: "charcoal",
    label: "Brand Charcoal",
    description: "Primary dark backgrounds, headings, and dark buttons.",
  },
  {
    key: "gold",
    label: "Brand Gold",
    description: "Primary accent, highlights, active states, and CTA buttons.",
  },
  {
    key: "red",
    label: "Brand Red",
    description: "Alerts, destructive actions, and error states.",
  },
  {
    key: "offwhite",
    label: "Brand Off-White",
    description: "Page background and subtle surface panels.",
  },
  {
    key: "white",
    label: "Neutral White",
    description: "Card backgrounds and light text on dark sections.",
  },
  {
    key: "muted",
    label: "Neutral Muted",
    description: "Secondary body copy, captions, and helper text.",
  },
  {
    key: "border",
    label: "Neutral Border",
    description: "Dividers, card outlines, and input borders.",
  },
];

const ThemeManager = () => {
  const [theme, setTheme] = useState(DEFAULT_THEME);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const loadTheme = async () => {
    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const snap = await getDoc(THEME_REF);
      if (snap.exists()) {
        const data = snap.data();
        const loaded = {
          charcoal: data.charcoal || DEFAULT_THEME.charcoal,
          gold: data.gold || DEFAULT_THEME.gold,
          red: data.red || DEFAULT_THEME.red,
          offwhite: data.offwhite || DEFAULT_THEME.offwhite,
          white: data.white || DEFAULT_THEME.white,
          muted: data.muted || DEFAULT_THEME.muted,
          border: data.border || DEFAULT_THEME.border,
        };
        setTheme(loaded);
        applyThemeToDocument(loaded);
      } else {
        setTheme(DEFAULT_THEME);
      }
    } catch (err) {
      console.error("Theme load error:", err);
      setError("Could not load theme settings from Firestore.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTheme();
  }, []);

  const updateColor = (key, value) => {
    const updated = { ...theme, [key]: value };
    setTheme(updated);
    setError("");
    setSuccess("");

    if (isValidHex(value)) {
      applyThemeToDocument(updated);
    }
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const invalidField = COLOR_FIELDS.find(
      (field) => !isValidHex(theme[field.key])
    );

    if (invalidField) {
      setError(
        `Please enter a valid 6-digit hex code (e.g. #CB8E35) for ${invalidField.label}.`
      );
      return;
    }

    setSaving(true);

    try {
      await setDoc(
        THEME_REF,
        {
          ...theme,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      applyThemeToDocument(theme);
      localStorage.setItem(CACHE_KEY, JSON.stringify(theme));
      setSuccess("Theme colors saved and applied across the website.");
    } catch (err) {
      console.error("Theme save error:", err);
      setError("Could not save theme colors. Check Firebase permissions.");
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    const confirmed = window.confirm(
      "Reset all colors to the original OCTA8 SPACES defaults? Click Save Changes afterward to publish."
    );
    if (!confirmed) return;

    setTheme(DEFAULT_THEME);
    applyThemeToDocument(DEFAULT_THEME);
    setError("");
    setSuccess("");
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center rounded-xl border border-neutral-border bg-neutral-white p-12">
        <LoaderCircle className="animate-spin text-brand-gold" />
        <span className="ml-3 text-sm text-neutral-muted">
          Loading theme settings...
        </span>
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="mx-auto max-w-[1400px] space-y-6">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-gold">
            Site Appearance
          </p>
          <h1 className="mt-2 font-heading text-3xl font-bold text-brand-charcoal">
            Theme &amp; Brand Colors
          </h1>
          <p className="mt-2 text-sm text-neutral-muted">
            Customize your website color palette. Changes preview live and
            publish globally when saved.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={loadTheme}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg border border-neutral-border bg-neutral-white px-4 py-2.5 text-xs font-semibold text-neutral-muted transition hover:bg-brand-offwhite"
          >
            <RefreshCw size={14} />
            Reload
          </button>

          <button
            type="button"
            onClick={handleReset}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg border border-neutral-border bg-neutral-white px-4 py-2.5 text-xs font-semibold text-neutral-muted transition hover:bg-brand-offwhite"
          >
            <RotateCcw size={14} />
            Reset Defaults
          </button>

          <button
            type="submit"
            disabled={saving}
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

      {/* ALERTS */}
      {error && (
        <div className="rounded-lg border border-brand-red/30 bg-brand-red/10 px-4 py-3 text-sm text-brand-red">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          {success}
        </div>
      )}

      {/* COLOR CONTROLS + LIVE PREVIEW */}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.9fr)]">
        {/* COLOR PICKERS */}
        <div className="grid gap-4 rounded-2xl border border-neutral-border bg-neutral-white p-5 sm:grid-cols-2 sm:p-7">
          {COLOR_FIELDS.map((field) => {
            const value = theme[field.key] || "";
            const pickerValue = isValidHex(value)
              ? value
              : DEFAULT_THEME[field.key];

            return (
              <div
                key={field.key}
                className="rounded-xl border border-neutral-border bg-brand-offwhite p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-heading text-sm font-bold text-brand-charcoal">
                      {field.label}
                    </p>
                    <p className="mt-0.5 text-xs text-neutral-muted">
                      {field.description}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-3">
                  <input
                    type="color"
                    value={pickerValue}
                    onChange={(e) =>
                      updateColor(field.key, e.target.value.toUpperCase())
                    }
                    aria-label={`Pick ${field.label}`}
                    className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-neutral-border bg-neutral-white p-1"
                  />

                  <input
                    type="text"
                    value={value}
                    onChange={(e) =>
                      updateColor(field.key, e.target.value.toUpperCase())
                    }
                    placeholder={DEFAULT_THEME[field.key]}
                    maxLength={7}
                    className="w-full rounded-lg border border-neutral-border bg-neutral-white px-3 py-2 font-mono text-sm text-brand-charcoal outline-none transition focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/15"
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* LIVE PREVIEW */}
        <div className="space-y-4 xl:sticky xl:top-6">
          <div className="flex items-center gap-2">
            <Palette size={18} className="text-brand-gold" />
            <h2 className="font-heading text-lg font-semibold text-brand-charcoal">
              Live Palette Preview
            </h2>
          </div>

          {/* Dark Section Preview */}
          <div className="rounded-2xl bg-brand-charcoal p-6 text-neutral-white shadow-sm">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-gold">
              Dark Section Preview
            </p>
            <h3 className="mt-2 font-heading text-2xl font-bold text-neutral-white">
              Powering Spaces.{" "}
              <span className="text-brand-gold">Crafting Living.</span>
            </h3>
            <p className="mt-2 text-xs leading-6 text-neutral-white/75">
              This shows how your charcoal background, gold accents, and white
              text pair together.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-gold px-4 py-2 text-xs font-bold text-brand-charcoal">
                Primary CTA
                <ArrowUpRight size={14} />
              </span>
              <span className="inline-flex items-center rounded-full border border-neutral-white/25 px-4 py-2 text-xs font-semibold text-neutral-white">
                Secondary
              </span>
            </div>
          </div>

          {/* Light Section Preview */}
          <div className="rounded-2xl border border-neutral-border bg-brand-offwhite p-6">
            <div className="rounded-xl border border-neutral-border bg-neutral-white p-5">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-gold">
                Light Surface Preview
              </p>
              <h4 className="mt-2 font-heading text-lg font-bold text-brand-charcoal">
                Card Heading Example
              </h4>
              <p className="mt-1.5 text-xs leading-6 text-neutral-muted">
                Muted body text inside a white card over your off-white page
                background.
              </p>
              <div className="mt-4 rounded-lg border border-brand-red/30 bg-brand-red/10 px-3 py-2 text-xs font-medium text-brand-red">
                Sample alert / error state
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  );
};

export default ThemeManager;