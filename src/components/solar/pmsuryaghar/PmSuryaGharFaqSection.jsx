import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronDown,
  CheckCircle2,
  XCircle,
  Info,
  ArrowUpRight,
  ExternalLink,
} from "lucide-react";

import { db } from "../../../firebase/firebase";
import { DEFAULT_PMSG_FAQS } from "../../../admincomponents/Solar/PmSuryaGharFaqManager";

const ELIGIBLE_CRITERIA = [
  "Residential homeowners with an active domestic electricity connection.",
  "Group Housing Societies (GHS) & RWAs for common facilities and EV charging.",
  "New grid-connected rooftop systems using 100% DCR solar modules.",
  "Households that have not previously availed a central rooftop solar subsidy.",
];

const EXCLUDED_CRITERIA = [
  "Commercial, industrial, or government electricity connections.",
  "Off-grid battery-only installations without DISCOM net metering.",
  "Systems using imported / non-DCR solar cells or modules.",
  "Relocated, shifted, or previously subsidized rooftop solar plants.",
];

const PmSuryaGharFaqSection = () => {
  const [faqs, setFaqs] = useState(DEFAULT_PMSG_FAQS);
  const [openIndex, setOpenIndex] = useState(0);

  useEffect(() => {
    let active = true;

    const fetchFaqs = async () => {
      try {
        const snap = await getDoc(doc(db, "pmSuryaGharPage", "faqs"));
        if (!active || !snap.exists()) return;

        const data = snap.data();
        if (Array.isArray(data.items) && data.items.length > 0) {
          setFaqs(data.items);
        }
      } catch (err) {
        console.error("PmSuryaGharFaqSection fetch error:", err);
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
              03 · Eligibility &amp; Clarity
            </p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-brand-charcoal sm:text-4xl">
              Scheme Guardrails &amp;{" "}
              <span className="text-brand-gold">PM Surya Ghar FAQs.</span>
            </h2>
          </div>

          <p className="max-w-md font-sans text-sm leading-relaxed text-neutral-muted">
            Transparent rules before you apply—so you know exactly what
            qualifies and how DBT payouts work.
          </p>
        </div>

        {/* 12-Column Split: Eligibility Cards + Interactive FAQ Accordion */}
        <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left: Who Qualifies vs Who Doesn't */}
          <div className="space-y-5 lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              className="rounded-2xl border border-neutral-border bg-brand-offwhite p-6"
            >
              <div className="flex items-center gap-2.5 border-b border-neutral-border pb-3">
                <CheckCircle2 size={18} className="text-brand-gold" />
                <h3 className="font-heading text-base font-bold text-brand-charcoal">
                  Who Qualifies
                </h3>
              </div>
              <ul className="mt-4 space-y-3">
                {ELIGIBLE_CRITERIA.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 font-sans text-xs leading-relaxed text-brand-charcoal sm:text-sm"
                  >
                    <CheckCircle2
                      size={15}
                      className="mt-0.5 shrink-0 text-brand-gold"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: 0.06, ease: "easeOut" }}
              className="rounded-2xl border border-neutral-border bg-neutral-white p-6"
            >
              <div className="flex items-center gap-2.5 border-b border-neutral-border pb-3">
                <XCircle size={18} className="text-brand-red" />
                <h3 className="font-heading text-base font-bold text-brand-charcoal">
                  Not Covered Under Scheme
                </h3>
              </div>
              <ul className="mt-4 space-y-3">
                {EXCLUDED_CRITERIA.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 font-sans text-xs leading-relaxed text-neutral-muted sm:text-sm"
                  >
                    <XCircle
                      size={15}
                      className="mt-0.5 shrink-0 text-brand-red/80"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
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

        {/* Closing Subsidy Assessment CTA Banner */}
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
                180+ Assisted Subsidy Beneficiaries
              </p>
              <h3 className="mt-2 font-heading text-2xl font-bold text-neutral-white sm:text-3xl">
                Ready to start your PM Surya Ghar application?
              </h3>
              <p className="mt-2 font-sans text-sm text-neutral-border/80 sm:text-base">
                Share your latest domestic electricity bill—our team will check
                roof capacity, verify document alignment, and guide you through
                the official portal workflow.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/contact?service=pm-surya-ghar"
                className="group inline-flex items-center gap-2 rounded-full bg-brand-gold px-7 py-3.5 font-sans text-sm font-semibold text-brand-charcoal transition-all duration-200 hover:bg-neutral-white"
              >
                <span>Book Free Subsidy Check</span>
                <ArrowUpRight
                  size={17}
                  className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                />
              </Link>

              <a
                href="https://pmsuryaghar.gov.in/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-neutral-white/20 px-6 py-3.5 font-sans text-sm font-semibold text-neutral-white transition-colors hover:border-brand-gold hover:text-brand-gold"
              >
                <span>pmsuryaghar.gov.in</span>
                <ExternalLink size={15} />
              </a>
            </div>
          </div>
        </motion.div>

        {/* Official Compliance Disclaimer */}
        <div className="mt-8 flex items-start gap-3 rounded-2xl border border-neutral-border bg-brand-offwhite px-5 py-4 text-xs leading-relaxed text-neutral-muted">
          <Info size={16} className="mt-0.5 shrink-0 text-brand-gold" />
          <p>
            <strong className="text-brand-charcoal">Scheme Disclaimer:</strong>{" "}
            OCTA8 SPACES is an independent solar EPC and solutions provider
            offering end-to-end installation and documentation assistance. PM
            Surya Ghar: Muft Bijli Yojana is a Government of India initiative
            managed by the Ministry of New and Renewable Energy (MNRE). Subsidy
            amounts, eligibility, and timelines are subject to official MNRE and
            DISCOM guidelines published on{" "}
            <a
              href="https://pmsuryaghar.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-brand-charcoal underline underline-offset-2 hover:text-brand-gold"
            >
              pmsuryaghar.gov.in
            </a>
            .
          </p>
        </div>
      </div>
    </section>
  );
};

export default PmSuryaGharFaqSection;