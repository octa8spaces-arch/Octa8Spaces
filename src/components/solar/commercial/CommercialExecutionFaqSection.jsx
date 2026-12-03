import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  ShieldCheck,
  Clock,
  FileCheck2,
  Activity,
  ArrowUpRight,
} from "lucide-react";

import { db } from "../../../firebase/firebase";
import { DEFAULT_COMMERCIAL_FAQS } from "../../../admincomponents/Solar/CommercialFaqManager";

const COMMERCIAL_EXECUTION_PILLARS = [
  {
    title: "Zero-Leak Roof Mounting",
    detail:
      "Non-penetrating standing-seam clamps for metal sheds and waterproofed chemical-anchor bases for RCC terraces.",
    icon: ShieldCheck,
  },
  {
    title: "Zero-Downtime Tie-Ins",
    detail:
      "Main electrical panel integration and synchronization are scheduled during weekends or off-business hours.",
    icon: Clock,
  },
  {
    title: "DISCOM & CEIG Approvals",
    detail:
      "Complete handling of net/gross metering applications, technical feasibility, and Chief Electrical Inspector (CEIG) clearances.",
    icon: FileCheck2,
  },
  {
    title: "Live Generation Monitoring",
    detail:
      "Cloud-based inverter telemetry lets your facility team track daily kWh yield, savings, and system health in real time.",
    icon: Activity,
  },
];

const CommercialExecutionFaqSection = () => {
  const [faqs, setFaqs] = useState(DEFAULT_COMMERCIAL_FAQS);
  const [openIndex, setOpenIndex] = useState(0);

  useEffect(() => {
    let active = true;

    const fetchFaqs = async () => {
      try {
        const snap = await getDoc(doc(db, "commercialSolarPage", "faqs"));
        if (!active || !snap.exists()) return;

        const data = snap.data();
        if (Array.isArray(data.items) && data.items.length > 0) {
          setFaqs(data.items);
        }
      } catch (err) {
        console.error("CommercialExecutionFaqSection fetch error:", err);
      }
    };

    fetchFaqs();

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="bg-neutral-white py-20 lg:py-28">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 xl:px-8">
        {/* Top Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-neutral-border pb-8 md:flex-row md:items-end">
          <div>
            <p className="font-sans text-xs font-semibold uppercase tracking-[0.22em] text-brand-gold">
              03 · Operational Confidence
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-brand-charcoal sm:text-4xl">
              Zero-Disruption Delivery &amp;{" "}
              <span className="text-brand-gold">Commercial FAQs.</span>
            </h2>
          </div>

          <p className="max-w-md font-sans text-sm leading-relaxed text-neutral-muted">
            Clear answers on tax shields, DG synchronization, roof safety, and
            approvals—built for business owners and facility teams.
          </p>
        </div>

        {/* 12-Column Split: Execution Pillars + Interactive FAQ Accordion */}
        <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left: 4 Execution Pillars */}
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            {COMMERCIAL_EXECUTION_PILLARS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.4,
                    delay: idx * 0.06,
                    ease: "easeOut",
                  }}
                  className="flex items-start gap-4 rounded-2xl border border-neutral-border bg-brand-offwhite p-5 transition-colors hover:border-brand-gold/60"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-charcoal text-brand-gold">
                    <Icon size={19} />
                  </div>
                  <div>
                    <h3 className="font-heading text-base font-bold text-brand-charcoal">
                      {item.title}
                    </h3>
                    <p className="mt-1 font-sans text-xs leading-relaxed text-neutral-muted sm:text-sm">
                      {item.detail}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Right: Interactive FAQ Accordion */}
          <div className="space-y-3 lg:col-span-7">
            {faqs.map((faq, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div
                  key={faq.id || faq.q || idx}
                  className={`overflow-hidden rounded-2xl border transition-colors duration-200 ${
                    isOpen
                      ? "border-brand-charcoal bg-brand-offwhite"
                      : "border-neutral-border bg-neutral-white hover:border-brand-gold/60"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left sm:px-6 sm:py-5"
                  >
                    <span className="font-heading text-base font-bold text-brand-charcoal sm:text-lg">
                      {faq.q}
                    </span>
                    <ChevronDown
                      size={18}
                      className={`shrink-0 text-brand-gold transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25, ease: "easeInOut" }}
                      >
                        <div className="border-t border-neutral-border/80 px-5 pb-5 pt-3.5 font-sans text-sm leading-7 text-neutral-muted sm:px-6">
                          {faq.a}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>

        {/* Closing Commercial Audit CTA Banner */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative mt-16 overflow-hidden rounded-3xl bg-brand-charcoal p-8 text-neutral-white sm:p-10 lg:p-12"
        >
          <div
            className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-brand-gold/15 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <p className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
                Free Commercial Load &amp; Roof Audit
              </p>
              <h3 className="mt-2 font-heading text-2xl font-bold text-neutral-white sm:text-3xl">
                Get a boardroom-ready ROI &amp; generation proposal.
              </h3>
              <p className="mt-2 font-sans text-sm text-neutral-border/80 sm:text-base">
                Share your latest commercial electricity bill and sanctioned
                load—our engineering team will deliver a custom layout, payback
                schedule, and tax-shield breakdown.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/contact?service=commercial-solar"
                className="group inline-flex items-center gap-2 rounded-full bg-brand-gold px-7 py-3.5 font-sans text-sm font-semibold text-brand-charcoal transition-all duration-200 hover:bg-neutral-white"
              >
                <span>Schedule Commercial Audit</span>
                <ArrowUpRight
                  size={17}
                  className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>

              <Link
                to="/solar/industrial"
                className="inline-flex items-center gap-2 rounded-full border border-neutral-white/20 px-6 py-3.5 font-sans text-sm font-semibold text-neutral-white transition-colors hover:border-brand-gold hover:text-brand-gold"
              >
                Need 500 kW+ Industrial?
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default CommercialExecutionFaqSection;