import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  IndianRupee,
  TrendingUp,
  Landmark,
  Clock,
  Maximize2,
  BadgeCheck,
  ArrowUpRight,
} from "lucide-react";

const BILL_PRESETS = [
  { label: "₹50k", value: 50000 },
  { label: "₹1L", value: 100000 },
  { label: "₹2.5L", value: 250000 },
  { label: "₹5L", value: 500000 },
];

const COMMERCIAL_TARIFF_PER_UNIT = 10; // Blended commercial grid tariff (₹/kWh)
const UNITS_PER_KW_PER_MONTH = 120; // Typical commercial rooftop yield
const SQFT_PER_KW = 100; // Shadow-free roof space estimate
const EST_COST_PER_KW = 48000; // Indicative turnkey commercial EPC cost (₹/kW)
const AD_RATE = 0.4; // 40% Accelerated Depreciation (Year 1 WDV)
const CORP_TAX_RATE = 0.25; // Indicative 25% corporate tax bracket

const formatINR = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

const CommercialRoiCalculatorSection = () => {
  const [monthlyBill, setMonthlyBill] = useState(100000);

  const estimate = useMemo(() => {
    const monthlyUnits = monthlyBill / COMMERCIAL_TARIFF_PER_UNIT;
    const rawKw = Math.round(monthlyUnits / UNITS_PER_KW_PER_MONTH / 5) * 5;
    const recommendedKw = Math.min(500, Math.max(10, rawKw));

    const monthlyGenerationUnits = recommendedKw * UNITS_PER_KW_PER_MONTH;
    const monthlySavings = Math.min(
      monthlyBill,
      Math.round(monthlyGenerationUnits * COMMERCIAL_TARIFF_PER_UNIT)
    );
    const annualSavings = monthlySavings * 12;
    const roofAreaSqFt = recommendedKw * SQFT_PER_KW;

    const estimatedSystemCost = recommendedKw * EST_COST_PER_KW;
    const yearOneTaxShield = Math.round(
      estimatedSystemCost * AD_RATE * CORP_TAX_RATE
    );
    const effectiveCost = Math.max(1, estimatedSystemCost - yearOneTaxShield);
    const paybackYears = (effectiveCost / annualSavings).toFixed(1);

    return {
      recommendedKw,
      monthlySavings,
      annualSavings,
      roofAreaSqFt,
      yearOneTaxShield,
      paybackYears,
    };
  }, [monthlyBill]);

  const sliderPercent = ((monthlyBill - 25000) / (500000 - 25000)) * 100;

  return (
    <section className="border-b border-neutral-border bg-neutral-white py-20 lg:py-28">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 xl:px-8">
        {/* Section Heading */}
        <div className="flex flex-col justify-between gap-4 border-b border-neutral-border pb-8 md:flex-row md:items-end">
          <div>
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.22em] text-brand-gold">
              01 · Commercial ROI Estimator
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-brand-charcoal sm:text-4xl">
              Calculate Your Business{" "}
              <span className="text-brand-gold">Savings &amp; Payback.</span>
            </h2>
          </div>

          <p className="max-w-md font-sans text-sm leading-relaxed text-neutral-muted">
            Slide your average monthly commercial electricity bill to preview
            system sizing, annual savings, and Year-1 Accelerated Depreciation
            tax benefits.
          </p>
        </div>

        {/* Main 12-Column Interactive Split */}
        <div className="mt-10 grid gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* LEFT: Commercial Bill Slider & Presets */}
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
                <span>Monthly Commercial Electricity Bill</span>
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
                  min={25000}
                  max={500000}
                  step={5000}
                  value={monthlyBill}
                  onChange={(e) => setMonthlyBill(Number(e.target.value))}
                  aria-label="Average monthly commercial electricity bill in rupees"
                  style={{
                    background: `linear-gradient(to right, #CB8E35 0%, #CB8E35 ${sliderPercent}%, #E8E1DA ${sliderPercent}%, #E8E1DA 100%)`,
                  }}
                  className="h-2 w-full cursor-pointer appearance-none rounded-full accent-brand-gold"
                />
                <div className="mt-2.5 flex justify-between font-sans text-xs font-medium text-neutral-muted">
                  <span>₹25,000</span>
                  <span>₹2.5 Lakh</span>
                  <span>₹5 Lakh</span>
                </div>
              </div>

              {/* Quick Bill Presets */}
              <div className="mt-7">
                <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-muted">
                  Typical Commercial Bills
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
                Indicative numbers based on ₹10/unit blended commercial tariff
                and 40% Accelerated Depreciation (25% tax bracket). Exact ROI is
                modeled after your sanctioned load &amp; roof audit.
              </p>
            </div>
          </motion.div>

          {/* RIGHT: Live Commercial Results Stage */}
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
              {/* Top Capacity & Payback Highlight */}
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-white/10 pb-6">
                <div>
                  <p className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
                    Recommended Plant Size
                  </p>
                  <div className="mt-2 flex items-baseline gap-3">
                    <span className="font-heading text-5xl font-bold text-neutral-white sm:text-6xl">
                      {estimate.recommendedKw} kW
                    </span>
                    <span className="font-sans text-sm text-neutral-border/75">
                      Commercial Rooftop
                    </span>
                  </div>
                </div>

                <div className="rounded-2xl border border-brand-gold/35 bg-brand-gold/10 px-4 py-3 text-left sm:text-right">
                  <p className="flex items-center gap-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-gold sm:justify-end">
                    <Clock size={13} />
                    <span>Est. Effective Payback</span>
                  </p>
                  <p className="mt-1 font-heading text-2xl font-bold text-neutral-white">
                    ~{estimate.paybackYears} Years
                  </p>
                </div>
              </div>

              {/* 3 Business Financial Metrics */}
              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-neutral-white/10 bg-neutral-white/[0.04] p-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-brand-gold">
                    <TrendingUp size={15} />
                    <span>Est. Annual Savings</span>
                  </div>
                  <p className="mt-2 font-heading text-2xl font-bold text-neutral-white">
                    {formatINR(estimate.annualSavings)}
                  </p>
                  <p className="mt-1 font-sans text-xs text-neutral-border/70">
                    ~{formatINR(estimate.monthlySavings)} / month
                  </p>
                </div>

                <div className="rounded-2xl border border-neutral-white/10 bg-neutral-white/[0.04] p-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-brand-gold">
                    <Landmark size={15} />
                    <span>Yr-1 Tax Shield (AD)</span>
                  </div>
                  <p className="mt-2 font-heading text-2xl font-bold text-neutral-white">
                    {formatINR(estimate.yearOneTaxShield)}
                  </p>
                  <p className="mt-1 font-sans text-xs text-neutral-border/70">
                    40% Accelerated Depreciation
                  </p>
                </div>

                <div className="rounded-2xl border border-neutral-white/10 bg-neutral-white/[0.04] p-4">
                  <div className="flex items-center gap-2 text-xs font-medium text-brand-gold">
                    <Maximize2 size={15} />
                    <span>Roof Area Needed</span>
                  </div>
                  <p className="mt-2 font-heading text-2xl font-bold text-neutral-white">
                    {estimate.roofAreaSqFt.toLocaleString("en-IN")} sq. ft.
                  </p>
                  <p className="mt-1 font-sans text-xs text-neutral-border/70">
                    Shadow-free RCC / metal roof
                  </p>
                </div>
              </div>

              {/* Financial Advantage Strip */}
              <div className="mt-6 flex items-start gap-3 rounded-2xl border border-neutral-white/10 bg-neutral-white/[0.03] px-4 py-3.5 text-xs leading-relaxed text-neutral-border/85 sm:text-sm">
                <BadgeCheck size={18} className="mt-0.5 shrink-0 text-brand-gold" />
                <span>
                  Businesses can claim 40% Accelerated Depreciation under the
                  Income Tax Act plus GST Input Tax Credit (ITC), turning
                  electricity overhead into a 25-year performing asset.
                </span>
              </div>
            </div>

            {/* Action Bar */}
            <div className="relative z-10 mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-neutral-white/10 pt-6">
              <Link
                to={`/contact?service=commercial-solar&kw=${estimate.recommendedKw}&bill=${monthlyBill}`}
                className="group inline-flex items-center gap-2 rounded-full bg-brand-gold px-7 py-3.5 font-sans text-sm font-semibold text-brand-charcoal transition-all duration-200 hover:bg-neutral-white"
              >
                <span>Request {estimate.recommendedKw} kW Proposal</span>
                <ArrowUpRight
                  size={17}
                  className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>

              <Link
                to="/projects"
                className="font-sans text-xs font-semibold text-brand-gold underline-offset-4 hover:text-neutral-white hover:underline sm:text-sm"
              >
                Explore Commercial Installs →
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default CommercialRoiCalculatorSection;