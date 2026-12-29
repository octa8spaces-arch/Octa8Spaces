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
  applyThemeToDocument,
  isValidHex,
  normalizeTheme,
  readCachedTheme,
  writeCachedTheme,
} from "../utils/themeUtils";

const THEME_REF = doc(db, "siteSettings", "theme");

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

    // Use the local copy immediately so the preview is not blank while
    // Firestore responds. Firestore remains the source of truth.
    const cachedTheme = readCachedTheme();
    if (cachedTheme) {
      setTheme(cachedTheme);
      applyThemeToDocument(cachedTheme);
    }

    try {
      const snapshot = await getDoc(THEME_REF);
      const loadedTheme = snapshot.exists()
        ? normalizeTheme(snapshot.data())
        : DEFAULT_THEME;

      setTheme(loadedTheme);
      applyThemeToDocument(loadedTheme);
      writeCachedTheme(loadedTheme);
    } catch (err) {
      console.error("Theme load error:", err);
      if (!cachedTheme) {
        setTheme(DEFAULT_THEME);
        applyThemeToDocument(DEFAULT_THEME);
      }
      setError(
        "Could not sync the theme from Firestore. " +
          (cachedTheme
            ? "Your locally saved colours are being shown."
            : "The default colours are being shown.") +
          (err?.code ? ` Error: ${err.code}` : "")
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTheme();
    // Load only when the Theme Manager page is opened.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const updateColor = (key, value) => {
    const updated = { ...theme, [key]: value };
    setTheme(updated);
    setError("");
    setSuccess("");

    // Invalid partial hex input stays in the field but is not applied.
    // A valid value updates the site instantly as a live preview.
    if (isValidHex(value)) applyThemeToDocument(updated);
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
        `Enter a valid 6-digit hex code (for example #CB8E35) for ${invalidField.label}.`
      );
      return;
    }

    const normalizedTheme = normalizeTheme(theme);
    setSaving(true);

    try {
      await setDoc(
        THEME_REF,
        {
          ...normalizedTheme,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );

      applyThemeToDocument(normalizedTheme);
      writeCachedTheme(normalizedTheme);
      setTheme(normalizedTheme);
      setSuccess("Theme saved. The new palette will load across the website.");
    } catch (err) {
      console.error("Theme save error:", err);
      setError(
        "Could not save the theme to Firestore. Check the Firestore write rules and admin access." +
          (err?.code ? ` Error: ${err.code}` : "")
      );
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    const confirmed = window.confirm(
      "Reset all colours to the original OCTA8 SPACES palette? Click Save Changes afterward to publish the reset."
    );
    if (!confirmed) return;

    setTheme(DEFAULT_THEME);
    applyThemeToDocument(DEFAULT_THEME);
    setError("");
    setSuccess("Default colours are previewing. Save Changes to publish them.");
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
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-gold">
            Site Appearance
          </p>
          <h1 className="mt-2 font-heading text-3xl font-bold text-brand-charcoal">
            Theme &amp; Brand Colors
          </h1>
          <p className="mt-2 text-sm text-neutral-muted">
            Change your website palette here. Colours preview live and publish
            across the website when saved.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={loadTheme}
            disabled={saving || loading}
            className="inline-flex items-center gap-2 rounded-lg border border-neutral-border bg-neutral-white px-4 py-2.5 text-xs font-semibold text-neutral-muted transition hover:bg-brand-offwhite disabled:opacity-60"
          >
            <RefreshCw size={14} /> Reload
          </button>

          <button
            type="button"
            onClick={handleReset}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg border border-neutral-border bg-neutral-white px-4 py-2.5 text-xs font-semibold text-neutral-muted transition hover:bg-brand-offwhite disabled:opacity-60"
          >
            <RotateCcw size={14} /> Reset Defaults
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

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(320px,0.9fr)]">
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
                <p className="font-heading text-sm font-bold text-brand-charcoal">
                  {field.label}
                </p>
                <p className="mt-0.5 text-xs text-neutral-muted">
                  {field.description}
                </p>

                <div className="mt-4 flex items-center gap-3">
                  <input
                    type="color"
                    value={pickerValue}
                    onChange={(event) =>
                      updateColor(field.key, event.target.value.toUpperCase())
                    }
                    aria-label={`Pick ${field.label}`}
                    className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-neutral-border bg-neutral-white p-1"
                  />
                  <input
                    type="text"
                    value={value}
                    onChange={(event) =>
                      updateColor(field.key, event.target.value.toUpperCase())
                    }
                    placeholder={DEFAULT_THEME[field.key]}
                    maxLength={7}
                    aria-label={`${field.label} hex value`}
                    className="w-full rounded-lg border border-neutral-border bg-neutral-white px-3 py-2 font-mono text-sm text-brand-charcoal outline-none transition focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/15"
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="space-y-4 xl:sticky xl:top-6">
          <div className="flex items-center gap-2">
            <Palette size={18} className="text-brand-gold" />
            <h2 className="font-heading text-lg font-semibold text-brand-charcoal">
              Live Palette Preview
            </h2>
          </div>

          <div className="rounded-2xl bg-brand-charcoal p-6 text-neutral-white shadow-sm">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-gold">
              Dark Section Preview
            </p>
            <h3 className="mt-2 font-heading text-2xl font-bold text-neutral-white">
              Powering Spaces. <span className="text-brand-gold">Crafting Living.</span>
            </h3>
            <p className="mt-2 text-xs leading-6 text-neutral-white/75">
              This preview uses the same dynamic colours as the website.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-gold px-4 py-2 text-xs font-bold text-brand-charcoal">
                Primary CTA <ArrowUpRight size={14} />
              </span>
              <span className="inline-flex items-center rounded-full border border-neutral-white/25 px-4 py-2 text-xs font-semibold text-neutral-white">
                Secondary
              </span>
            </div>
          </div>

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

          <p className="text-xs leading-5 text-neutral-muted">
            Tip: use Save Changes after previewing a colour. Reset Defaults also
            needs to be saved before it is published.
          </p>
        </div>
      </div>
    </form>
  );
};

export default ThemeManager;
