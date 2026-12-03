import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Sun,
  IndianRupee,
  Maximize2,
  BadgeCheck,
  Zap,
  ArrowUpRight,
} from "lucide-react";

const BILL_PRESETS = [
  { label: "₹2,000", value: 2000 },
  { label: "₹3,500", value: 3500 },
  { label: "₹5,000", value: 5000 },
  { label: "₹8,000", value: 8000 },
];

const AVG_TARIFF_PER_UNIT = 8; // Blended domestic tariff estimate (₹/kWh)
const UNITS_PER_KW_PER_MONTH = 120; // Typical South India rooftop yield (~4 units/day)
const SQFT_PER_KW = 100; // Safe shadow-free roof area estimate

const formatINR = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

const calculateSubsidy = (kw) => {
  if (kw <= 1) return 30000;
  if (kw === 2) return 60000;
  return 78000; // PM Surya Ghar cap for 3 kW and above
};

const ResidentialSolarCalculatorSection = () => {
  const [monthlyBill, setMonthlyBill] = useState(3500);

  const estimate = useMemo(() => {
    const monthlyUnits = monthlyBill / AVG_TARIFF_PER_UNIT;
    const rawKw = Math.ceil(monthlyUnits / UNITS_PER_KW_PER_MONTH);
    const recommendedKw = Math.min(10, Math.max(1, rawKw));

    const monthlyGenerationUnits = recommendedKw * UNITS_PER_KW_PER_MONTH;
    const estimatedMonthlySavings = Math.min(
      monthlyBill,
      Math.round(monthlyGenerationUnits * AVG_TARIFF_PER_UNIT)
    );
    const annualSavings = estimatedMonthlySavings * 12;
    const roofAreaSqFt = recommendedKw * SQFT_PER_KW;
    const subsidyAmount = calculateSubsidy(recommendedKw);

    return {
      recommendedKw,
      monthlyGenerationUnits,
      estimatedMonthlySavings,
      annualSavings,
      roofAreaSqFt,
      subsidyAmount,
    };
  }, [monthlyBill]);

  const sliderPercent = ((monthlyBill - 1000) / (15000 - 1000)) * 100;

  return (
    <section className="border-b border-neutral-border bg-neutral-white py-20 lg:py-28">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 xl:px-8">
        {/* Section Heading */}
        <div className="flex flex-col justify-between gap-4 border-b border-neutral-border pb-8 md:flex-row md:items-end">
          <div>
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.22em] text-brand-gold">
              01 · Smart Sizing Estimator
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-brand-charcoal sm:text-4xl">
              What Size Solar Does{" "}
              <span className="text-brand-gold">Your Home Need?</span>
            </h2>
          </div>

          <p className="max-w-md font-sans text-sm leading-relaxed text-neutral-muted">
            Adjust your average monthly electricity bill to preview your ideal
            rooftop capacity, roof space, and eligible central subsidy.
          </p>
        </div>

        {/* Main 12-Column Interactive Split */}
        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* LEFT: Bill Slider & Presets */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="flex flex-col justify-between rounded-3xl border border-neutral-border bg-brand-offwhite p-6 sm:p-8 lg:col-span-5 lg:p-10"
          >
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-neutral-border bg-neutral-white px-3.5 py-1.5 font-sans text-xs font-semibold text-brand-charcoal">
                <IndianRupee size={14} className="text-brand-gold" />
                <span>Average Monthly Electricity Bill</span>
              </span>

              <div className="mt-6 flex items-baseline justify-between gap-4">
                <p className="font-heading text-4xl font-bold tracking-tight text-brand-charcoal sm:text-5xl">
                  {formatINR(monthlyBill)}
                </p>
                <span className="font-sans text-xs font-medium text-neutral-muted">
                  / month
                </span>
              </div>

              {/* Range Slider */}
              <div className="mt-8">
                <input
                  type="range"
                  min={1000}
                  max={15000}
                  step={500}
                  value={monthlyBill}
                  onChange={(e) => setMonthlyBill(Number(e.target.value))}
                  aria-label="Average monthly electricity bill in rupees"
                  style={{
                    background: `linear-gradient(to right, #CB8E35 0%, #CB8E35 ${sliderPercent}%, #E8E1DA ${sliderPercent}%, #E8E1DA 100%)`,
                  }}
                  className="h-2 w-full cursor-pointer appearance-none rounded-full accent-brand-gold"
                />
                <div className="mt-2.5 flex justify-between font-sans text-xs font-medium text-neutral-muted">
                  <span>₹1,000</span>
                  <span>₹8,000</span>
                  <span>₹15,000</span>
                </div>
              </div>

              {/* Quick Bill Presets */}
              <div className="mt-7">
                <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-muted">
                  Common Home Bills
                </p>
                <div className="mt-3 grid grid-cols-4 gap-2">
                  {BILL_PRESETS.map((preset) => {
                    const isSelected = monthlyBill === preset.value;
                    return (
                      <button
                        key={preset.value}
                        type="button"
                        onClick={() => setMonthlyBill(preset.value)}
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
                Estimates are based on ~120 units/kW monthly generation and
                blended domestic tariff slabs. Final sizing is confirmed during
                our free roof inspection.
              </p>
            </div>
          </motion.div>

          {/* RIGHT: Live Architectural Results Stage */}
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
              {/* Top Recommendation Highlight */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-white/10 pb-6">
                <div>
                  <p className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
                    Recommended System
                  </p>
                  <div className="mt-2 flex items-baseline gap-3">
                    <span className="font-heading text-5xl font-bold text-neutral-white sm:text-6xl">
                      {estimate.recommendedKw} kW
                    </span>
                    <span className="font-sans text-sm text-neutral-border/75">
                      On-Grid DCR Rooftop
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl border border-brand-gold/35 bg-brand-gold/10 px-4 py-3 text-left sm:text-right">
                  <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-gold">
                    PM Surya Ghar Subsidy
                  </p>
                  <p className="mt-1 font-heading text-2xl font-bold text-neutral-white">
                    {formatINR(estimate.subsidyAmount)}
                  </p>
                </div>
              </div>

              {/* 3 Key Metrics */}
              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-neutral-white/10 bg-neutral-white/[0.04] p-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-brand-gold">
                    <Zap size={15} />
                    <span>Est. Annual Savings</span>
                  </div>
                  <p className="mt-2 font-heading text-2xl font-bold text-neutral-white">
                    {formatINR(estimate.annualSavings)}
                  </p>
                  <p className="mt-1 font-sans text-xs text-neutral-border/70">
                    ~{formatINR(estimate.estimatedMonthlySavings)} / month
                  </p>
                </div>

                <div className="rounded-2xl border border-neutral-white/10 bg-neutral-white/[0.04] p-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-brand-gold">
                    <Sun size={15} />
                    <span>Power Generated</span>
                  </div>
                  <p className="mt-2 font-heading text-2xl font-bold text-neutral-white">
                    ~{estimate.monthlyGenerationUnits} Units
                  </p>
                  <p className="mt-1 font-sans text-xs text-neutral-border/70">
                    Average monthly output
                  </p>
                </div>

                <div className="rounded-2xl border border-neutral-white/10 bg-neutral-white/[0.04] p-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-brand-gold">
                    <Maximize2 size={15} />
                    <span>Roof Area Needed</span>
                  </div>
                  <p className="mt-2 font-heading text-2xl font-bold text-neutral-white">
                    ~{estimate.roofAreaSqFt} sq. ft.
                  </p>
                  <p className="mt-1 font-sans text-xs text-neutral-border/70">
                    Shadow-free roof space
                  </p>
                </div>
              </div>

              {/* Reassurance Strip */}
              <div className="mt-6 flex items-start gap-3 rounded-2xl border border-neutral-white/10 bg-neutral-white/[0.03] px-4 py-3.5 text-xs leading-relaxed text-neutral-border/85 sm:text-sm">
                <BadgeCheck size={18} className="mt-0.5 shrink-0 text-brand-gold" />
                <span>
                  Eligible for collateral-free solar loans from nationalized
                  banks and Direct Bank Transfer (DBT) subsidy after DISCOM net
                  metering.
                </span>
              </div>
            </div>

            {/* Action Bar */}
            <div className="relative z-10 mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-neutral-white/10 pt-6">
              <Link
                to={`/contact?service=residential-solar&kw=${estimate.recommendedKw}&bill=${monthlyBill}`}
                className="group inline-flex items-center gap-2 rounded-full bg-brand-gold px-7 py-3.5 font-sans text-sm font-semibold text-brand-charcoal transition-all duration-200 hover:bg-neutral-white"
              >
                <span>Get Exact Quote for {estimate.recommendedKw} kW</span>
                <ArrowUpRight
                  size={17}
                  className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>

              <Link
                to="/solar/pm-surya-ghar"
                className="font-sans text-xs font-semibold text-brand-gold underline-offset-4 hover:text-neutral-white hover:underline sm:text-sm"
              >
                Check Subsidy Eligibility →
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default ResidentialSolarCalculatorSection;