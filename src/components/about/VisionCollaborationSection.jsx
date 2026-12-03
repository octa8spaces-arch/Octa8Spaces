import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { motion, AnimatePresence } from "framer-motion";
import {
  Eye,
  Compass,
  Sparkles,
  ArrowUpRight,
  CheckCircle2,
} from "lucide-react";

import { db } from "../../firebase/firebase";
import { getOptimizedImageUrl } from "../../config/cloudinary";

export const DEFAULT_VISION_MISSION = {
  eyebrow: "Vision & Mission",
  visionTitle:
    "A multi-state organisation recognised for reliability, innovation, and trust.",
  visionSummary:
    "Building a sustainable solar and interior ecosystem across regions where customers, teams, and partners grow together.",
  visionImageUrl: "",
  missionTitle:
    "Accessible clean energy and functional spaces delivered with accountability.",
  missionSummary:
    "Turning complex solar installations, government subsidy steps, and space planning into a smooth, transparent experience.",
  missionImageUrl: "",
  pillars: [
    {
      id: "solar-access",
      tag: "Solar Reach",
      title: "Accessible Solar Adoption",
      highlight: "Homes, businesses & industries",
      detail:
        "Making rooftop solar, grid-connected systems, and PM Surya Ghar guidance straightforward from enquiry to commissioning.",
    },
    {
      id: "interior-craft",
      tag: "Space Design",
      title: "Thoughtful Interior Spaces",
      highlight: "Practical & warm execution",
      detail:
        "Designing functional, aesthetic interiors that maximize usable space without clutter or unnecessary complexity.",
    },
    {
      id: "regional-growth",
      tag: "Multi-State Network",
      title: "Structured Regional Growth",
      highlight: "Telangana · AP · Puducherry",
      detail:
        "Expanding branch coordination, technical accountability, and long-term partner relationships across key markets.",
    },
    {
      id: "partnerships",
      tag: "Ecosystem",
      title: "Strategic Collaborations",
      highlight: "OEMs, EPCs, banks & associates",
      detail:
        "Working alongside equipment makers, financial partners, architects, and regional associates to scale responsibly.",
    },
  ],
  ctaLabel: "Start an Enquiry",
  ctaLink: "/contact",
};

const VisionCollaborationSection = () => {
  const [content, setContent] = useState(DEFAULT_VISION_MISSION);
  const [activeMode, setActiveMode] = useState("vision"); // "vision" | "mission"
  const [activePillarIndex, setActivePillarIndex] = useState(0);

  useEffect(() => {
    let mounted = true;

    const loadVisionMission = async () => {
      try {
        const snap = await getDoc(doc(db, "aboutPage", "visionMission"));
        if (!mounted || !snap.exists()) return;

        const data = snap.data();
        const mergedPillars =
          Array.isArray(data.pillars) && data.pillars.length > 0
            ? data.pillars
            : DEFAULT_VISION_MISSION.pillars;

        setContent({
          ...DEFAULT_VISION_MISSION,
          ...data,
          pillars: mergedPillars,
        });
        setActivePillarIndex(0);
      } catch (err) {
        console.error("Error loading vision & mission:", err);
      }
    };

    loadVisionMission();

    return () => {
      mounted = false;
    };
  }, []);

  const pillars = content.pillars || DEFAULT_VISION_MISSION.pillars;
  const activePillar = pillars[activePillarIndex] || pillars[0];

  const isVision = activeMode === "vision";
  const currentHeadline = isVision ? content.visionTitle : content.missionTitle;
  const currentSummary = isVision
    ? content.visionSummary
    : content.missionSummary;
  const currentImage = isVision
    ? content.visionImageUrl
    : content.missionImageUrl || content.visionImageUrl;

  return (
    <section className="relative overflow-hidden border-t border-neutral-border bg-neutral-white py-20 lg:py-28">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 xl:px-8">
        {/* Top Bar: Eyebrow + Interactive Mode Toggle */}
        <div className="flex flex-col justify-between gap-5 border-b border-neutral-border pb-7 md:flex-row md:items-end">
          <div>
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.22em] text-brand-gold">
              {content.eyebrow || "Vision & Mission"}
            </p>
            <h2 className="mt-2 font-heading text-3xl font-bold tracking-tight text-brand-charcoal sm:text-4xl">
              Direction That Shapes Every Space
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Switch between Vision and Mission"
            className="inline-flex self-start rounded-full border border-neutral-border bg-brand-offwhite p-1 md:self-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={isVision}
              onClick={() => setActiveMode("vision")}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-sans text-xs font-semibold transition-all duration-200 sm:text-sm ${
                isVision
                  ? "bg-brand-charcoal text-neutral-white shadow-sm"
                  : "text-neutral-muted hover:text-brand-charcoal"
              }`}
            >
              <Eye size={15} className={isVision ? "text-brand-gold" : ""} />
              <span>Vision</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={!isVision}
              onClick={() => setActiveMode("mission")}
              className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-sans text-xs font-semibold transition-all duration-200 sm:text-sm ${
                !isVision
                  ? "bg-brand-charcoal text-neutral-white shadow-sm"
                  : "text-neutral-muted hover:text-brand-charcoal"
              }`}
            >
              <Compass
                size={15}
                className={!isVision ? "text-brand-gold" : ""}
              />
              <span>Mission</span>
            </button>
          </div>
        </div>

        {/* Main Interactive Stage: Image-Backed Statement + Pillar Explorer */}
        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* Left: Visual Spotlight Card */}
          <div className="relative flex min-h-[380px] flex-col justify-between overflow-hidden rounded-3xl bg-brand-charcoal p-7 text-neutral-white shadow-lg sm:p-10 lg:col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={`${activeMode}-${currentImage || "default"}`}
                initial={{ opacity: 0.3, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.3 }}
                transition={{ duration: 0.45, ease: "easeOut" }}
                className="pointer-events-none absolute inset-0"
              >
                {currentImage ? (
                  <img
                    src={getOptimizedImageUrl(currentImage, 1400)}
                    alt={isVision ? "OCTA8 SPACES Vision" : "OCTA8 SPACES Mission"}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="h-full w-full bg-gradient-to-br from-brand-charcoal/90 via-brand-charcoal to-brand-charcoal" />
                )}
              </motion.div>
            </AnimatePresence>

            {/* Dark scrim for crisp readability */}
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-charcoal/95 via-brand-charcoal/65 to-brand-charcoal/35"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-brand-gold/20 blur-3xl"
              aria-hidden="true"
            />

            <div className="relative z-10 flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-2 rounded-full border border-brand-gold/40 bg-brand-charcoal/70 px-3.5 py-1.5 font-sans text-xs font-semibold uppercase tracking-[0.18em] text-brand-gold backdrop-blur-sm">
                <Sparkles size={13} />
                {isVision ? "Long-Term Vision" : "Core Mission"}
              </span>

              <span className="font-sans text-xs font-medium text-neutral-white/75">
                0{activePillarIndex + 1} / 0{pillars.length}
              </span>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeMode}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="relative z-10 mt-12 max-w-2xl"
              >
                <h3 className="font-heading text-2xl font-bold leading-snug text-neutral-white sm:text-3xl lg:text-[34px]">
                  {currentHeadline}
                </h3>

                <p className="mt-4 font-sans text-sm leading-7 text-neutral-white/85 sm:text-base">
                  {currentSummary}
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-4">
                  <Link
                    to={content.ctaLink || "/contact"}
                    className="group inline-flex items-center gap-2 rounded-full bg-brand-gold px-6 py-3 font-sans text-sm font-semibold text-brand-charcoal transition-all duration-200 hover:bg-neutral-white"
                  >
                    <span>{content.ctaLabel || "Start an Enquiry"}</span>
                    <ArrowUpRight
                      size={16}
                      className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </Link>

                  <button
                    type="button"
                    onClick={() =>
                      setActiveMode(isVision ? "mission" : "vision")
                    }
                    className="font-sans text-xs font-semibold text-neutral-white/80 underline-offset-4 transition hover:text-brand-gold hover:underline sm:text-sm"
                  >
                    Switch to {isVision ? "Mission" : "Vision"} →
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Right: Interactive Focus Selector + Detail Card */}
          <div className="flex flex-col justify-between gap-5 rounded-3xl border border-neutral-border bg-brand-offwhite p-6 sm:p-8 lg:col-span-5">
            <div>
              <p className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
                Interactive Focus Areas
              </p>
              <p className="mt-1.5 font-sans text-xs text-neutral-muted sm:text-sm">
                Select a focus area to inspect how we execute and collaborate.
              </p>

              {/* Compact Pillar Buttons */}
              <div className="mt-5 grid grid-cols-2 gap-2.5">
                {pillars.map((pillar, idx) => {
                  const selected = idx === activePillarIndex;
                  return (
                    <button
                      key={pillar.id || idx}
                      type="button"
                      onClick={() => setActivePillarIndex(idx)}
                      className={`rounded-2xl border p-3.5 text-left transition-all duration-200 ${
                        selected
                          ? "border-brand-charcoal bg-brand-charcoal text-neutral-white shadow-sm"
                          : "border-neutral-border bg-neutral-white text-brand-charcoal hover:border-brand-gold"
                      }`}
                    >
                      <span
                        className={`block font-sans text-[10px] font-bold uppercase tracking-[0.16em] ${
                          selected ? "text-brand-gold" : "text-neutral-muted"
                        }`}
                      >
                        0{idx + 1} · {pillar.tag}
                      </span>
                      <span className="mt-1 block font-heading text-sm font-bold leading-snug">
                        {pillar.title}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Pillar Inspector */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activePillar?.id || activePillarIndex}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: "easeOut" }}
                className="rounded-2xl border border-neutral-border bg-neutral-white p-5 sm:p-6"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-sans text-xs font-semibold text-brand-gold">
                    <CheckCircle2 size={14} />
                    <span>{activePillar?.highlight}</span>
                  </span>
                </div>

                <h4 className="mt-2.5 font-heading text-xl font-bold text-brand-charcoal">
                  {activePillar?.title}
                </h4>

                <p className="mt-2 font-sans text-sm leading-6 text-neutral-muted">
                  {activePillar?.detail}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
};

export default VisionCollaborationSection;