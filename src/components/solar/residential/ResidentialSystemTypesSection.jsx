import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  PlugZap,
  BatteryCharging,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  ArrowUpRight,
  Award,
} from "lucide-react";

const SYSTEM_OPTIONS = [
  {
    id: "on-grid",
    badge: "Most Popular · Subsidy Eligible",
    title: "On-Grid Solar System",
    tagline: "Maximum bill savings with DISCOM net metering.",
    icon: PlugZap,
    recommended: true,
    specs: [
      { label: "Electricity Bill Reduction", value: "Up to 80–90%", positive: true },
      { label: "PM Surya Ghar Subsidy", value: "Eligible (up to ₹78,000)", positive: true },
      { label: "Surplus Power Export", value: "Credited via Net Meter", positive: true },
      { label: "Power-Cut Backup", value: "Shuts off for grid safety", positive: false },
    ],
    bestFor: "Homes with reliable grid supply looking for the fastest payback.",
  },
  {
    id: "hybrid",
    badge: "Grid + Battery Backup",
    title: "Hybrid Solar System",
    tagline: "Uninterrupted power during outages plus grid savings.",
    icon: BatteryCharging,
    recommended: false,
    specs: [
      { label: "Electricity Bill Reduction", value: "High daytime & evening offset", positive: true },
      { label: "Power-Cut Backup", value: "Automatic lithium battery switchover", positive: true },
      { label: "Surplus Power Export", value: "Exports once battery is full", positive: true },
      { label: "Upfront Investment", value: "Higher due to battery bank", positive: false },
    ],
    bestFor: "Homes in areas with frequent voltage drops or power cuts.",
  },
];

const DCR_HIGHLIGHTS = [
  {
    title: "Mandatory for Subsidy",
    detail: "Only ALMM-approved DCR modules qualify for PM Surya Ghar DBT.",
  },
  {
    title: "Indian Cell & Module",
    detail: "Both solar cells and panels are manufactured in India to scheme norms.",
  },
  {
    title: "25-Year Output Warranty",
    detail: "Engineered for high-heat South Indian rooftops with steady yield.",
  },
];

const ResidentialSystemTypesSection = () => {
  const [selectedSystem, setSelectedSystem] = useState("on-grid");

  return (
    <section className="border-b border-neutral-border bg-brand-offwhite py-20 lg:py-28">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 xl:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-neutral-border pb-8 md:flex-row md:items-end">
          <div>
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.22em] text-brand-gold">
              02 · System Architecture
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-brand-charcoal sm:text-4xl">
              On-Grid or Hybrid?{" "}
              <span className="text-brand-gold">Choose What Fits.</span>
            </h2>
          </div>

          <p className="max-w-md font-sans text-sm leading-relaxed text-neutral-muted">
            Compare the two residential solar setups side by side to match your
            power reliability and subsidy goals.
          </p>
        </div>

        {/* Side-by-Side Interactive Comparison Cards */}
        <div className="mt-10 grid gap-6 lg:grid-cols-2 lg:gap-8">
          {SYSTEM_OPTIONS.map((system, idx) => {
            const Icon = system.icon;
            const isSelected = selectedSystem === system.id;

            return (
              <motion.div
                key={system.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.45,
                  delay: idx * 0.08,
                  ease: "easeOut",
                }}
                onClick={() => setSelectedSystem(system.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelectedSystem(system.id);
                  }
                }}
                className={`group flex cursor-pointer flex-col justify-between rounded-3xl border p-6 transition-all duration-300 sm:p-8 lg:p-10 ${
                  isSelected
                    ? "border-brand-charcoal bg-neutral-white shadow-lg ring-1 ring-brand-charcoal/10"
                    : "border-neutral-border bg-neutral-white/80 hover:border-brand-gold/60 hover:bg-neutral-white"
                }`}
              >
                <div>
                  {/* Top Row */}
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div
                      className={`flex h-12 w-12 items-center justify-center rounded-2xl transition-colors duration-200 ${
                        isSelected
                          ? "bg-brand-charcoal text-brand-gold"
                          : "bg-brand-offwhite text-brand-charcoal group-hover:bg-brand-gold/15 group-hover:text-brand-gold"
                      }`}
                    >
                      <Icon size={22} />
                    </div>

                    <span
                      className={`rounded-full px-3.5 py-1.5 font-sans text-xs font-semibold ${
                        system.recommended
                          ? "bg-brand-gold/15 text-brand-charcoal"
                          : "border border-neutral-border bg-brand-offwhite text-neutral-muted"
                      }`}
                    >
                      {system.badge}
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="mt-6 font-heading text-2xl font-bold text-brand-charcoal sm:text-3xl">
                    {system.title}
                  </h3>
                  <p className="mt-2 font-sans text-sm text-neutral-muted sm:text-base">
                    {system.tagline}
                  </p>

                  {/* Spec Rows */}
                  <div className="mt-7 divide-y divide-neutral-border border-y border-neutral-border">
                    {system.specs.map((spec) => (
                      <div
                        key={spec.label}
                        className="flex items-center justify-between gap-4 py-3.5 text-sm"
                      >
                        <span className="font-sans text-neutral-muted">
                          {spec.label}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-right font-sans font-semibold text-brand-charcoal">
                          {spec.positive ? (
                            <CheckCircle2
                              size={15}
                              className="shrink-0 text-brand-gold"
                            />
                          ) : (
                            <XCircle
                              size={15}
                              className="shrink-0 text-neutral-muted/70"
                            />
                          )}
                          <span>{spec.value}</span>
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer */}
                <div className="mt-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <p className="max-w-xs font-sans text-xs leading-relaxed text-neutral-muted">
                    <strong className="text-brand-charcoal">Best for:</strong>{" "}
                    {system.bestFor}
                  </p>

                  <Link
                    to={`/contact?service=residential-${system.id}`}
                    onClick={(e) => e.stopPropagation()}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 font-sans text-xs font-semibold transition-all duration-200 sm:text-sm ${
                      isSelected
                        ? "bg-brand-gold text-brand-charcoal hover:bg-brand-charcoal hover:text-neutral-white"
                        : "border border-neutral-border bg-brand-offwhite text-brand-charcoal hover:border-brand-gold hover:text-brand-gold"
                    }`}
                  >
                    <span>Enquire {system.id === "on-grid" ? "On-Grid" : "Hybrid"}</span>
                    <ArrowUpRight size={15} />
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* DCR Panel Quality Band */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative mt-10 overflow-hidden rounded-3xl bg-brand-charcoal p-7 text-neutral-white sm:p-10"
        >
          <div
            className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-brand-gold/15 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative z-10 grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-gold/35 bg-brand-gold/10 px-3.5 py-1.5 font-sans text-xs font-semibold uppercase tracking-[0.16em] text-brand-gold">
                <ShieldCheck size={14} />
                <span>DCR Panel Standard</span>
              </div>

              <h3 className="mt-4 font-heading text-2xl font-bold text-neutral-white sm:text-3xl">
                Why We Insist on DCR Modules.
              </h3>
              <p className="mt-2 font-sans text-sm leading-relaxed text-neutral-border/80">
                Using non-DCR panels is the #1 reason residential subsidy claims
                get rejected during DISCOM inspection.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 lg:col-span-8">
              {DCR_HIGHLIGHTS.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-neutral-white/10 bg-neutral-white/[0.04] p-5"
                >
                  <Award size={18} className="text-brand-gold" />
                  <h4 className="mt-3 font-heading text-base font-bold text-neutral-white">
                    {item.title}
                  </h4>
                  <p className="mt-1.5 font-sans text-xs leading-relaxed text-neutral-border/75">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default ResidentialSystemTypesSection;