import React, { useEffect, useState } from "react";

import {
  doc,
  getDoc,
  setDoc,
} from "firebase/firestore";

import { db } from "../../firebase/firebase";

import {
  Save,
  Plus,
  Trash2,
  GripVertical,
  Eye,
  EyeOff,
  LoaderCircle,
  RotateCcw,
  Award,
  Sun,
  UsersRound,
  MapPinned,
  Building2,
  House,
  Zap,
  Leaf,
  ShieldCheck,
  Star,
  ChevronUp,
  ChevronDown,
} from "lucide-react";

import {
  DEFAULT_ACHIEVEMENTS_CONTENT,
} from "../../components/home/AchievementsSection";

// --------------------------------------------------
// AVAILABLE ICONS
// --------------------------------------------------

const iconOptions = [
  { value: "solar", label: "Solar Energy", icon: Sun },
  { value: "customers", label: "Customers", icon: UsersRound },
  { value: "locations", label: "Locations", icon: MapPinned },
  { value: "award", label: "Achievement", icon: Award },
  { value: "commercial", label: "Commercial", icon: Building2 },
  { value: "residential", label: "Residential", icon: House },
  { value: "energy", label: "Energy", icon: Zap },
  { value: "sustainability", label: "Sustainability", icon: Leaf },
  { value: "trust", label: "Trust", icon: ShieldCheck },
  { value: "star", label: "Star", icon: Star },
];

// --------------------------------------------------
// REUSABLE INPUT
// --------------------------------------------------

const FormField = ({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  rows,
  helpText,
}) => {
  const commonClass =
    "w-full rounded-lg border border-neutral-border bg-neutral-white px-4 py-3 text-sm text-brand-charcoal outline-none transition focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/10";

  return (
    <div>
      <label className="mb-2 block text-xs font-semibold text-brand-charcoal">
        {label}
      </label>

      {rows ? (
        <textarea
          value={value ?? ""}
          rows={rows}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          className={`${commonClass} resize-y`}
        />
      ) : (
        <input
          type={type}
          value={value ?? ""}
          placeholder={placeholder}
          onChange={(event) => onChange(event.target.value)}
          className={commonClass}
        />
      )}

      {helpText && (
        <p className="mt-1.5 text-[11px] text-neutral-muted">
          {helpText}
        </p>
      )}
    </div>
  );
};

// --------------------------------------------------
// DEFAULT NEW ACHIEVEMENT
// --------------------------------------------------

const createNewStat = () => ({
  id: `achievement-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 7)}`,
  value: "0+",
  label: "New Achievement",
  description: "Add an achievement description.",
  icon: "award",
  sortOrder: 1,
});

// --------------------------------------------------
// ACHIEVEMENTS MANAGER
// --------------------------------------------------

const AchievementsManager = () => {
  const [content, setContent] = useState(
    DEFAULT_ACHIEVEMENTS_CONTENT
  );

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // ----------------------------------------------
  // FETCH CONTENT
  // ----------------------------------------------

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const contentRef = doc(
          db,
          "achievementsSection",
          "content"
        );

        const snapshot = await getDoc(contentRef);

        if (snapshot.exists()) {
          const savedData = snapshot.data();

          setContent({
            ...DEFAULT_ACHIEVEMENTS_CONTENT,
            ...savedData,
            stats: Array.isArray(savedData.stats)
              ? savedData.stats
              : DEFAULT_ACHIEVEMENTS_CONTENT.stats,
          });
        }
      } catch (err) {
        console.error(
          "Error loading achievements:",
          err
        );

        setError(
          "Unable to load achievements. Check Firebase permissions."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchContent();
  }, []);

  // ----------------------------------------------
  // UPDATE SECTION FIELDS
  // ----------------------------------------------

  const updateContent = (field, value) => {
    setContent((previous) => ({
      ...previous,
      [field]: value,
    }));

    setSuccess("");
  };

  // ----------------------------------------------
  // UPDATE INDIVIDUAL ACHIEVEMENT
  // ----------------------------------------------

  const updateStat = (id, field, value) => {
    setContent((previous) => ({
      ...previous,
      stats: previous.stats.map((stat) =>
        stat.id === id
          ? { ...stat, [field]: value }
          : stat
      ),
    }));

    setSuccess("");
  };

  // ----------------------------------------------
  // ADD ACHIEVEMENT
  // ----------------------------------------------

  const addStat = () => {
    setContent((previous) => ({
      ...previous,
      stats: [
        ...previous.stats,
        {
          ...createNewStat(),
          sortOrder: previous.stats.length + 1,
        },
      ],
    }));

    setSuccess("");
  };

  // ----------------------------------------------
  // DELETE ACHIEVEMENT
  // ----------------------------------------------

  const deleteStat = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this achievement?"
    );

    if (!confirmed) return;

    setContent((previous) => ({
      ...previous,
      stats: previous.stats
        .filter((stat) => stat.id !== id)
        .map((stat, index) => ({
          ...stat,
          sortOrder: index + 1,
        })),
    }));

    setSuccess("");
  };

  // ----------------------------------------------
  // CHANGE DISPLAY ORDER
  // ----------------------------------------------

  const moveStat = (index, direction) => {
    const newIndex = index + direction;

    if (
      newIndex < 0 ||
      newIndex >= content.stats.length
    ) {
      return;
    }

    const updatedStats = [...content.stats];

    [
      updatedStats[index],
      updatedStats[newIndex],
    ] = [
      updatedStats[newIndex],
      updatedStats[index],
    ];

    const reorderedStats = updatedStats.map(
      (stat, position) => ({
        ...stat,
        sortOrder: position + 1,
      })
    );

    updateContent("stats", reorderedStats);
  };

  // ----------------------------------------------
  // SAVE CONTENT TO FIRESTORE
  // ----------------------------------------------

  const handleSave = async () => {
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      if (!content.heading?.trim()) {
        throw new Error("Please enter a section heading.");
      }

      if (content.stats.length === 0) {
        throw new Error(
          "Please add at least one achievement card."
        );
      }

      const cleanedStats = content.stats.map(
        (stat, index) => {
          if (
            !stat.value?.trim() ||
            !stat.label?.trim()
          ) {
            throw new Error(
              `Please complete the number and title for achievement ${index + 1}.`
            );
          }

          return {
            ...stat,
            value: stat.value.trim(),
            label: stat.label.trim(),
            description: (stat.description || "").trim(),
            sortOrder: index + 1,
          };
        }
      );

      const dataToSave = {
        eyebrow: content.eyebrow.trim(),
        heading: content.heading.trim(),
        description: content.description.trim(),
        footnote: content.footnote.trim(),
        isActive: content.isActive,
        stats: cleanedStats,
        updatedAt: new Date().toISOString(),
      };

      await setDoc(
        doc(db, "achievementsSection", "content"),
        dataToSave
      );

      setContent(dataToSave);

      setSuccess(
        "Achievements section saved successfully."
      );
    } catch (err) {
      console.error(
        "Error saving achievements:",
        err
      );

      setError(
        err.message ||
          "Unable to save achievements. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  // ----------------------------------------------
  // RESET TO DEFAULT CONTENT
  // ----------------------------------------------

  const handleReset = () => {
    const confirmed = window.confirm(
      "Reset the editor to the original default achievements? Save afterward to publish this reset."
    );

    if (!confirmed) return;

    setContent(
      JSON.parse(
        JSON.stringify(DEFAULT_ACHIEVEMENTS_CONTENT)
      )
    );

    setSuccess("");
    setError("");
  };

  // ----------------------------------------------
  // LOADING SCREEN
  // ----------------------------------------------

  if (loading) {
    return (
      <div className="flex min-h-[350px] items-center justify-center">
        <LoaderCircle
          className="animate-spin text-brand-gold"
          size={28}
        />

        <span className="ml-3 text-sm text-neutral-muted">
          Loading achievements...
        </span>
      </div>
    );
  }

  // ----------------------------------------------
  // MANAGER UI
  // ----------------------------------------------

  return (
    <div className="space-y-8">

      {/* PAGE HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-gold">
            Homepage Management
          </p>

          <h1 className="mt-2 font-heading text-2xl font-bold text-brand-charcoal sm:text-3xl">
            Achievements Section
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-6 text-neutral-muted">
            Manage your company achievements, statistics,
            section text and display order.
          </p>
        </div>

        {/* SECTION VISIBILITY */}
        <button
          type="button"
          onClick={() =>
            updateContent(
              "isActive",
              !content.isActive
            )
          }
          className={`inline-flex w-fit items-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-semibold transition ${
            content.isActive
              ? "border-green-200 bg-green-50 text-green-700"
              : "border-brand-red/30 bg-brand-red/10 text-brand-red"
          }`}
        >
          {content.isActive ? (
            <Eye size={16} />
          ) : (
            <EyeOff size={16} />
          )}

          {content.isActive
            ? "Section Visible"
            : "Section Hidden"}
        </button>

      </div>

      {/* STATUS MESSAGES */}
      {error && (
        <div className="rounded-lg border border-brand-red/30 bg-brand-red/10 px-4 py-3 text-sm text-brand-red">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {success}
        </div>
      )}

      {/* SECTION TEXT SETTINGS */}
      <div className="rounded-xl border border-neutral-border bg-neutral-white p-5 sm:p-7">

        <div className="mb-6">
          <h2 className="font-heading text-lg font-semibold text-brand-charcoal">
            Section Content
          </h2>

          <p className="mt-1 text-xs text-neutral-muted">
            Edit the heading and introduction displayed above the achievement cards.
          </p>
        </div>

        <div className="grid gap-5">

          <FormField
            label="Eyebrow Text"
            value={content.eyebrow}
            onChange={(value) =>
              updateContent("eyebrow", value)
            }
            placeholder="OUR JOURNEY IN NUMBERS"
          />

          <FormField
            label="Section Heading"
            value={content.heading}
            onChange={(value) =>
              updateContent("heading", value)
            }
            placeholder="Our Achievements"
          />

          <FormField
            label="Section Description"
            value={content.description}
            onChange={(value) =>
              updateContent("description", value)
            }
            placeholder="Enter section description"
            rows={3}
          />

          <FormField
            label="Footnote"
            value={content.footnote}
            onChange={(value) =>
              updateContent("footnote", value)
            }
            placeholder="Optional disclaimer or supporting text"
            rows={2}
            helpText="Leave empty if you do not need a footnote."
          />

        </div>
      </div>

      {/* ACHIEVEMENT CARDS MANAGER */}
      <div className="space-y-5">

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

          <div>
            <h2 className="font-heading text-lg font-semibold text-brand-charcoal">
              Achievement Cards
            </h2>

            <p className="mt-1 text-xs text-neutral-muted">
              Add, edit, reorder or remove achievement cards.
            </p>
          </div>

          <button
            type="button"
            onClick={addStat}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-charcoal px-4 py-3 text-xs font-semibold text-neutral-white transition hover:bg-brand-charcoal/90"
          >
            <Plus size={16} />
            Add Achievement
          </button>

        </div>

        {content.stats.map((stat, index) => {
          const SelectedIcon =
            iconOptions.find(
              (item) => item.value === stat.icon
            )?.icon || Award;

          return (
            <div
              key={stat.id}
              className="overflow-hidden rounded-xl border border-neutral-border bg-neutral-white"
            >

              {/* CARD HEADER */}
              <div className="flex items-center justify-between border-b border-neutral-border bg-brand-offwhite px-4 py-4 sm:px-6">

                <div className="flex items-center gap-3">

                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-gold/15 text-brand-gold">
                    <SelectedIcon size={19} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-brand-charcoal">
                      Achievement {index + 1}
                    </p>

                    <p className="text-[10px] text-neutral-muted">
                      {stat.label || "Untitled achievement"}
                    </p>
                  </div>

                </div>

                <div className="flex items-center gap-1">

                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() =>
                      moveStat(index, -1)
                    }
                    title="Move up"
                    className="rounded-md p-2 text-neutral-muted hover:bg-neutral-white disabled:opacity-30"
                  >
                    <ChevronUp size={17} />
                  </button>

                  <button
                    type="button"
                    disabled={
                      index === content.stats.length - 1
                    }
                    onClick={() =>
                      moveStat(index, 1)
                    }
                    title="Move down"
                    className="rounded-md p-2 text-neutral-muted hover:bg-neutral-white disabled:opacity-30"
                  >
                    <ChevronDown size={17} />
                  </button>

                  <button
                    type="button"
                    onClick={() => deleteStat(stat.id)}
                    title="Delete achievement"
                    className="rounded-md p-2 text-brand-red transition hover:bg-brand-red/10"
                  >
                    <Trash2 size={17} />
                  </button>

                </div>

              </div>

              {/* CARD FORM */}
              <div className="grid gap-5 p-4 sm:grid-cols-2 sm:p-6">

                <FormField
                  label="Achievement Number / Value"
                  value={stat.value}
                  onChange={(value) =>
                    updateStat(stat.id, "value", value)
                  }
                  placeholder="200+"
                />

                <FormField
                  label="Achievement Title"
                  value={stat.label}
                  onChange={(value) =>
                    updateStat(stat.id, "label", value)
                  }
                  placeholder="Solar Installations"
                />

                {/* ICON SELECTOR */}
                <div>
                  <label className="mb-2 block text-xs font-semibold text-brand-charcoal">
                    Achievement Icon
                  </label>

                  <select
                    value={stat.icon}
                    onChange={(event) =>
                      updateStat(
                        stat.id,
                        "icon",
                        event.target.value
                      )
                    }
                    className="w-full rounded-lg border border-neutral-border bg-neutral-white px-4 py-3 text-sm text-brand-charcoal outline-none focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/10"
                  >
                    {iconOptions.map((option) => (
                      <option
                        key={option.value}
                        value={option.value}
                      >
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <FormField
                    label="Achievement Description"
                    value={stat.description}
                    onChange={(value) =>
                      updateStat(
                        stat.id,
                        "description",
                        value
                      )
                    }
                    placeholder="Enter a short achievement description"
                    rows={2}
                  />
                </div>

              </div>

            </div>
          );
        })}

      </div>

      {/* PREVIEW NOTE */}
      <div className="rounded-lg border border-neutral-border bg-brand-offwhite p-4">
        <div className="flex items-start gap-3">
          <GripVertical
            size={18}
            className="mt-0.5 text-brand-gold"
          />

          <p className="text-xs leading-6 text-neutral-muted">
            The cards will appear on your homepage in the
            order shown above. Use the up and down arrows
            to rearrange them. Your changes are not published
            until you click Save Changes.
          </p>
        </div>
      </div>

      {/* ACTION BUTTONS */}
      <div className="flex flex-col-reverse gap-3 border-t border-neutral-border pt-6 sm:flex-row sm:items-center sm:justify-between">

        <button
          type="button"
          onClick={handleReset}
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-neutral-border bg-neutral-white px-5 py-3 text-xs font-semibold text-neutral-muted transition hover:bg-brand-offwhite disabled:opacity-50"
        >
          <RotateCcw size={15} />
          Reset Defaults
        </button>

        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-gold px-7 py-3 text-sm font-bold text-brand-charcoal shadow-sm transition hover:bg-brand-gold/90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? (
            <LoaderCircle
              size={17}
              className="animate-spin"
            />
          ) : (
            <Save size={17} />
          )}

          {saving ? "Saving..." : "Save Changes"}
        </button>

      </div>

    </div>
  );
};

export default AchievementsManager;