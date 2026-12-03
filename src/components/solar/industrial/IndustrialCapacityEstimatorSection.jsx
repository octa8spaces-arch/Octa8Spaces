import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Factory,
  Zap,
  TrendingUp,
  Leaf,
  Maximize2,
  BadgeCheck,
  ArrowUpRight,
} from "lucide-react";

const CAPACITY_PRESETS = [
  { label: "250 kW", value: 250 },
  { label: "500 kW", value: 500 },
  { label: "1 MW", value: 1000 },
  { label: "2 MW", value: 2000 },
];

const UNITS_PER_KW_PER_YEAR = 1450; // Typical industrial yield (kWh/kW/year)
const INDUSTRIAL_TARIFF = 8.5; // Blended HT industrial tariff (₹/kWh)
const CO2_TONNES_PER_MWH = 0.82; // Grid emission factor (tCO2/MWh)
const SQFT_PER_KW = 95; // Industrial metal shed roof estimate

const formatCapacity = (kw) =>
  kw >= 1000 ? `${(kw / 1000).toFixed(kw % 1000 === 0 ? 0 : 2)} MW` : `${kw} kW`;

const formatCompactINR = (amount) => {
  if (amount >= 10000000) {
    return `₹${(amount / 10000000).toFixed(2)} Cr`;
  }
  return `₹${(amount / 100000).toFixed(1)} Lakh`;
};

const IndustrialCapacityEstimatorSection = () => {
  const [capacityKw, setCapacityKw] = useState(500);

  const estimate = useMemo(() => {
    const annualUnits = capacityKw * UNITS_PER_KW_PER_YEAR;
    const annualMwh = Math.round(annualUnits / 1000);
    const annualSavings = Math.round(annualUnits * INDUSTRIAL_TARIFF);
    const co2OffsetTonnes = Math.round(annualMwh * CO2_TONNES_PER_MWH);
    const roofAreaSqFt = capacityKw * SQFT_PER_KW;
    const groundAcres = (capacityKw / 1000) * 3.5;

    return {
      annualMwh,
      annualSavings,
      co2OffsetTonnes,
      roofAreaSqFt,
      groundAcres: groundAcres.toFixed(1),
    };
  }, [capacityKw]);

  const sliderPercent = ((capacityKw - 100) / (2000 - 100)) * 100;

  return (
    <section className="border-b border-neutral-border bg-neutral-white py-20 lg:py-28">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 xl:px-8">
        {/* Section Heading */}
        <div className="flex flex-col justify-between gap-4 border-b border-neutral-border pb-8 md:flex-row md:items-end">
          <div>
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.22em] text-brand-gold">
              01 · Industrial Plant Estimator
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-brand-charcoal sm:text-4xl">
              Scale Your Generation &amp;{" "}
              <span className="text-brand-gold">ESG Impact.</span>
            </h2>
          </div>

          <p className="max-w-md font-sans text-sm leading-relaxed text-neutral-muted">
            Select your target plant capacity to preview annual MWh output,
            HT tariff savings, footprint, and annual CO₂ reduction.
          </p>
        </div>

        {/* Main 12-Column Interactive Split */}
        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* LEFT: Capacity Slider & Presets */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="flex flex-col justify-between rounded-3xl border border-neutral-border bg-brand-offwhite p-6 sm:p-8 lg:col-span-5 lg:p-10"
          >
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-neutral-border bg-neutral-white px-3.5 py-1.5 font-sans text-xs font-semibold text-brand-charcoal">
                <Factory size={14} className="text-brand-gold" />
                <span>Target Industrial Plant Capacity</span>
              </span>

              <div className="mt-6 flex items-baseline justify-between gap-4">
                <p className="font-heading text-4xl font-bold tracking-tight text-brand-charcoal sm:text-5xl">
                  {formatCapacity(capacityKw)}
                </p>
                <span className="font-sans text-xs font-medium text-neutral-muted">
                  HT / Captive EPC
                </span>
              </div>

              {/* Range Slider */}
              <div className="mt-8">
                <input
                  type="range"
                  min={100}
                  max={2000}
                  step={50}
                  value={capacityKw}
                  onChange={(e) => setCapacityKw(Number(e.target.value))}
                  aria-label="Target industrial solar capacity in kW"
                  style={{
                    background: `linear-gradient(to right, #CB8E35 0%, #CB8E35 ${sliderPercent}%, #E8E1DA ${sliderPercent}%, #E8E1DA 100%)`,
                  }}
                  className="h-2 w-full cursor-pointer appearance-none rounded-full accent-brand-gold"
                />
                <div className="mt-2.5 flex justify-between font-sans text-xs font-medium text-neutral-muted">
                  <span>100 kW</span>
                  <span>1 MW</span>
                  <span>2 MW</span>
                </div>
              </div>

              {/* Quick Capacity Presets */}
              <div className="mt-7">
                <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-muted">
                  Common Industrial Scales
                </p>
                <div className="mt-3 grid grid-cols-4 gap-2">
                  {CAPACITY_PRESETS.map((preset) => {
                    const isSelected = capacityKw === preset.value;
                    return (
                      <button
                        key={preset.value}
                        type="button"
                        onClick={() => setCapacityKw(preset.value)}
                        className={`rounded-xl border px-2 py-2.5 font-sans text-xs font-semibold transition-all duration-200 ${
                          isSelected
                            ? "border-brand-charcoal bg-brand-charcoal text-neutral-white shadow-sm"
                            : "border-neutral-border bg-neutral-white text-brand-charcoal hover:border-brand-gold"
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="mt-8 border-t border-neutral-border pt-5">
              <p className="font-sans text-xs leading-relaxed text-neutral-muted">
                Projections use ~1,450 kWh/kW/year yield and ₹8.5/unit HT
                industrial tariff. Need above 2 MW? Our EPC team designs
                custom multi-megawatt captive and ground-mount plants.
              </p>
            </div>
          </motion.div>

          {/* RIGHT: Live Industrial Output Stage */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: 0.08, ease: "easeOut" }}
            className="relative flex flex-col justify-between overflow-hidden rounded-3xl bg-brand-charcoal p-6 text-neutral-white sm:p-8 lg:col-span-7 lg:p-10"
          >
            <div
              className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-brand-gold/15 blur-3xl"
              aria-hidden="true"
            />

            <div className="relative z-10">
              {/* Top Savings & Output Highlight */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-white/10 pb-6">
                <div>
                  <p className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
                    Estimated Annual Savings
                  </p>
                  <div className="mt-2 flex items-baseline gap-3">
                    <span className="font-heading text-5xl font-bold text-neutral-white sm:text-6xl">
                      {formatCompactINR(estimate.annualSavings)}
                    </span>
                    <span className="font-sans text-sm text-neutral-border/75">
                      / year
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl border border-brand-gold/35 bg-brand-gold/10 px-4 py-3 text-left sm:text-right">
                  <p className="flex items-center gap-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-gold sm:justify-end">
                    <Leaf size={13} />
                    <span>Annual CO₂ Offset</span>
                  </p>
                  <p className="mt-1 font-heading text-2xl font-bold text-neutral-white">
                    {estimate.co2OffsetTonnes.toLocaleString("en-IN")} Tonnes
                  </p>
                </div>
              </div>

              {/* 3 Industrial Engineering Metrics */}
              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-neutral-white/10 bg-neutral-white/[0.04] p-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-brand-gold">
                    <Zap size={15} />
                    <span>Annual Generation</span>
                  </div>
                  <p className="mt-2 font-heading text-2xl font-bold text-neutral-white">
                    {estimate.annualMwh.toLocaleString("en-IN")} MWh
                  </p>
                  <p className="mt-1 font-sans text-xs text-neutral-border/70">
                    Clean captive daytime power
                  </p>
                </div>

                <div className="rounded-2xl border border-neutral-white/10 bg-neutral-white/[0.04] p-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-brand-gold">
                    <Maximize2 size={15} />
                    <span>Shed Roof Area</span>
                  </div>
                  <p className="mt-2 font-heading text-2xl font-bold text-neutral-white">
                    {estimate.roofAreaSqFt.toLocaleString("en-IN")} sq. ft.
                  </p>
                  <p className="mt-1 font-sans text-xs text-neutral-border/70">
                    Or ~{estimate.groundAcres} acres ground-mount
                  </p>
                </div>

                <div className="rounded-2xl border border-neutral-white/10 bg-neutral-white/[0.04] p-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-brand-gold">
                    <TrendingUp size={15} />
                    <span>Indicative Payback</span>
                  </div>
                  <p className="mt-2 font-heading text-2xl font-bold text-neutral-white">
                    ~3.0 – 3.5 Yrs
                  </p>
                  <p className="mt-1 font-sans text-xs text-neutral-border/70">
                    With 40% Accelerated Depreciation
                  </p>
                </div>
              </div>

              {/* Compliance & Synchronization Strip */}
              <div className="mt-6 flex items-start gap-3 rounded-2xl border border-neutral-white/10 bg-neutral-white/[0.03] px-4 py-3.5 text-xs leading-relaxed text-neutral-border/85 sm:text-sm">
                <BadgeCheck size={18} className="mt-0.5 shrink-0 text-brand-gold" />
                <span>
                  Supports 11 kV / 33 kV HT synchronization, DG-PV fuel-saver
                  controllers, and real-time SCADA generation telemetry for
                  export-oriented ESG reporting.
                </span>
              </div>
            </div>

            {/* Action Bar */}
            <div className="relative z-10 mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-neutral-white/10 pt-6">
              <Link
                to={`/contact?service=industrial-solar&kw=${capacityKw}`}
                className="group inline-flex items-center gap-2 rounded-full bg-brand-gold px-7 py-3.5 font-sans text-sm font-semibold text-brand-charcoal transition-all duration-200 hover:bg-neutral-white"
              >
                <span>Request {formatCapacity(capacityKw)} EPC Proposal</span>
                <ArrowUpRight
                  size={17}
                  className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>

              <Link
                to="/projects"
                className="font-sans text-xs font-semibold text-brand-gold underline-offset-4 hover:text-neutral-white hover:underline sm:text-sm"
              >
                View Industrial Plants →
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default IndustrialCapacityEstimatorSection;