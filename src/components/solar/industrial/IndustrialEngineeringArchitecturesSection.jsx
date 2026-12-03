import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Layers,
  Sun,
  Cpu,
  CheckCircle2,
  ArrowUpRight,
  Factory,
  FlaskConical,
  Scissors,
  Snowflake,
  Utensils,
  Car,
  Zap,
  ShieldCheck,
  Gauge,
  Wrench,
} from "lucide-react";

const ARCH_KEYS = ["tin-shed", "ground-mount", "ht-dg-sync"];
const ARCH_INTERVAL_MS = 6000;
const INDUSTRY_INTERVAL_MS = 5000;

const PLANT_ARCHITECTURES = {
  "tin-shed": {
    id: "tin-shed",
    tabLabel: "Industrial Tin-Shed",
    badge: "Zero Roof Penetration",
    title: "Non-Penetrating Shed Arrays Built for High Wind Loads.",
    summary:
      "Turn expansive factory and warehouse metal roofs into high-yield power plants using standing-seam clamps and anodized aluminum mini-rails—zero drilling, zero seepage, and minimal dead load.",
    imageUrl:
      "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1400&q=85",
    imageAlt: "Industrial tin-shed rooftop solar panel array",
    heroStatLabel: "Roof Integrity",
    heroStatValue: "100% Leak-Free",
    icon: Layers,
    meters: [
      { label: "Structural Dead Load Impact", value: "Ultra-Low", width: "22%" },
      { label: "Wind-Load Engineering", value: "Up to 180 km/h", width: "92%" },
      { label: "Installation Speed", value: "Fast-Track", width: "88%" },
    ],
    highlights: [
      "Standing-seam & trapezoidal non-penetrating clamps preserve roof warranties",
      "Walkways, lifelines, and safety rails integrated for routine O&M cleaning",
      "Pre-installation structural load audit by certified civil engineers",
    ],
    ctaLabel: "Discuss Tin-Shed EPC",
  },
  "ground-mount": {
    id: "ground-mount",
    tabLabel: "Ground-Mount Captive",
    badge: "Multi-MW Scalability",
    title: "High-Yield Bifacial Plants on Unused Industrial Land.",
    summary:
      "When rooftop area is constrained, ground-mounted captive solar unlocks megawatt-scale generation with optimal tilt angles, bifacial gain, and easy maintenance access.",
    imageUrl:
      "https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=1400&q=85",
    imageAlt: "Ground-mounted industrial captive solar power plant",
    heroStatLabel: "Typical Scale",
    heroStatValue: "500 kW – 5 MW+",
    icon: Sun,
    meters: [
      { label: "Annual Yield Optimization", value: "Maximum", width: "96%" },
      { label: "Bifacial Module Gain", value: "+8% – 15%", width: "85%" },
      { label: "Cleaning & O&M Access", value: "Ground-Level", width: "95%" },
    ],
    highlights: [
      "Hot-dip galvanized pile/ballasted foundations tailored to soil bearing capacity",
      "Bifacial TOPCon / Mono-PERC modules for superior high-temperature output",
      "Perimeter fencing, earthing grid, and lightning arrestors built to IS norms",
    ],
    ctaLabel: "Discuss Ground-Mount EPC",
  },
  "ht-dg-sync": {
    id: "ht-dg-sync",
    tabLabel: "HT & DG-PV Sync",
    badge: "11 kV / 33 kV Integration",
    title: "Seamless HT Tie-In & Diesel Generator Synchronization.",
    summary:
      "Engineered for continuous-process factories running high-tension feeders and backup DG sets—synchronizing solar directly with your LT/HT panels to cut both grid and diesel costs.",
    imageUrl:
      "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?auto=format&fit=crop&w=1400&q=85",
    imageAlt: "High-tension industrial solar electrical synchronization",
    heroStatLabel: "Grid Interface",
    heroStatValue: "11 kV / 33 kV",
    icon: Cpu,
    meters: [
      { label: "DG Fuel Reduction (Daytime)", value: "Up to 45%", width: "84%" },
      { label: "Reverse-Power Protection", value: "Automated", width: "98%" },
      { label: "SCADA & Telemetry Visibility", value: "Real-Time", width: "94%" },
    ],
    highlights: [
      "Intelligent DG-PV controller maintains safe minimum DG loading (30%+)",
      "Dedicated step-up transformers, VCBs, and CEIG-approved protection relays",
      "Live string-level SCADA alerts for plant maintenance teams",
    ],
    ctaLabel: "Discuss HT / DG Sync",
  },
};

const INDUSTRIAL_SECTORS = [
  {
    id: "manufacturing",
    title: "Manufacturing & Engineering",
    shortLabel: "Manufacturing",
    icon: Factory,
    imageUrl:
      "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=1600&q=85",
    headline: "Lower Per-Unit Production Power Costs.",
    description:
      "CNC machining, fabrication, and heavy assembly lines run high daytime loads. Captive solar locks in predictable energy costs for 25 years and sharpens export competitiveness.",
    loadProfile: "High Daytime / 2-Shift",
    typicalScale: "200 kW – 2 MW",
    keyFeature: "HT / LT Panel Sync",
  },
  {
    id: "pharma",
    title: "Pharma & Chemical Units",
    shortLabel: "Pharma",
    icon: FlaskConical,
    imageUrl:
      "https://images.unsplash.com/photo-1532187863486-abf9dbad1b69?auto=format&fit=crop&w=1600&q=85",
    headline: "Clean Energy for Cleanroom & HVAC Loads.",
    description:
      "Pharmaceutical plants run continuous chillers, AHUs, and cleanrooms. Solar offsets heavy daytime cooling tariffs while supporting global ESG and green-supply-chain audits.",
    loadProfile: "24/7 Continuous",
    typicalScale: "300 kW – 3 MW",
    keyFeature: "DG-PV + SCADA",
  },
  {
    id: "textiles",
    title: "Textiles & Spinning Mills",
    shortLabel: "Textiles",
    icon: Scissors,
    imageUrl:
      "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?auto=format&fit=crop&w=1600&q=85",
    headline: "High-Capacity Shed Arrays for Energy-Intensive Mills.",
    description:
      "Power is one of the largest operating expenses in spinning and weaving. Expansive mill sheds allow massive rooftop solar deployment with rapid 3-year payback.",
    loadProfile: "Continuous High Load",
    typicalScale: "500 kW – 5 MW",
    keyFeature: "Wide Tin-Shed Arrays",
  },
  {
    id: "cold-storage",
    title: "Cold Storage & Agro Hubs",
    shortLabel: "Cold Storage",
    icon: Snowflake,
    imageUrl:
      "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1600&q=85",
    headline: "Peak Solar Matches Peak Afternoon Cooling.",
    description:
      "Refrigeration compressors work hardest during peak summer afternoons—the exact hours your solar plant generates maximum kWh output.",
    loadProfile: "Summer Peak Cooling",
    typicalScale: "150 kW – 1 MW",
    keyFeature: "Non-Penetrating Clamps",
  },
  {
    id: "food-processing",
    title: "Food & Beverage Plants",
    shortLabel: "Food & Bev",
    icon: Utensils,
    imageUrl:
      "https://images.unsplash.com/photo-1565793298595-6a879b1d9492?auto=format&fit=crop&w=1600&q=85",
    headline: "Reliable Daytime Power for Processing Lines.",
    description:
      "Offsetting daytime packaging, milling, and refrigeration tariffs cuts unit production costs while strengthening sustainability credentials for retail buyers.",
    loadProfile: "Daytime Processing",
    typicalScale: "150 kW – 1.5 MW",
    keyFeature: "Zero-Downtime Tie-In",
  },
  {
    id: "automotive",
    title: "Auto & Ancillary Plants",
    shortLabel: "Automotive",
    icon: Car,
    imageUrl:
      "https://images.unsplash.com/photo-1565043666747-69f6646db940?auto=format&fit=crop&w=1600&q=85",
    headline: "Meet OEM Green-Manufacturing Mandates.",
    description:
      "Tier-1 and Tier-2 automotive suppliers face growing Scope-2 emission targets from global OEMs. Captive solar delivers verified carbon reduction alongside strong IRR.",
    loadProfile: "2-Shift / 3-Shift",
    typicalScale: "250 kW – 2 MW",
    keyFeature: "ESG Carbon Reporting",
  },
];

const IndustrialEngineeringArchitecturesSection = () => {
  const [activeArchKey, setActiveArchKey] = useState("tin-shed");
  const [isArchPaused, setIsArchPaused] = useState(false);

  const [activeSectorId, setActiveSectorId] = useState(
    INDUSTRIAL_SECTORS[0].id
  );
  const [isSectorPaused, setIsSectorPaused] = useState(false);

  // Auto-cycle Plant Architectures unless hovered
  useEffect(() => {
    if (isArchPaused) return;

    const timer = window.setInterval(() => {
      setActiveArchKey((prev) => {
        const nextIdx = (ARCH_KEYS.indexOf(prev) + 1) % ARCH_KEYS.length;
        return ARCH_KEYS[nextIdx];
      });
    }, ARCH_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [isArchPaused, activeArchKey]);

  // Auto-cycle Industrial Sectors unless hovered
  useEffect(() => {
    if (isSectorPaused) return;

    const timer = window.setInterval(() => {
      setActiveSectorId((prev) => {
        const currentIdx = INDUSTRIAL_SECTORS.findIndex((s) => s.id === prev);
        const nextIdx = (currentIdx + 1) % INDUSTRIAL_SECTORS.length;
        return INDUSTRIAL_SECTORS[nextIdx].id;
      });
    }, INDUSTRY_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [isSectorPaused, activeSectorId]);

  const activeArch = PLANT_ARCHITECTURES[activeArchKey];
  const ArchIcon = activeArch.icon;

  const activeSector =
    INDUSTRIAL_SECTORS.find((s) => s.id === activeSectorId) ||
    INDUSTRIAL_SECTORS[0];
  const ActiveSectorIcon = activeSector.icon;

  return (
    <section className="border-b border-neutral-border bg-brand-offwhite py-20 lg:py-28">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 xl:px-8">
        {/* ================= PART 1: AUTO-CYCLING PLANT ARCHITECTURES ================= */}
        <div
          onMouseEnter={() => setIsArchPaused(true)}
          onMouseLeave={() => setIsArchPaused(false)}
        >
          <div className="flex flex-col justify-between gap-6 border-b border-neutral-border pb-8 lg:flex-row lg:items-end">
            <div>
              <p className="font-sans text-xs font-semibold uppercase tracking-[0.22em] text-brand-gold">
                02 · Plant Engineering
              </p>
              <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-brand-charcoal sm:text-4xl">
                Industrial Architectures{" "}
                <span className="text-brand-gold">Built to Last 25 Years.</span>
              </h2>
            </div>

            {/* Spring-Animated Pill Switcher */}
            <div className="inline-flex flex-wrap gap-1 rounded-2xl border border-neutral-border bg-neutral-white p-1.5 shadow-sm sm:rounded-full">
              {Object.values(PLANT_ARCHITECTURES).map((arch) => {
                const Icon = arch.icon;
                const isSelected = activeArchKey === arch.id;
                return (
                  <button
                    key={arch.id}
                    type="button"
                    onClick={() => setActiveArchKey(arch.id)}
                    className={`relative flex items-center gap-2 rounded-full px-4 py-2.5 font-sans text-xs font-bold transition-colors sm:px-5 sm:text-sm ${
                      isSelected
                        ? "text-brand-charcoal"
                        : "text-neutral-muted hover:text-brand-charcoal"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="industrialArchPill"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 30,
                        }}
                        className="absolute inset-0 rounded-full bg-brand-gold"
                      />
                    )}
                    <Icon size={15} className="relative z-10" />
                    <span className="relative z-10">{arch.tabLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dynamic Architecture Split Stage */}
          <div className="relative mt-10 overflow-hidden rounded-3xl border border-neutral-border bg-neutral-white shadow-sm">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeArch.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: "easeInOut" }}
                className="grid lg:grid-cols-12"
              >
                {/* Left Visual Photography Panel */}
                <div className="relative min-h-[300px] overflow-hidden bg-brand-charcoal lg:col-span-5 lg:min-h-[480px]">
                  <img
                    src={activeArch.imageUrl}
                    alt={activeArch.imageAlt}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover object-center"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-brand-charcoal via-brand-charcoal/45 to-brand-charcoal/15"
                    aria-hidden="true"
                  />

                  <div className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-8">
                    <span className="inline-flex w-fit items-center gap-2 rounded-full border border-neutral-white/20 bg-brand-charcoal/70 px-3.5 py-1.5 font-sans text-xs font-semibold text-brand-gold backdrop-blur-md">
                      <ArchIcon size={14} />
                      <span>{activeArch.badge}</span>
                    </span>

                    <div className="rounded-2xl border border-neutral-white/15 bg-brand-charcoal/80 p-5 backdrop-blur-md">
                      <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-gold">
                        {activeArch.heroStatLabel}
                      </p>
                      <p className="mt-1 font-heading text-3xl font-bold text-neutral-white sm:text-4xl">
                        {activeArch.heroStatValue}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Right Engineering Specs & Highlights */}
                <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7 lg:p-10">
                  <div>
                    <h3 className="font-heading text-2xl font-bold text-brand-charcoal sm:text-3xl">
                      {activeArch.title}
                    </h3>
                    <p className="mt-3 font-sans text-sm leading-7 text-neutral-muted sm:text-base">
                      {activeArch.summary}
                    </p>

                    {/* Animated Performance Meters */}
                    <div className="mt-7 space-y-4 rounded-2xl border border-neutral-border bg-brand-offwhite p-5">
                      {activeArch.meters.map((meter) => (
                        <div key={meter.label}>
                          <div className="flex items-center justify-between text-xs font-semibold sm:text-sm">
                            <span className="text-brand-charcoal">
                              {meter.label}
                            </span>
                            <span className="text-brand-gold">
                              {meter.value}
                            </span>
                          </div>
                          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-neutral-border">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: meter.width }}
                              transition={{ duration: 0.6, ease: "easeOut" }}
                              className="h-full rounded-full bg-brand-gold"
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Key Engineering Takeaways */}
                    <ul className="mt-6 space-y-2.5">
                      {activeArch.highlights.map((point) => (
                        <li
                          key={point}
                          className="flex items-start gap-2.5 font-sans text-sm text-brand-charcoal"
                        >
                          <CheckCircle2
                            size={17}
                            className="mt-0.5 shrink-0 text-brand-gold"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-neutral-border pt-6">
                    <Link
                      to={`/contact?service=industrial-${activeArch.id}`}
                      className="group inline-flex items-center gap-2 rounded-full bg-brand-gold px-7 py-3.5 font-sans text-sm font-semibold text-brand-charcoal transition-all duration-200 hover:bg-brand-charcoal hover:text-neutral-white"
                    >
                      <span>{activeArch.ctaLabel}</span>
                      <ArrowUpRight
                        size={17}
                        className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </Link>

                    <span className="inline-flex items-center gap-1.5 font-sans text-xs font-medium text-neutral-muted">
                      <Wrench size={14} className="text-brand-gold" />
                      Structural &amp; electrical audit included
                    </span>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Auto-cycle progress bar */}
            {!isArchPaused && (
              <motion.div
                key={`arch-progress-${activeArchKey}`}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{
                  duration: ARCH_INTERVAL_MS / 1000,
                  ease: "linear",
                }}
                style={{ transformOrigin: "left" }}
                className="h-1 w-full bg-brand-gold"
              />
            )}
          </div>
        </div>

        {/* ================= PART 2: AUTO-CYCLING INDUSTRIAL SECTORS ================= */}
        <div
          className="mt-20"
          onMouseEnter={() => setIsSectorPaused(true)}
          onMouseLeave={() => setIsSectorPaused(false)}
        >
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="font-sans text-xs font-semibold uppercase tracking-[0.22em] text-brand-gold">
                Industries We Power
              </p>
              <h3 className="mt-2 font-heading text-3xl font-bold tracking-tight text-brand-charcoal sm:text-4xl">
                Proven Across{" "}
                <span className="text-brand-gold">High-Load Facilities.</span>
              </h3>
            </div>

            <p className="max-w-md font-sans text-sm text-neutral-muted">
              Auto-cycles across key industrial verticals—click any sector or
              hover to pause and review plant sizing.
            </p>
          </div>

          {/* Interactive Sector Selector Bar */}
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {INDUSTRIAL_SECTORS.map((sector) => {
              const Icon = sector.icon;
              const isSelected = sector.id === activeSectorId;
              return (
                <button
                  key={sector.id}
                  type="button"
                  onClick={() => setActiveSectorId(sector.id)}
                  className={`group flex items-center gap-3 rounded-2xl border px-4 py-3.5 text-left transition-all duration-200 ${
                    isSelected
                      ? "border-brand-charcoal bg-brand-charcoal text-neutral-white shadow-md"
                      : "border-neutral-border bg-neutral-white text-brand-charcoal hover:border-brand-gold"
                  }`}
                >
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition-colors ${
                      isSelected
                        ? "bg-brand-gold text-brand-charcoal"
                        : "bg-brand-offwhite text-brand-gold group-hover:bg-brand-gold/15"
                    }`}
                  >
                    <Icon size={18} />
                  </div>
                  <span className="truncate font-heading text-xs font-bold sm:text-sm">
                    {sector.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Cinematic Full-Width Sector Stage */}
          <div className="relative mt-6 overflow-hidden rounded-3xl bg-brand-charcoal text-neutral-white">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSector.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.4, ease: "easeInOut" }}
                className="relative flex min-h-[440px] items-end sm:min-h-[480px]"
              >
                <img
                  src={activeSector.imageUrl}
                  alt={activeSector.title}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover object-center"
                />

                {/* Architectural Gradient Overlay */}
                <div
                  className="absolute inset-0 bg-gradient-to-t from-brand-charcoal via-brand-charcoal/75 to-brand-charcoal/25"
                  aria-hidden="true"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-r from-brand-charcoal/90 via-brand-charcoal/45 to-transparent"
                  aria-hidden="true"
                />

                {/* Overlaid Content */}
                <div className="relative z-10 grid w-full gap-8 p-6 sm:p-10 lg:grid-cols-12 lg:items-end lg:p-12">
                  <div className="lg:col-span-7">
                    <div className="inline-flex items-center gap-2 rounded-full border border-brand-gold/40 bg-brand-charcoal/70 px-3.5 py-1.5 font-sans text-xs font-semibold uppercase tracking-[0.16em] text-brand-gold backdrop-blur-md">
                      <ActiveSectorIcon size={14} />
                      <span>{activeSector.title}</span>
                    </div>

                    <h4 className="mt-4 font-heading text-2xl font-bold leading-tight text-neutral-white sm:text-4xl">
                      {activeSector.headline}
                    </h4>

                    <p className="mt-3 max-w-xl font-sans text-sm leading-relaxed text-neutral-border/90 sm:text-base">
                      {activeSector.description}
                    </p>
                  </div>

                  {/* Right Floating Spec Cards + CTA */}
                  <div className="space-y-4 lg:col-span-5">
                    <div className="grid grid-cols-3 gap-3">
                      <div className="rounded-2xl border border-neutral-white/15 bg-brand-charcoal/75 p-3.5 backdrop-blur-md">
                        <Gauge size={15} className="text-brand-gold" />
                        <p className="mt-2 font-sans text-[10px] uppercase tracking-wider text-neutral-border/70">
                          Load Profile
                        </p>
                        <p className="mt-0.5 font-heading text-xs font-bold text-neutral-white sm:text-sm">
                          {activeSector.loadProfile}
                        </p>
                      </div>

                      <div className="rounded-2xl border border-neutral-white/15 bg-brand-charcoal/75 p-3.5 backdrop-blur-md">
                        <Zap size={15} className="text-brand-gold" />
                        <p className="mt-2 font-sans text-[10px] uppercase tracking-wider text-neutral-border/70">
                          Typical Scale
                        </p>
                        <p className="mt-0.5 font-heading text-xs font-bold text-neutral-white sm:text-sm">
                          {activeSector.typicalScale}
                        </p>
                      </div>

                      <div className="rounded-2xl border border-neutral-white/15 bg-brand-charcoal/75 p-3.5 backdrop-blur-md">
                        <ShieldCheck size={15} className="text-brand-gold" />
                        <p className="mt-2 font-sans text-[10px] uppercase tracking-wider text-neutral-border/70">
                          Key Feature
                        </p>
                        <p className="mt-0.5 font-heading text-xs font-bold text-neutral-white sm:text-sm">
                          {activeSector.keyFeature}
                        </p>
                      </div>
                    </div>

                    <Link
                      to={`/contact?service=industrial-solar&sector=${activeSector.id}`}
                      className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-gold px-6 py-3.5 font-sans text-sm font-semibold text-brand-charcoal transition-all duration-200 hover:bg-neutral-white"
                    >
                      <span>Request EPC Audit for {activeSector.shortLabel}</span>
                      <ArrowUpRight
                        size={17}
                        className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </Link>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Auto-cycle progress bar */}
            {!isSectorPaused && (
              <motion.div
                key={`ind-sector-progress-${activeSectorId}`}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{
                  duration: INDUSTRY_INTERVAL_MS / 1000,
                  ease: "linear",
                }}
                style={{ transformOrigin: "left" }}
                className="relative z-20 h-1 w-full bg-brand-gold"
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default IndustrialEngineeringArchitecturesSection;