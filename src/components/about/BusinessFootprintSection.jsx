import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { motion, AnimatePresence } from "framer-motion";
import { Sun, Compass, MapPin, Building2, ArrowUpRight } from "lucide-react";

import { db } from "../../firebase/firebase";
import {
  DEFAULT_REGIONS,
} from "../../admincomponents/AboutUs/BusinessFootprintManager";

const CYCLE_INTERVAL_MS = 4500;

const VERTICALS = {
  solar: {
    id: "solar",
    label: "Solar Energy",
    tag: "01 · CLEAN POWER",
    headline: "High-efficiency solar systems built for lasting savings.",
    summary:
      "Tailored for homeowners, businesses, and industries—covering rooftop arrays, grid-connected plants, DCR panels, net metering, and PM Surya Ghar subsidy coordination.",
    highlights: [
      "Residential rooftop & PM Surya Ghar support",
      "Commercial & industrial solar capacity planning",
      "Net metering & documentation assistance",
    ],
    ctaLabel: "Explore Solar Solutions",
    ctaPath: "/solar",
    icon: Sun,
  },
  interiors: {
    id: "interiors",
    label: "Interior Solutions",
    tag: "02 · LIVING & WORKSPACES",
    headline: "Thoughtful, practical interiors that elevate daily spaces.",
    summary:
      "Designed around clean geometry, warmth, and smart space utilization so residential and commercial interiors feel calm, purposeful, and enduring.",
    highlights: [
      "Residential & commercial interior execution",
      "Smart space planning & functional layout flow",
      "Modern, minimal finishes with dependable quality",
    ],
    ctaLabel: "Explore Interior Solutions",
    ctaPath: "/interiors",
    icon: Compass,
  },
};

const StateOutlineBackdrop = ({ region }) => {
  const markerX = region?.marker?.x ?? 180;
  const markerY = region?.marker?.y ?? 160;

  return (
    <div
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Subtle architectural coordinate grid */}
      <svg
        viewBox="0 0 360 320"
        className="h-full w-full"
        preserveAspectRatio="xMidYMid slice"
      >
        <g className="stroke-neutral-border" strokeOpacity="0.08" strokeWidth="1">
          <line x1="0" y1="80" x2="360" y2="80" />
          <line x1="0" y1="160" x2="360" y2="160" />
          <line x1="0" y1="240" x2="360" y2="240" />
          <line x1="90" y1="0" x2="90" y2="320" />
          <line x1="180" y1="0" x2="180" y2="320" />
          <line x1="270" y1="0" x2="270" y2="320" />
        </g>

        {/* Clearly visible low-opacity state outline */}
        <AnimatePresence mode="wait">
          <motion.g
            key={region?.id || region?.name}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.03 }}
            transition={{ duration: 0.55, ease: "easeOut" }}
          >
            {region?.outlinePath && (
              <path
                d={region.outlinePath}
                className="fill-brand-gold stroke-brand-gold"
                fillOpacity="0.14"
                strokeOpacity="0.45"
                strokeWidth="2.2"
                strokeLinejoin="round"
              />
            )}

            <circle
              cx={markerX}
              cy={markerY}
              r="18"
              className="fill-brand-gold"
              fillOpacity="0.18"
            />
            <circle
              cx={markerX}
              cy={markerY}
              r="4.5"
              className="fill-brand-gold"
              fillOpacity="0.75"
            />
          </motion.g>
        </AnimatePresence>
      </svg>

      {/* Light charcoal scrim so outline stays visible while text remains sharp */}
      <div className="absolute inset-0 bg-gradient-to-t from-brand-charcoal/80 via-brand-charcoal/45 to-brand-charcoal/70" />
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-gold/15 blur-3xl" />
    </div>
  );
};

const BusinessFootprintSection = () => {
  const [activeVerticalKey, setActiveVerticalKey] = useState("solar");
  const [regions, setRegions] = useState(DEFAULT_REGIONS);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    let mounted = true;
    const fetchRegions = async () => {
      try {
        const snap = await getDoc(doc(db, "aboutPage", "footprint"));
        if (!mounted || !snap.exists()) return;
        const data = snap.data();
        if (Array.isArray(data.regions) && data.regions.length > 0) {
          setRegions(data.regions);
          setActiveIndex(0);
        }
      } catch (err) {
        console.error("Error loading regions:", err);
      }
    };
    fetchRegions();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (isPaused || regions.length <= 1) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % regions.length);
    }, CYCLE_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [isPaused, regions.length]);

  const activeVertical = VERTICALS[activeVerticalKey];
  const ActiveVerticalIcon = activeVertical.icon;
  const activeRegion = regions[activeIndex] || regions[0];

  return (
    <section className="relative overflow-hidden border-t border-neutral-border bg-brand-offwhite py-20 lg:py-28">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-gold/50 to-transparent"
        aria-hidden="true"
      />

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 xl:px-8">
        {/* Section Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-neutral-border pb-8 md:flex-row md:items-end">
          <div>
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.22em] text-brand-gold">
              Capabilities &amp; Footprint
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-brand-charcoal sm:text-4xl lg:text-[42px]">
              Engineered for Performance.{" "}
              <span className="text-brand-gold">Rooted Across Regions.</span>
            </h2>
          </div>

          <Link
            to="/presence"
            className="inline-flex items-center gap-2 self-start rounded-full border border-brand-charcoal/15 bg-neutral-white px-5 py-2.5 font-sans text-xs font-semibold text-brand-charcoal transition-all duration-200 hover:border-brand-gold hover:bg-brand-charcoal hover:text-neutral-white md:self-auto"
          >
            <span>View Full Presence</span>
            <ArrowUpRight size={15} />
          </Link>
        </div>

        {/* Main 12-Column Editorial Layout */}
        <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:items-stretch lg:gap-8">
          {/* LEFT: Interactive Business Verticals Showcase */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="flex flex-col justify-between rounded-3xl border border-neutral-border bg-neutral-white p-6 shadow-sm sm:p-8 lg:col-span-6 lg:p-10"
          >
            <div>
              <div className="inline-flex rounded-full border border-neutral-border bg-brand-offwhite p-1">
                {Object.values(VERTICALS).map((vertical) => {
                  const isSelected = vertical.id === activeVerticalKey;
                  return (
                    <button
                      key={vertical.id}
                      type="button"
                      onClick={() => setActiveVerticalKey(vertical.id)}
                      className={`rounded-full px-4 py-2 font-sans text-xs font-semibold transition-all duration-200 sm:px-5 ${
                        isSelected
                          ? "bg-brand-charcoal text-neutral-white shadow-sm"
                          : "text-neutral-muted hover:text-brand-charcoal"
                      }`}
                    >
                      {vertical.label}
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeVertical.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25, ease: "easeOut" }}
                  className="mt-7"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-gold/15 text-brand-gold">
                      <ActiveVerticalIcon size={21} />
                    </div>
                    <span className="font-sans text-xs font-bold uppercase tracking-[0.18em] text-brand-gold">
                      {activeVertical.tag}
                    </span>
                  </div>

                  <h3 className="mt-5 font-heading text-2xl font-bold leading-snug text-brand-charcoal sm:text-3xl">
                    {activeVertical.headline}
                  </h3>

                  <p className="mt-3.5 font-sans text-sm leading-7 text-neutral-muted sm:text-base">
                    {activeVertical.summary}
                  </p>

                  <ul className="mt-6 space-y-3 border-t border-neutral-border pt-6">
                    {activeVertical.highlights.map((point) => (
                      <li
                        key={point}
                        className="flex items-center gap-3 font-sans text-sm font-medium text-brand-charcoal"
                      >
                        <span className="h-2 w-2 shrink-0 rounded-full bg-brand-gold" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-neutral-border pt-6">
              <Link
                to={activeVertical.ctaPath}
                className="group inline-flex items-center gap-2 rounded-full bg-brand-gold px-6 py-3 font-sans text-sm font-semibold text-brand-charcoal transition-all duration-200 hover:bg-brand-charcoal hover:text-neutral-white"
              >
                <span>{activeVertical.ctaLabel}</span>
                <ArrowUpRight
                  size={16}
                  className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>

              <span className="font-sans text-xs text-neutral-muted">
                Technology · Trust · Transformation
              </span>
            </div>
          </motion.div>

          {/* RIGHT: Charcoal Regional Presence Hub */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: 0.08, ease: "easeOut" }}
            onMouseEnter={() => setIsPaused(true)}
            onMouseLeave={() => setIsPaused(false)}
            className="relative flex flex-col justify-between overflow-hidden rounded-3xl bg-brand-charcoal p-6 text-neutral-white shadow-lg sm:p-8 lg:col-span-6 lg:p-10"
          >
            <StateOutlineBackdrop region={activeRegion} />

            <div className="relative z-10">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
                  <MapPin size={15} />
                  <span>Multi-State Presence</span>
                </div>
                <span className="rounded-full border border-brand-gold/40 bg-brand-gold/15 px-3 py-1 font-sans text-[11px] font-semibold text-brand-gold">
                  {activeRegion?.badge}
                </span>
              </div>

              <h3 className="mt-4 font-heading text-2xl font-bold text-neutral-white sm:text-3xl">
                Offices &amp; Branch Network
              </h3>

              {/* Dynamic State Tabs + Timer Progress Bar */}
              <div className="mt-6">
                <div className="flex flex-wrap gap-2 rounded-2xl border border-neutral-white/10 bg-neutral-white/[0.05] p-1.5">
                  {regions.map((region, idx) => {
                    const isSelected = idx === activeIndex;
                    return (
                      <button
                        key={region.id || region.name}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        className={`flex-1 rounded-xl px-3 py-2.5 font-sans text-xs font-semibold transition-all duration-200 sm:text-sm ${
                          isSelected
                            ? "bg-brand-gold text-brand-charcoal shadow-sm"
                            : "text-neutral-white/75 hover:bg-neutral-white/5 hover:text-neutral-white"
                        }`}
                      >
                        {region.name}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-2.5 h-1 w-full overflow-hidden rounded-full bg-neutral-white/10">
                  <motion.div
                    key={`${activeIndex}-${isPaused ? "paused" : "running"}`}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={
                      isPaused
                        ? { duration: 0.2 }
                        : { duration: CYCLE_INTERVAL_MS / 1000, ease: "linear" }
                    }
                    style={{ transformOrigin: "left" }}
                    className="h-full w-full bg-brand-gold"
                  />
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeRegion?.id || activeIndex}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: "easeOut" }}
                  className="mt-6 space-y-6"
                >
                  {/* Primary Offices */}
                  <div className="grid gap-3 sm:grid-cols-2">
                    {(activeRegion?.offices || []).map((office, oIdx) => (
                      <div
                        key={`${office.role}-${office.city}-${oIdx}`}
                        className="rounded-2xl border border-neutral-white/15 bg-brand-charcoal/80 p-4 backdrop-blur-[2px]"
                      >
                        <div className="flex items-center gap-2 text-xs font-medium text-brand-gold">
                          <Building2 size={14} />
                          <span>{office.role}</span>
                        </div>
                        <p className="mt-1.5 font-heading text-lg font-bold text-neutral-white">
                          {office.city}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Branch Cities */}
                  <div>
                    <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-white/60">
                      Branches &amp; Operational Towns
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {(activeRegion?.branches || []).map((city) => (
                        <span
                          key={city}
                          className="rounded-full border border-neutral-white/15 bg-brand-charcoal/85 px-3.5 py-1.5 font-sans text-xs font-medium text-neutral-white/90 transition-colors hover:border-brand-gold/60 hover:text-brand-gold"
                        >
                          {city}
                        </span>
                      ))}
                    </div>
                  </div>

                  <p className="border-t border-neutral-white/10 pt-4 font-sans text-xs leading-6 text-neutral-white/80 sm:text-sm">
                    {activeRegion?.note}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="relative z-10 mt-8 flex items-center justify-between border-t border-neutral-white/10 pt-5 font-sans text-xs text-neutral-white/65">
              <span>
                {isPaused ? "Auto-cycle paused" : "Auto-cycling every 4.5s"}
              </span>
              <Link
                to="/contact"
                className="font-semibold text-brand-gold transition-colors hover:text-neutral-white"
              >
                Partner or Enquire →
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default BusinessFootprintSection;