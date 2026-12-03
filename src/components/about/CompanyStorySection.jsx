import React from "react";
import { motion } from "framer-motion";

const PRINCIPLES = [
  {
    index: "01",
    title: "Quality",
    copy: "Dependable solar equipment, clean electrical execution, and practical interior finishes built for everyday reliability.",
  },
  {
    index: "02",
    title: "Commitment",
    copy: "Clear communication, subsidy and net-metering support, and steady follow-through from first site visit to handover.",
  },
  {
    index: "03",
    title: "Expansion",
    copy: "Growing deliberately with local branches, technical teams, and trusted partners across towns and cities.",
  },
];

const CompanyStorySection = () => {
  return (
    <section className="border-b border-neutral-border bg-neutral-white py-20 lg:py-28">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 xl:px-8">
        <div className="grid gap-14 lg:grid-cols-12 lg:gap-12">
          {/* Left Sticky Story Column */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="lg:col-span-5 lg:self-start lg:sticky lg:top-32"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand-gold">
              Our Journey
            </p>

            <h2 className="mt-3 text-3xl font-bold text-brand-charcoal sm:text-4xl">
              Technology. Trust.{" "}
              <span className="text-brand-gold">Transformation.</span>
            </h2>

            <p className="mt-5 text-base leading-relaxed text-neutral-muted">
              Registered on 8 September 2025, OCTA8 SPACES began with a straightforward
              idea: bring dependable solar power and thoughtful space design under
              one roof without unnecessary friction for homeowners or businesses.
            </p>

            <p className="mt-4 text-base leading-relaxed text-neutral-muted">
              From rooftop solar and PM Surya Ghar facilitation to practical interiors,
              every step is handled with structured coordination rather than guesswork.
            </p>

            {/* Key numbers in a clean editorial strip */}
            <div className="mt-8 grid grid-cols-3 gap-4 border-t border-neutral-border pt-6">
              <div>
                <p className="font-heading text-2xl font-bold text-brand-charcoal sm:text-3xl">
                  200<span className="text-brand-gold">+</span>
                </p>
                <p className="mt-1 text-xs text-neutral-muted">
                  Solar Installations
                </p>
              </div>
              <div>
                <p className="font-heading text-2xl font-bold text-brand-charcoal sm:text-3xl">
                  180<span className="text-brand-gold">+</span>
                </p>
                <p className="mt-1 text-xs text-neutral-muted">
                  Subsidy Beneficiaries
                </p>
              </div>
              <div>
                <p className="font-heading text-2xl font-bold text-brand-charcoal sm:text-3xl">
                  3
                </p>
                <p className="mt-1 text-xs text-neutral-muted">
                  Regions &amp; States
                </p>
              </div>
            </div>
          </motion.div>

          {/* Right Architectural Ledger */}
          <div className="divide-y divide-neutral-border border-y border-neutral-border lg:col-span-7">
            {PRINCIPLES.map((item, idx) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.45,
                  delay: idx * 0.08,
                  ease: "easeOut",
                }}
                className="flex flex-col gap-4 py-8 sm:flex-row sm:items-start sm:gap-8"
              >
                <span className="font-heading text-3xl font-bold text-brand-gold/80">
                  {item.index}
                </span>

                <div>
                  <h3 className="text-2xl font-bold text-brand-charcoal">
                    {item.title}
                  </h3>
                  <p className="mt-2 max-w-xl text-base leading-relaxed text-neutral-muted">
                    {item.copy}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default CompanyStorySection;