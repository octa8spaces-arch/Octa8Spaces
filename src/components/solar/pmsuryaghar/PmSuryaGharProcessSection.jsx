import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Globe,
  UserCheck,
  Sun,
  ClipboardCheck,
  FileCheck2,
  Landmark,
  CheckCircle2,
  AlertTriangle,
  FileText,
  CreditCard,
  ShieldAlert,
  ArrowUpRight,
  ExternalLink,
} from "lucide-react";

const PORTAL_STEPS = [
  {
    step: "01",
    title: "National Portal Registration",
    shortLabel: "Portal Login",
    icon: Globe,
    whoLeads: "Homeowner + OCTA8 Guidance",
    summary:
      "Register on pmsuryaghar.gov.in using your mobile number (OTP), select your State, District, and DISCOM, and fetch your electricity consumer account details.",
    octa8Role:
      "We verify your consumer number, sanctioned load, and name spelling before submission so your application doesn't stall.",
  },
  {
    step: "02",
    title: "Feasibility & Vendor Selection",
    shortLabel: "Vendor Select",
    icon: UserCheck,
    whoLeads: "DISCOM + Registered Vendor",
    summary:
      "Submit your rooftop solar application and select a registered vendor on the portal. DISCOM grants technical feasibility approval for your requested kW capacity.",
    octa8Role:
      "We conduct a physical roof & shadow assessment and guide you through selecting the right capacity for your monthly units.",
  },
  {
    step: "03",
    title: "DCR-Compliant Installation",
    shortLabel: "DCR Install",
    icon: Sun,
    whoLeads: "OCTA8 Engineering Team",
    summary:
      "Your rooftop system is installed using 100% Domestic Content Requirement (DCR) solar modules and MNRE-approved inverters, with serial numbers uploaded to the portal.",
    octa8Role:
      "Every module is NISE-verifiable DCR with proper earthing, lightning protection, and clean terrace routing.",
  },
  {
    step: "04",
    title: "DISCOM Inspection & Net Meter",
    shortLabel: "Net Metering",
    icon: ClipboardCheck,
    whoLeads: "Local DISCOM Official",
    summary:
      "After installation details are submitted, your DISCOM inspects the plant, verifies DCR module serials, and installs/commissions the bi-directional net meter.",
    octa8Role:
      "We coordinate the net-meter application, test reports, and on-site inspection scheduling with your local DISCOM.",
  },
  {
    step: "05",
    title: "Commissioning & Subsidy Claim",
    shortLabel: "Claim Subsidy",
    icon: FileCheck2,
    whoLeads: "Homeowner on Portal",
    summary:
      "Once the DISCOM uploads the Commissioning Certificate on pmsuryaghar.gov.in, you log in, enter your bank account details, and upload a cancelled cheque to redeem the subsidy.",
    octa8Role:
      "We notify you immediately when the certificate is live and walk you through the bank-detail submission step.",
  },
  {
    step: "06",
    title: "Direct Bank Transfer (DBT)",
    shortLabel: "DBT Credit",
    icon: Landmark,
    whoLeads: "MNRE / Govt. of India",
    summary:
      "The eligible central subsidy (₹30,000 / ₹60,000 / ₹78,000) is credited directly to your linked bank account via DBT (or adjusted against your solar loan account).",
    octa8Role:
      "Your plant is already generating clean power and lowering your monthly electricity bill while DBT processes.",
  },
];

const DOCUMENT_CHECKLIST = [
  {
    title: "Latest Electricity Bill",
    detail:
      "Active domestic residential connection with clear consumer/USC number and sanctioned load.",
    icon: FileText,
  },
  {
    title: "Aadhaar Card & Mobile Number",
    detail:
      "Active mobile number for OTP login on pmsuryaghar.gov.in and identity verification.",
    icon: UserCheck,
  },
  {
    title: "Bank Account / Cancelled Cheque",
    detail:
      "Savings account in the exact name of the electricity consumer for Direct Bank Transfer (DBT).",
    icon: CreditCard,
  },
  {
    title: "Exact Name-Match Verification",
    detail:
      "Name on electricity bill, Aadhaar, and bank account should match to avoid automated DBT holds.",
    icon: ShieldAlert,
  },
];

const REJECTION_TRAPS = [
  "Name mismatch between electricity bill, Aadhaar, and bank account.",
  "Installing non-DCR / imported solar modules (automatically disqualifies subsidy).",
  "Applying under a commercial meter or a connection that already claimed a past solar subsidy.",
];

const PmSuryaGharProcessSection = () => {
  const [activeStepIdx, setActiveStepIdx] = useState(0);
  const currentStep = PORTAL_STEPS[activeStepIdx];
  const CurrentIcon = currentStep.icon;

  return (
    <section className="border-b border-neutral-border bg-brand-offwhite py-20 lg:py-28">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 xl:px-8">
        {/* Top Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-neutral-border pb-8 md:flex-row md:items-end">
          <div>
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.22em] text-brand-gold">
              02 · Official Portal Workflow
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-brand-charcoal sm:text-4xl">
              6-Step Subsidy Journey &amp;{" "}
              <span className="text-brand-gold">Document Checklist.</span>
            </h2>
          </div>

          <a
            href="https://pmsuryaghar.gov.in/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit items-center gap-2 rounded-full border border-neutral-border bg-neutral-white px-5 py-2.5 font-sans text-xs font-semibold text-brand-charcoal transition-colors hover:border-brand-gold hover:text-brand-gold"
          >
            <span>Verify Steps on pmsuryaghar.gov.in</span>
            <ExternalLink size={14} />
          </a>
        </div>

        {/* Interactive 6-Step Selector Bar */}
        <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {PORTAL_STEPS.map((item, idx) => {
            const Icon = item.icon;
            const isSelected = idx === activeStepIdx;
            return (
              <button
                key={item.step}
                type="button"
                onClick={() => setActiveStepIdx(idx)}
                className={`group flex flex-col items-start rounded-2xl border p-4 text-left transition-all duration-200 ${
                  isSelected
                    ? "border-brand-charcoal bg-brand-charcoal text-neutral-white shadow-md"
                    : "border-neutral-border bg-neutral-white text-brand-charcoal hover:border-brand-gold"
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span
                    className={`font-heading text-xs font-bold tracking-wider ${
                      isSelected ? "text-brand-gold" : "text-neutral-muted"
                    }`}
                  >
                    STEP {item.step}
                  </span>
                  <Icon
                    size={16}
                    className={
                      isSelected
                        ? "text-brand-gold"
                        : "text-brand-gold/80 group-hover:text-brand-gold"
                    }
                  />
                </div>
                <span className="mt-2.5 font-heading text-sm font-bold leading-snug">
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Step Detail Stage */}
        <div className="mt-6 overflow-hidden rounded-3xl border border-neutral-border bg-neutral-white shadow-sm">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep.step}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: "easeInOut" }}
              className="grid gap-8 p-6 sm:p-8 lg:grid-cols-12 lg:items-center lg:p-10"
            >
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full bg-brand-gold/15 px-3.5 py-1.5 font-sans text-xs font-semibold text-brand-charcoal">
                  <CurrentIcon size={14} className="text-brand-gold" />
                  <span>
                    Step {currentStep.step} of 06 · {currentStep.whoLeads}
                  </span>
                </div>

                <h3 className="mt-4 font-heading text-2xl font-bold text-brand-charcoal sm:text-3xl">
                  {currentStep.title}
                </h3>

                <p className="mt-3 font-sans text-sm leading-7 text-neutral-muted sm:text-base">
                  {currentStep.summary}
                </p>
              </div>

              <div className="rounded-2xl border border-neutral-border bg-brand-charcoal p-6 text-neutral-white lg:col-span-5">
                <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-gold">
                  How OCTA8 SPACES Supports You
                </p>
                <p className="mt-2.5 font-sans text-sm leading-relaxed text-neutral-border/90">
                  {currentStep.octa8Role}
                </p>

                <div className="mt-5 flex items-center justify-between border-t border-neutral-white/10 pt-4">
                  <button
                    type="button"
                    onClick={() =>
                      setActiveStepIdx((prev) =>
                        prev > 0 ? prev - 1 : PORTAL_STEPS.length - 1
                      )
                    }
                    className="font-sans text-xs font-semibold text-neutral-border/80 transition hover:text-brand-gold"
                  >
                    ← Previous Step
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveStepIdx((prev) => (prev + 1) % PORTAL_STEPS.length)
                    }
                    className="font-sans text-xs font-semibold text-brand-gold transition hover:text-neutral-white"
                  >
                    Next Step →
                  </button>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Document Checklist + Common Rejection Traps */}
        <div className="mt-14 grid gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* Left: 4 Required Documents */}
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
            {DOCUMENT_CHECKLIST.map((docItem, idx) => {
              const Icon = docItem.icon;
              return (
                <motion.div
                  key={docItem.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.4,
                    delay: idx * 0.06,
                    ease: "easeOut",
                  }}
                  className="flex items-start gap-4 rounded-2xl border border-neutral-border bg-neutral-white p-5 transition-colors hover:border-brand-gold/60"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-charcoal text-brand-gold">
                    <Icon size={18} />
                  </div>
                  <div>
                    <h4 className="font-heading text-base font-bold text-brand-charcoal">
                      {docItem.title}
                    </h4>
                    <p className="mt-1 font-sans text-xs leading-relaxed text-neutral-muted sm:text-sm">
                      {docItem.detail}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Right: 3 Common Rejection Triggers */}
          <div className="flex flex-col justify-between rounded-3xl bg-brand-charcoal p-6 text-neutral-white sm:p-8 lg:col-span-5">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-brand-gold/40 bg-brand-gold/10 px-3.5 py-1.5 font-sans text-xs font-semibold text-brand-gold">
                <AlertTriangle size={14} />
                <span>Avoid Subsidy Delays</span>
              </div>

              <h3 className="mt-4 font-heading text-xl font-bold text-neutral-white sm:text-2xl">
                3 Things That Hold Up DBT Payouts
              </h3>

              <ul className="mt-5 space-y-3">
                {REJECTION_TRAPS.map((trap) => (
                  <li
                    key={trap}
                    className="flex items-start gap-2.5 font-sans text-sm leading-relaxed text-neutral-border/90"
                  >
                    <CheckCircle2
                      size={16}
                      className="mt-1 shrink-0 text-brand-gold"
                    />
                    <span>{trap}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 border-t border-neutral-white/10 pt-5">
              <Link
                to="/contact?service=pm-surya-ghar"
                className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand-gold px-6 py-3.5 font-sans text-sm font-semibold text-brand-charcoal transition-all duration-200 hover:bg-neutral-white"
              >
                <span>Pre-Check My Documents Free</span>
                <ArrowUpRight
                  size={17}
                  className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PmSuryaGharProcessSection;