import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  ShieldCheck,
  FileCheck2,
  Activity,
  Wrench,
  ArrowUpRight,
} from "lucide-react";

import { db } from "../../../firebase/firebase";
import { DEFAULT_INDUSTRIAL_FAQS } from "../../../admincomponents/Solar/IndustrialFaqManager";

const INDUSTRIAL_EPC_PILLARS = [
  {
    title: "Structural & Wind-Load Audits",
    detail:
      "Certified civil load verification for factory sheds and soil-tested hot-dip galvanized foundations for ground-mount plants.",
    icon: ShieldCheck,
  },
  {
    title: "CEIG & HT Grid Clearances",
    detail:
      "End-to-end handling of Chief Electrical Inspector (CEIG) approvals, 11 kV / 33 kV synchronization, and DISCOM filings.",
    icon: FileCheck2,
  },
  {
    title: "SCADA & String-Level Telemetry",
    detail:
      "Real-time generation dashboards, performance ratio (PR) tracking, and automated fault alerts for plant engineering teams.",
    icon: Activity,
  },
  {
    title: "EHS Safety & O&M SLAs",
    detail:
      "Strict zero-incident site safety protocols during installation, backed by scheduled cleaning and thermographic O&M support.",
    icon: Wrench,
  },
];

const IndustrialComplianceFaqSection = () => {
  const [faqs, setFaqs] = useState(DEFAULT_INDUSTRIAL_FAQS);
  const [openIndex, setOpenIndex] = useState(0);

  useEffect(() => {
    let active = true;

    const fetchFaqs = async () => {
      try {
        const snap = await getDoc(doc(db, "industrialSolarPage", "faqs"));
        if (!active || !snap.exists()) return;

        const data = snap.data();
        if (Array.isArray(data.items) && data.items.length > 0) {
          setFaqs(data.items);
        }
      } catch (err) {
        console.error("IndustrialComplianceFaqSection fetch error:", err);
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
              03 · Turnkey EPC Assurance
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-brand-charcoal sm:text-4xl">
              Compliance, Safety &amp;{" "}
              <span className="text-brand-gold">Industrial FAQs.</span>
            </h2>
          </div>

          <p className="max-w-md font-sans text-sm leading-relaxed text-neutral-muted">
            Straight engineering answers on HT synchronization, structural load
            safety, CEIG clearances, and long-term plant performance.
          </p>
        </div>

        {/* 12-Column Split: EPC Pillars + Interactive FAQ Accordion */}
        <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left: 4 EPC Compliance Pillars */}
          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-5 lg:grid-cols-1">
            {INDUSTRIAL_EPC_PILLARS.map((item, idx) => {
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

        {/* Closing Industrial EPC Audit CTA Banner */}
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
                Industrial EPC &amp; Structural Feasibility
              </p>
              <h3 className="mt-2 font-heading text-2xl font-bold text-neutral-white sm:text-3xl">
                Ready to cut your plant&apos;s per-unit power cost?
              </h3>
              <p className="mt-2 font-sans text-sm text-neutral-border/80 sm:text-base">
                Share your sanctioned HT load, shed area, or land availability—our
                EPC engineers will prepare a detailed generation, ROI, and
                synchronization blueprint.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/contact?service=industrial-solar"
                className="group inline-flex items-center gap-2 rounded-full bg-brand-gold px-7 py-3.5 font-sans text-sm font-semibold text-brand-charcoal transition-all duration-200 hover:bg-neutral-white"
              >
                <span>Request Industrial EPC Audit</span>
                <ArrowUpRight
                  size={17}
                  className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>

              <Link
                to="/projects"
                className="inline-flex items-center gap-2 rounded-full border border-neutral-white/20 px-6 py-3.5 font-sans text-sm font-semibold text-neutral-white transition-colors hover:border-brand-gold hover:text-brand-gold"
              >
                View Completed Plants
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default IndustrialComplianceFaqSection;