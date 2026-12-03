import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Briefcase,
  Handshake,
  CheckCircle2,
  ArrowUpRight,
  Building2,
  Stethoscope,
  GraduationCap,
  Store,
  Hotel,
  Warehouse,
  Clock,
  Zap,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";

const MODEL_KEYS = ["capex", "opex"];
const MODEL_INTERVAL_MS = 6000;
const SECTOR_INTERVAL_MS = 5000;

const OWNERSHIP_MODELS = {
  capex: {
    id: "capex",
    tabLabel: "CAPEX · Self-Owned",
    badge: "Maximum 25-Year ROI",
    title: "Own the Plant. Keep 100% of the Savings.",
    summary:
      "You invest in the solar asset upfront (or via business loan), claim 40% Accelerated Depreciation and GST Input Tax Credit, and enjoy virtually free daytime power for 20+ years after payback.",
    imageUrl:
      "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?auto=format&fit=crop&w=1400&q=85",
    imageAlt: "Self-owned commercial rooftop solar installation",
    heroStatLabel: "Typical Payback",
    heroStatValue: "2.5 – 3.5 Yrs",
    icon: Briefcase,
    meters: [
      { label: "25-Year Lifetime Return", value: "95%", width: "95%" },
      { label: "Tax Shield (40% AD + GST ITC)", value: "High", width: "90%" },
      { label: "Upfront Capital Required", value: "Full / Loan", width: "80%" },
    ],
    highlights: [
      "40% Accelerated Depreciation in Year 1 under Income Tax Act",
      "Full asset ownership with 25-year panel output warranty",
      "Highest long-term IRR for profitable commercial entities",
    ],
    ctaLabel: "Request CAPEX Proposal",
  },
  opex: {
    id: "opex",
    tabLabel: "OPEX · Zero Capex",
    badge: "Zero Upfront Capital",
    title: "Pay Only for Solar Power Consumed.",
    summary:
      "Preserve your working capital while cutting electricity bills from Day 1. A third-party investor funds and maintains the system while you pay a lower per-unit solar tariff.",
    imageUrl:
      "https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=1400&q=85",
    imageAlt: "Large-scale commercial solar array under OPEX model",
    heroStatLabel: "Upfront Investment",
    heroStatValue: "₹0 Capex",
    icon: Handshake,
    meters: [
      { label: "Cash-Flow Preservation", value: "100%", width: "100%" },
      { label: "Immediate Tariff Reduction", value: "20% – 40%", width: "75%" },
      { label: "O&M Responsibility on You", value: "Zero", width: "10%" },
    ],
    highlights: [
      "Zero capital lock-in—keep funds focused on core business growth",
      "Predictable per-unit solar tariff locked below DISCOM grid rates",
      "Ideal for large commercial rooftops (typically 100 kW+)",
    ],
    ctaLabel: "Discuss OPEX Eligibility",
  },
};

const COMMERCIAL_SECTORS = [
  {
    id: "offices",
    title: "Offices & IT Parks",
    shortLabel: "Offices",
    icon: Building2,
    imageUrl:
      "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1600&q=85",
    headline: "Match Peak HVAC & Workstation Loads.",
    description:
      "Commercial office buildings consume the bulk of their electricity between 9 AM and 6 PM—mirroring peak solar generation for maximum direct self-consumption.",
    peakHours: "9 AM – 6 PM",
    typicalSize: "25 kW – 250 kW",
    roofFit: "RCC Terrace / Elevated",
  },
  {
    id: "hospitals",
    title: "Hospitals & Clinics",
    shortLabel: "Hospitals",
    icon: Stethoscope,
    imageUrl:
      "https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=1600&q=85",
    headline: "Lower 24/7 Healthcare Energy Overhead.",
    description:
      "Continuous diagnostics, central cooling, and lighting drive steep commercial bills. Rooftop solar offsets daytime demand cleanly without disturbing hospital operations.",
    peakHours: "24/7 Continuous",
    typicalSize: "30 kW – 300 kW",
    roofFit: "RCC & Carport Solar",
  },
  {
    id: "schools",
    title: "Schools & Colleges",
    shortLabel: "Campuses",
    icon: GraduationCap,
    imageUrl:
      "https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1600&q=85",
    headline: "Turn Expansive Campus Roofs Into Savings.",
    description:
      "Educational campuses feature wide, shadow-free roofs and operate almost exclusively during daylight hours—exporting surplus power via net metering on holidays.",
    peakHours: "8 AM – 4 PM",
    typicalSize: "20 kW – 200 kW",
    roofFit: "Wide RCC Blocks",
  },
  {
    id: "retail",
    title: "Showrooms & Retail",
    shortLabel: "Showrooms",
    icon: Store,
    imageUrl:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1600&q=85",
    headline: "Offset High Lighting & AC Tariffs.",
    description:
      "Auto showrooms, supermarkets, and retail plazas face some of the highest commercial slab rates. Solar stabilizes monthly utility costs across every season.",
    peakHours: "10 AM – 9 PM",
    typicalSize: "15 kW – 150 kW",
    roofFit: "RCC / Metal Shed",
  },
  {
    id: "hotels",
    title: "Hotels & Resorts",
    shortLabel: "Hospitality",
    icon: Hotel,
    imageUrl:
      "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1600&q=85",
    headline: "Sustainable Power for Modern Hospitality.",
    description:
      "Power daytime kitchen, laundry, and chiller loads while strengthening your property's green hospitality credentials for corporate and eco-conscious guests.",
    peakHours: "Daytime + Evening",
    typicalSize: "30 kW – 250 kW",
    roofFit: "Elevated Gazebo / RCC",
  },
  {
    id: "warehouses",
    title: "Commercial Warehouses",
    shortLabel: "Warehouses",
    icon: Warehouse,
    imageUrl:
      "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1600&q=85",
    headline: "Non-Penetrating Arrays for Metal Roofs.",
    description:
      "Large logistics hubs and cold-storage sheds unlock high-capacity solar generation using leak-proof, non-penetrating standing-seam mounting clamps.",
    peakHours: "Daytime / Cold Chain",
    typicalSize: "50 kW – 500 kW",
    roofFit: "Non-Penetrating Metal",
  },
];

const CommercialModelsSectorsSection = () => {
  const [activeModelKey, setActiveModelKey] = useState("capex");
  const [isModelPaused, setIsModelPaused] = useState(false);

  const [activeSectorId, setActiveSectorId] = useState(COMMERCIAL_SECTORS[0].id);
  const [isSectorPaused, setIsSectorPaused] = useState(false);

  // Auto-cycle CAPEX / OPEX unless hovered
  useEffect(() => {
    if (isModelPaused) return;

    const timer = window.setInterval(() => {
      setActiveModelKey((prev) => {
        const nextIdx = (MODEL_KEYS.indexOf(prev) + 1) % MODEL_KEYS.length;
        return MODEL_KEYS[nextIdx];
      });
    }, MODEL_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [isModelPaused, activeModelKey]);

  // Auto-cycle Commercial Sectors unless hovered
  useEffect(() => {
    if (isSectorPaused) return;

    const timer = window.setInterval(() => {
      setActiveSectorId((prev) => {
        const currentIdx = COMMERCIAL_SECTORS.findIndex((s) => s.id === prev);
        const nextIdx = (currentIdx + 1) % COMMERCIAL_SECTORS.length;
        return COMMERCIAL_SECTORS[nextIdx].id;
      });
    }, SECTOR_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [isSectorPaused, activeSectorId]);

  const activeModel = OWNERSHIP_MODELS[activeModelKey];
  const ModelIcon = activeModel.icon;

  const activeSector =
    COMMERCIAL_SECTORS.find((s) => s.id === activeSectorId) ||
    COMMERCIAL_SECTORS[0];
  const ActiveSectorIcon = activeSector.icon;

  return (
    <section className="border-b border-neutral-border bg-brand-offwhite py-20 lg:py-28">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 xl:px-8">
        {/* ================= PART 1: INTERACTIVE CAPEX VS OPEX ================= */}
        <div
          onMouseEnter={() => setIsModelPaused(true)}
          onMouseLeave={() => setIsModelPaused(false)}
        >
          <div className="flex flex-col justify-between gap-6 border-b border-neutral-border pb-8 lg:flex-row lg:items-end">
            <div>
              <p className="font-sans text-xs font-semibold uppercase tracking-[0.22em] text-brand-gold">
                02 · Ownership Models
              </p>
              <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-brand-charcoal sm:text-4xl">
                CAPEX or OPEX?{" "}
                <span className="text-brand-gold">
                  Built for Your Balance Sheet.
                </span>
              </h2>
            </div>

            {/* Spring-Animated Pill Switcher */}
            <div className="inline-flex w-fit rounded-full border border-neutral-border bg-neutral-white p-1.5 shadow-sm">
              {Object.values(OWNERSHIP_MODELS).map((model) => {
                const Icon = model.icon;
                const isSelected = activeModelKey === model.id;
                return (
                  <button
                    key={model.id}
                    type="button"
                    onClick={() => setActiveModelKey(model.id)}
                    className={`relative flex items-center gap-2 rounded-full px-5 py-2.5 font-sans text-xs font-bold transition-colors sm:text-sm ${
                      isSelected
                        ? "text-brand-charcoal"
                        : "text-neutral-muted hover:text-brand-charcoal"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="commercialModelPill"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 30,
                        }}
                        className="absolute inset-0 rounded-full bg-brand-gold"
                      />
                    )}
                    <Icon size={15} className="relative z-10" />
                    <span className="relative z-10">{model.tabLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dynamic CAPEX / OPEX Split Visual Stage */}
          <div className="relative mt-10 overflow-hidden rounded-3xl border border-neutral-border bg-neutral-white shadow-sm">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeModel.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: "easeInOut" }}
                className="grid lg:grid-cols-12"
              >
                {/* Left Visual Photography Panel */}
                <div className="relative min-h-[300px] overflow-hidden bg-brand-charcoal lg:col-span-5 lg:min-h-[480px]">
                  <img
                    src={activeModel.imageUrl}
                    alt={activeModel.imageAlt}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover object-center"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-brand-charcoal via-brand-charcoal/45 to-brand-charcoal/15"
                    aria-hidden="true"
                  />

                  <div className="relative z-10 flex h-full flex-col justify-between p-6 sm:p-8">
                    <span className="inline-flex w-fit items-center gap-2 rounded-full border border-neutral-white/20 bg-brand-charcoal/70 px-3.5 py-1.5 font-sans text-xs font-semibold text-brand-gold backdrop-blur-md">
                      <ModelIcon size={14} />
                      <span>{activeModel.badge}</span>
                    </span>

                    <div className="rounded-2xl border border-neutral-white/15 bg-brand-charcoal/80 p-5 backdrop-blur-md">
                      <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-gold">
                        {activeModel.heroStatLabel}
                      </p>
                      <p className="mt-1 font-heading text-3xl font-bold text-neutral-white sm:text-4xl">
                        {activeModel.heroStatValue}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Right Interactive Metrics & Highlights */}
                <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-7 lg:p-10">
                  <div>
                    <h3 className="font-heading text-2xl font-bold text-brand-charcoal sm:text-3xl">
                      {activeModel.title}
                    </h3>
                    <p className="mt-3 font-sans text-sm leading-7 text-neutral-muted sm:text-base">
                      {activeModel.summary}
                    </p>

                    {/* Animated Impact Meters */}
                    <div className="mt-7 space-y-4 rounded-2xl border border-neutral-border bg-brand-offwhite p-5">
                      {activeModel.meters.map((meter) => (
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

                    {/* Key Takeaways */}
                    <ul className="mt-6 space-y-2.5">
                      {activeModel.highlights.map((point) => (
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
                      to={`/contact?service=commercial-${activeModel.id}`}
                      className="group inline-flex items-center gap-2 rounded-full bg-brand-gold px-7 py-3.5 font-sans text-sm font-semibold text-brand-charcoal transition-all duration-200 hover:bg-brand-charcoal hover:text-neutral-white"
                    >
                      <span>{activeModel.ctaLabel}</span>
                      <ArrowUpRight
                        size={17}
                        className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      />
                    </Link>

                    <span className="inline-flex items-center gap-1.5 font-sans text-xs font-medium text-neutral-muted">
                      <TrendingUp size={14} className="text-brand-gold" />
                      Custom financial model included with audit
                    </span>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Auto-cycle progress bar */}
            {!isModelPaused && (
              <motion.div
                key={`model-progress-${activeModelKey}`}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{
                  duration: MODEL_INTERVAL_MS / 1000,
                  ease: "linear",
                }}
                style={{ transformOrigin: "left" }}
                className="h-1 w-full bg-brand-gold"
              />
            )}
          </div>
        </div>

        {/* ================= PART 2: INTERACTIVE SECTOR EXPLORER ================= */}
        <div
          className="mt-20"
          onMouseEnter={() => setIsSectorPaused(true)}
          onMouseLeave={() => setIsSectorPaused(false)}
        >
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <p className="font-sans text-xs font-semibold uppercase tracking-[0.22em] text-brand-gold">
                Where Commercial Solar Excels
              </p>
              <h3 className="mt-2 font-heading text-3xl font-bold tracking-tight text-brand-charcoal sm:text-4xl">
                Explore Your{" "}
                <span className="text-brand-gold">Business Sector.</span>
              </h3>
            </div>

            <p className="max-w-md font-sans text-sm text-neutral-muted">
              Auto-cycles across key sectors—click any industry below or hover
              to pause and explore fit.
            </p>
          </div>

          {/* Interactive Sector Selector Bar */}
          <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {COMMERCIAL_SECTORS.map((sector) => {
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

          {/* Cinematic Full-Width Interactive Sector Stage */}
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
                        <Clock size={15} className="text-brand-gold" />
                        <p className="mt-2 font-sans text-[10px] uppercase tracking-wider text-neutral-border/70">
                          Peak Load
                        </p>
                        <p className="mt-0.5 font-heading text-xs font-bold text-neutral-white sm:text-sm">
                          {activeSector.peakHours}
                        </p>
                      </div>

                      <div className="rounded-2xl border border-neutral-white/15 bg-brand-charcoal/75 p-3.5 backdrop-blur-md">
                        <Zap size={15} className="text-brand-gold" />
                        <p className="mt-2 font-sans text-[10px] uppercase tracking-wider text-neutral-border/70">
                          Typical Size
                        </p>
                        <p className="mt-0.5 font-heading text-xs font-bold text-neutral-white sm:text-sm">
                          {activeSector.typicalSize}
                        </p>
                      </div>

                      <div className="rounded-2xl border border-neutral-white/15 bg-brand-charcoal/75 p-3.5 backdrop-blur-md">
                        <ShieldCheck size={15} className="text-brand-gold" />
                        <p className="mt-2 font-sans text-[10px] uppercase tracking-wider text-neutral-border/70">
                          Roof Fit
                        </p>
                        <p className="mt-0.5 font-heading text-xs font-bold text-neutral-white sm:text-sm">
                          {activeSector.roofFit}
                        </p>
                      </div>
                    </div>

                    <Link
                      to={`/contact?service=commercial-solar&sector=${activeSector.id}`}
                      className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-gold px-6 py-3.5 font-sans text-sm font-semibold text-brand-charcoal transition-all duration-200 hover:bg-neutral-white"
                    >
                      <span>Book Audit for {activeSector.title}</span>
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
                key={`sector-progress-${activeSectorId}`}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{
                  duration: SECTOR_INTERVAL_MS / 1000,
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

export default CommercialModelsSectorsSection;