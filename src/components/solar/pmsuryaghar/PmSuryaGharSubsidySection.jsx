import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Home,
  Building2,
  IndianRupee,
  Zap,
  Maximize2,
  ShieldCheck,
  ArrowUpRight,
  Info,
} from "lucide-react";

const HOME_CAPACITY_PRESETS = [1, 2, 3, 5, 8];
const RWA_CAPACITY_PRESETS = [25, 50, 100, 250, 500];

const CONSUMPTION_GUIDE = [
  {
    units: "0 – 150 units / month",
    capacity: "1 – 2 kW",
    subsidy: "₹30,000 – ₹60,000",
  },
  {
    units: "150 – 300 units / month",
    capacity: "2 – 3 kW",
    subsidy: "₹60,000 – ₹78,000",
  },
  {
    units: "Above 300 units / month",
    capacity: "Above 3 kW",
    subsidy: "₹78,000 (Max Cap)",
  },
];

const formatINR = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

const calculateHomeSubsidy = (kw) => {
  if (kw <= 2) return Math.round(kw * 30000);
  if (kw <= 3) return Math.round(60000 + (kw - 2) * 18000);
  return 78000;
};

const PmSuryaGharSubsidySection = () => {
  const [category, setCategory] = useState("home"); // "home" | "rwa"
  const [homeKw, setHomeKw] = useState(3);
  const [rwaKw, setRwaKw] = useState(50);

  const homeEstimate = useMemo(() => {
    const subsidy = calculateHomeSubsidy(homeKw);
    const monthlyUnits = Math.round(homeKw * 120);
    const roofSqFt = Math.round(homeKw * 100);
    const slabNote =
      homeKw < 3
        ? `₹30,000/kW up to 2 kW${homeKw > 2 ? " + ₹18,000/kW up to 3 kW" : ""}`
        : "Capped at ₹78,000 for 3 kW & above";

    return { subsidy, monthlyUnits, roofSqFt, slabNote };
  }, [homeKw]);

  const rwaEstimate = useMemo(() => {
    const subsidy = rwaKw * 18000;
    const minHouses = Math.ceil(rwaKw / 3);
    const monthlyUnits = Math.round(rwaKw * 120);
    const roofSqFt = Math.round(rwaKw * 100);

    return { subsidy, minHouses, monthlyUnits, roofSqFt };
  }, [rwaKw]);

  const homeSliderPercent = ((homeKw - 1) / (10 - 1)) * 100;
  const rwaSliderPercent = ((rwaKw - 10) / (500 - 10)) * 100;

  return (
    <section className="border-b border-neutral-border bg-neutral-white py-20 lg:py-28">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 xl:px-8">
        {/* Header + Category Switcher */}
        <div className="flex flex-col justify-between gap-6 border-b border-neutral-border pb-8 lg:flex-row lg:items-end">
          <div>
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.22em] text-brand-gold">
              01 · Official Subsidy Calculator
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-brand-charcoal sm:text-4xl">
              Check Your Exact{" "}
              <span className="text-brand-gold">Central Subsidy Slab.</span>
            </h2>
          </div>

          {/* Spring-Animated Toggle: Home vs RWA */}
          <div className="inline-flex w-fit rounded-full border border-neutral-border bg-brand-offwhite p-1.5 shadow-sm">
            {[
              { id: "home", label: "Individual Home", icon: Home },
              { id: "rwa", label: "RWA / Housing Society", icon: Building2 },
            ].map((tab) => {
              const Icon = tab.icon;
              const isSelected = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setCategory(tab.id)}
                  className={`relative flex items-center gap-2 rounded-full px-5 py-2.5 font-sans text-xs font-bold transition-colors sm:text-sm ${
                    isSelected
                      ? "text-brand-charcoal"
                      : "text-neutral-muted hover:text-brand-charcoal"
                  }`}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="pmsgCategoryPill"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 30,
                      }}
                      className="absolute inset-0 rounded-full bg-brand-gold"
                    />
                  )}
                  <Icon size={15} className="relative z-10" />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Interactive Stage */}
        <AnimatePresence mode="wait">
          {category === "home" ? (
            <motion.div
              key="home-mode"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-stretch"
            >
              {/* Left: Capacity Control */}
              <div className="flex flex-col justify-between rounded-3xl border border-neutral-border bg-brand-offwhite p-6 sm:p-8 lg:col-span-5 lg:p-10">
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full border border-neutral-border bg-neutral-white px-3.5 py-1.5 font-sans text-xs font-semibold text-brand-charcoal">
                    <Home size={14} className="text-brand-gold" />
                    <span>Residential Rooftop Capacity</span>
                  </span>

                  <div className="mt-6 flex items-baseline justify-between gap-4">
                    <p className="font-heading text-4xl font-bold tracking-tight text-brand-charcoal sm:text-5xl">
                      {homeKw} kW
                    </p>
                    <span className="font-sans text-xs font-medium text-neutral-muted">
                      On-Grid DCR System
                    </span>
                  </div>

                  {/* Slider */}
                  <div className="mt-8">
                    <input
                      type="range"
                      min={1}
                      max={10}
                      step={1}
                      value={homeKw}
                      onChange={(e) => setHomeKw(Number(e.target.value))}
                      aria-label="Residential solar system capacity in kW"
                      style={{
                        background: `linear-gradient(to right, #CB8E35 0%, #CB8E35 ${homeSliderPercent}%, #E8E1DA ${homeSliderPercent}%, #E8E1DA 100%)`,
                      }}
                      className="h-2 w-full cursor-pointer appearance-none rounded-full accent-brand-gold"
                    />
                    <div className="mt-2.5 flex justify-between font-sans text-xs font-medium text-neutral-muted">
                      <span>1 kW</span>
                      <span>3 kW (Max Subsidy)</span>
                      <span>10 kW</span>
                    </div>
                  </div>

                  {/* Quick Presets */}
                  <div className="mt-7">
                    <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-muted">
                      Popular Home Sizes
                    </p>
                    <div className="mt-3 grid grid-cols-5 gap-2">
                      {HOME_CAPACITY_PRESETS.map((kw) => {
                        const isSelected = homeKw === kw;
                        return (
                          <button
                            key={kw}
                            type="button"
                            onClick={() => setHomeKw(kw)}
                            className={`rounded-xl border px-2 py-2.5 font-sans text-xs font-semibold transition-all duration-200 ${
                              isSelected
                                ? "border-brand-charcoal bg-brand-charcoal text-neutral-white shadow-sm"
                                : "border-neutral-border bg-neutral-white text-brand-charcoal hover:border-brand-gold"
                            }`}
                          >
                            {kw} kW
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="mt-8 border-t border-neutral-border pt-5">
                  <p className="font-sans text-xs leading-relaxed text-neutral-muted">
                    General Category State rates shown (applicable to Telangana,
                    Andhra Pradesh, and Puducherry). Subsidy is credited via
                    Direct Bank Transfer (DBT) after DISCOM net-meter inspection.
                  </p>
                </div>
              </div>

              {/* Right: Live Subsidy Breakdown */}
              <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl bg-brand-charcoal p-6 text-neutral-white sm:p-8 lg:col-span-7 lg:p-10">
                <div
                  className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-gold/15 blur-3xl"
                  aria-hidden="true"
                />

                <div className="relative z-10">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-white/10 pb-6">
                    <div>
                      <p className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
                        Eligible Central Subsidy (DBT)
                      </p>
                      <p className="mt-2 font-heading text-5xl font-bold text-neutral-white sm:text-6xl">
                        {formatINR(homeEstimate.subsidy)}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-brand-gold/35 bg-brand-gold/10 px-4 py-3 text-left sm:text-right">
                      <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-gold">
                        Official Slab Rule
                      </p>
                      <p className="mt-1 font-sans text-xs font-semibold text-neutral-white sm:text-sm">
                        {homeEstimate.slabNote}
                      </p>
                    </div>
                  </div>

                  {/* 3 Key Metrics */}
                  <div className="mt-6 grid gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-neutral-white/10 bg-neutral-white/[0.04] p-4">
                      <div className="flex items-center gap-2 text-xs font-medium text-brand-gold">
                        <Zap size={15} />
                        <span>Est. Generation</span>
                      </div>
                      <p className="mt-2 font-heading text-2xl font-bold text-neutral-white">
                        ~{homeEstimate.monthlyUnits} units
                      </p>
                      <p className="mt-1 font-sans text-xs text-neutral-border/70">
                        Per month (average)
                      </p>
                    </div>

                    <div className="rounded-2xl border border-neutral-white/10 bg-neutral-white/[0.04] p-4">
                      <div className="flex items-center gap-2 text-xs font-medium text-brand-gold">
                        <Maximize2 size={15} />
                        <span>Roof Space Needed</span>
                      </div>
                      <p className="mt-2 font-heading text-2xl font-bold text-neutral-white">
                        ~{homeEstimate.roofSqFt} sq. ft.
                      </p>
                      <p className="mt-1 font-sans text-xs text-neutral-border/70">
                        Shadow-free terrace area
                      </p>
                    </div>

                    <div className="rounded-2xl border border-neutral-white/10 bg-neutral-white/[0.04] p-4">
                      <div className="flex items-center gap-2 text-xs font-medium text-brand-gold">
                        <ShieldCheck size={15} />
                        <span>Module Mandate</span>
                      </div>
                      <p className="mt-2 font-heading text-2xl font-bold text-neutral-white">
                        100% DCR
                      </p>
                      <p className="mt-1 font-sans text-xs text-neutral-border/70">
                        ALMM &amp; NISE verifiable
                      </p>
                    </div>
                  </div>

                  {/* Official MNRE Sizing Guide */}
                  <div className="mt-6 rounded-2xl border border-neutral-white/10 bg-neutral-white/[0.03] p-4">
                    <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-gold">
                      Official MNRE Sizing Guide by Monthly Consumption
                    </p>
                    <div className="mt-3 grid gap-2 sm:grid-cols-3">
                      {CONSUMPTION_GUIDE.map((row) => (
                        <div
                          key={row.units}
                          className="rounded-xl border border-neutral-white/10 bg-brand-charcoal/60 px-3 py-2.5"
                        >
                          <p className="font-sans text-[11px] text-neutral-border/75">
                            {row.units}
                          </p>
                          <p className="mt-0.5 font-heading text-sm font-bold text-neutral-white">
                            {row.capacity}
                          </p>
                          <p className="mt-0.5 font-sans text-[11px] font-medium text-brand-gold">
                            {row.subsidy}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Action Bar */}
                <div className="relative z-10 mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-neutral-white/10 pt-6">
                  <Link
                    to={`/contact?service=pm-surya-ghar&type=home&kw=${homeKw}`}
                    className="group inline-flex items-center gap-2 rounded-full bg-brand-gold px-7 py-3.5 font-sans text-sm font-semibold text-brand-charcoal transition-all duration-200 hover:bg-neutral-white"
                  >
                    <span>Check Eligibility for {homeKw} kW</span>
                    <ArrowUpRight
                      size={17}
                      className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </Link>

                  <span className="font-sans text-xs text-neutral-border/75">
                    Collateral-free bank loan guidance available
                  </span>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="rwa-mode"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-stretch"
            >
              {/* Left: RWA Capacity Control */}
              <div className="flex flex-col justify-between rounded-3xl border border-neutral-border bg-brand-offwhite p-6 sm:p-8 lg:col-span-5 lg:p-10">
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full border border-neutral-border bg-neutral-white px-3.5 py-1.5 font-sans text-xs font-semibold text-brand-charcoal">
                    <Building2 size={14} className="text-brand-gold" />
                    <span>GHS / RWA Common-Facility Plant</span>
                  </span>

                  <div className="mt-6 flex items-baseline justify-between gap-4">
                    <p className="font-heading text-4xl font-bold tracking-tight text-brand-charcoal sm:text-5xl">
                      {rwaKw} kW
                    </p>
                    <span className="font-sans text-xs font-medium text-neutral-muted">
                      Up to 500 kW Cap
                    </span>
                  </div>

                  {/* Slider */}
                  <div className="mt-8">
                    <input
                      type="range"
                      min={10}
                      max={500}
                      step={5}
                      value={rwaKw}
                      onChange={(e) => setRwaKw(Number(e.target.value))}
                      aria-label="RWA common facility solar capacity in kW"
                      style={{
                        background: `linear-gradient(to right, #CB8E35 0%, #CB8E35 ${rwaSliderPercent}%, #E8E1DA ${rwaSliderPercent}%, #E8E1DA 100%)`,
                      }}
                      className="h-2 w-full cursor-pointer appearance-none rounded-full accent-brand-gold"
                    />
                    <div className="mt-2.5 flex justify-between font-sans text-xs font-medium text-neutral-muted">
                      <span>10 kW</span>
                      <span>250 kW</span>
                      <span>500 kW (Max)</span>
                    </div>
                  </div>

                  {/* Quick Presets */}
                  <div className="mt-7">
                    <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-muted">
                      Typical Society Sizes
                    </p>
                    <div className="mt-3 grid grid-cols-5 gap-2">
                      {RWA_CAPACITY_PRESETS.map((kw) => {
                        const isSelected = rwaKw === kw;
                        return (
                          <button
                            key={kw}
                            type="button"
                            onClick={() => setRwaKw(kw)}
                            className={`rounded-xl border px-1.5 py-2.5 font-sans text-xs font-semibold transition-all duration-200 ${
                              isSelected
                                ? "border-brand-charcoal bg-brand-charcoal text-neutral-white shadow-sm"
                                : "border-neutral-border bg-neutral-white text-brand-charcoal hover:border-brand-gold"
                            }`}
                          >
                            {kw} kW
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="mt-8 border-t border-neutral-border pt-5">
                  <p className="font-sans text-xs leading-relaxed text-neutral-muted">
                    Subsidy applies to common facilities (lifts, water pumps,
                    corridor lighting, EV charging) at ₹18,000/kW up to 500 kW
                    (@ 3 kW per house, inclusive of individual resident plants).
                  </p>
                </div>
              </div>

              {/* Right: Live RWA Subsidy Breakdown */}
              <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl bg-brand-charcoal p-6 text-neutral-white sm:p-8 lg:col-span-7 lg:p-10">
                <div
                  className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-gold/15 blur-3xl"
                  aria-hidden="true"
                />

                <div className="relative z-10">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-white/10 pb-6">
                    <div>
                      <p className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
                        Eligible Society Subsidy (DBT)
                      </p>
                      <p className="mt-2 font-heading text-5xl font-bold text-neutral-white sm:text-6xl">
                        {formatINR(rwaEstimate.subsidy)}
                      </p>
                    </div>

                    <div className="rounded-2xl border border-brand-gold/35 bg-brand-gold/10 px-4 py-3 text-left sm:text-right">
                      <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-gold">
                        Official RWA Rate
                      </p>
                      <p className="mt-1 font-sans text-xs font-semibold text-neutral-white sm:text-sm">
                        ₹18,000 / kW (up to 500 kW)
                      </p>
                    </div>
                  </div>

                  {/* 3 RWA Metrics */}
                  <div className="mt-6 grid gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-neutral-white/10 bg-neutral-white/[0.04] p-4">
                      <div className="flex items-center gap-2 text-xs font-medium text-brand-gold">
                        <IndianRupee size={15} />
                        <span>Min. Houses Needed</span>
                      </div>
                      <p className="mt-2 font-heading text-2xl font-bold text-neutral-white">
                        {rwaEstimate.minHouses}+ Flats
                      </p>
                      <p className="mt-1 font-sans text-xs text-neutral-border/70">
                        Based on 3 kW / house cap
                      </p>
                    </div>

                    <div className="rounded-2xl border border-neutral-white/10 bg-neutral-white/[0.04] p-4">
                      <div className="flex items-center gap-2 text-xs font-medium text-brand-gold">
                        <Zap size={15} />
                        <span>Est. Generation</span>
                      </div>
                      <p className="mt-2 font-heading text-2xl font-bold text-neutral-white">
                        ~{rwaEstimate.monthlyUnits.toLocaleString("en-IN")} units
                      </p>
                      <p className="mt-1 font-sans text-xs text-neutral-border/70">
                        For lifts, pumps &amp; EV charging
                      </p>
                    </div>

                    <div className="rounded-2xl border border-neutral-white/10 bg-neutral-white/[0.04] p-4">
                      <div className="flex items-center gap-2 text-xs font-medium text-brand-gold">
                        <Maximize2 size={15} />
                        <span>Roof Space Needed</span>
                      </div>
                      <p className="mt-2 font-heading text-2xl font-bold text-neutral-white">
                        {rwaEstimate.roofSqFt.toLocaleString("en-IN")} sq. ft.
                      </p>
                      <p className="mt-1 font-sans text-xs text-neutral-border/70">
                        Shadow-free terrace area
                      </p>
                    </div>
                  </div>

                  {/* RWA Eligibility Note */}
                  <div className="mt-6 flex items-start gap-3 rounded-2xl border border-neutral-white/10 bg-neutral-white/[0.03] px-4 py-3.5 text-xs leading-relaxed text-neutral-border/85 sm:text-sm">
                    <Info size={18} className="mt-0.5 shrink-0 text-brand-gold" />
                    <span>
                      The 500 kW society cap is inclusive of any individual
                      rooftop solar plants already installed by residents under
                      the scheme. DCR modules and a registered society bank
                      account are mandatory.
                    </span>
                  </div>
                </div>

                {/* Action Bar */}
                <div className="relative z-10 mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-neutral-white/10 pt-6">
                  <Link
                    to={`/contact?service=pm-surya-ghar&type=rwa&kw=${rwaKw}`}
                    className="group inline-flex items-center gap-2 rounded-full bg-brand-gold px-7 py-3.5 font-sans text-sm font-semibold text-brand-charcoal transition-all duration-200 hover:bg-neutral-white"
                  >
                    <span>Request {rwaKw} kW Society Proposal</span>
                    <ArrowUpRight
                      size={17}
                      className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </Link>

                  <span className="font-sans text-xs text-neutral-border/75">
                    Lowers monthly society maintenance bills
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
};

export default PmSuryaGharSubsidySection;