
import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ClipboardCheck,
  FileSpreadsheet,
  Wrench,
  Zap,
  ArrowUpRight,
  CheckCircle2,
} from "lucide-react";

const EXECUTION_STEPS = [
  {
    step: "01",
    label: "ASSESSMENT",
    title: "Site & Load Assessment",
    description:
      "We evaluate your roof structure, shading conditions, and electricity consumption to determine the right solar system capacity.",
    icon: ClipboardCheck,
  },
  {
    step: "02",
    label: "PLANNING",
    title: "Design & Approvals",
    description:
      "Our team plans the system layout, prepares technical documentation, and coordinates applicable approvals and net metering.",
    icon: FileSpreadsheet,
  },
  {
    step: "03",
    label: "EXECUTION",
    title: "Professional Installation",
    description:
      "From mounting structures to electrical connections, every installation stage follows planned procedures and safety standards.",
    icon: Wrench,
  },
  {
    step: "04",
    label: "DELIVERY",
    title: "Commissioning & Support",
    description:
      "We complete final inspections, coordinate grid synchronization, and provide post-installation assistance.",
    icon: Zap,
  },
];

const SolarProcessSection = () => {
  return (
    <section
      aria-label="Our Solar Installation Process"
      className="relative overflow-hidden bg-brand-offwhite py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* SECTION HEADER */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="flex flex-col justify-between gap-7 border-b border-neutral-border pb-10 lg:flex-row lg:items-end lg:pb-12"
        >
          <div className="max-w-3xl">

            <div className="flex items-center gap-3">
              <span className="h-px w-9 bg-brand-gold" />

              <span className="font-sans text-xs font-bold uppercase tracking-[0.22em] text-brand-charcoal/70">
                How We Deliver
              </span>
            </div>

            <h2 className="mt-5 font-heading text-3xl font-bold leading-[1.12] tracking-tight text-brand-charcoal sm:text-4xl lg:text-5xl">
              A clear process.
              <br className="hidden sm:block" />
              <span className="text-brand-gold">
                A smarter way to go solar.
              </span>
            </h2>
          </div>

          <div className="max-w-md lg:pb-1">
            <p className="font-sans text-base leading-8 text-neutral-muted">
              Every successful solar installation starts with proper
              planning. Our structured approach ensures clarity,
              quality, and confidence at every stage.
            </p>

            <div className="mt-5 flex items-center gap-2">
              <CheckCircle2
                size={17}
                className="shrink-0 text-brand-gold"
              />

              <span className="text-xs font-semibold tracking-wide text-brand-charcoal">
                From initial consultation to final commissioning
              </span>
            </div>
          </div>
        </motion.div>

        {/* PROCESS CARDS */}
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4 lg:gap-6">

          {EXECUTION_STEPS.map((item, idx) => {
            const Icon = item.icon;

            return (
              <motion.article
                key={item.step}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.5,
                  delay: idx * 0.09,
                  ease: "easeOut",
                }}
                className="group relative flex min-h-[340px] flex-col overflow-hidden rounded-2xl border border-neutral-border bg-neutral-white p-6 shadow-[0_8px_30px_rgba(15,23,42,0.035)] transition-all duration-300 hover:-translate-y-1 hover:border-brand-gold/50 hover:shadow-[0_18px_40px_rgba(15,23,42,0.08)] sm:p-7"
              >

                {/* Top row */}
                <div className="flex items-center justify-between">

                  <span className="font-heading text-4xl font-bold tracking-tight text-brand-gold/80 transition-colors duration-300 group-hover:text-brand-gold">
                    {item.step}
                  </span>

                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-brand-gold/20 bg-brand-gold/10 text-brand-charcoal transition-all duration-300 group-hover:border-brand-gold group-hover:bg-brand-gold group-hover:text-brand-charcoal">
                    <Icon size={21} strokeWidth={1.8} />
                  </div>
                </div>

                {/* Category */}
                <div className="mt-8">
                  <span className="inline-block rounded-full bg-brand-offwhite px-3 py-1.5 font-sans text-[10px] font-bold tracking-[0.16em] text-brand-charcoal/65">
                    {item.label}
                  </span>
                </div>

                {/* Content */}
                <div className="mt-5">
                  <h3 className="font-heading text-xl font-bold leading-snug text-brand-charcoal">
                    {item.title}
                  </h3>

                  <p className="mt-3 font-sans text-sm leading-7 text-neutral-muted">
                    {item.description}
                  </p>
                </div>

                {/* Bottom accent */}
                <div className="mt-auto pt-8">
                  <div className="h-[2px] w-10 rounded-full bg-brand-gold transition-all duration-500 group-hover:w-full" />
                </div>

              </motion.article>
            );
          })}

        </div>

        {/* BOTTOM PROCESS NOTE */}
        <div className="mt-8 flex flex-col gap-3 border-b border-neutral-border pb-10 sm:flex-row sm:items-center sm:justify-between">

          <p className="font-sans text-xs leading-relaxed text-neutral-muted">
            Every stage is planned around your property's specific energy requirements.
          </p>

          <span className="font-heading text-xs font-bold tracking-[0.15em] text-brand-charcoal/60">
            PLAN <span className="text-brand-gold">→</span> INSTALL <span className="text-brand-gold">→</span> GENERATE
          </span>
        </div>

        {/* CONSULTATION CTA BANNER */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="relative mt-12 overflow-hidden rounded-3xl bg-brand-charcoal"
        >

          {/* Decorative background elements */}
          <div
            className="pointer-events-none absolute -right-24 -top-32 h-80 w-80 rounded-full border border-brand-gold/10"
            aria-hidden="true"
          />

          <div
            className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border border-brand-gold/15"
            aria-hidden="true"
          />

          <div
            className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-brand-gold/10 blur-3xl"
            aria-hidden="true"
          />

          <div className="relative z-10 flex flex-col justify-between gap-9 p-7 sm:p-10 lg:flex-row lg:items-center lg:p-14">

            {/* CTA content */}
            <div className="max-w-2xl">

              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-brand-gold" />

                <p className="font-sans text-xs font-bold uppercase tracking-[0.22em] text-brand-gold">
                  Let's Start Your Solar Journey
                </p>
              </div>

              <h3 className="mt-5 font-heading text-2xl font-bold leading-tight text-neutral-white sm:text-3xl lg:text-4xl">
                Ready to make the
                <span className="text-brand-gold"> switch to solar?</span>
              </h3>

              <p className="mt-4 max-w-xl font-sans text-sm leading-7 text-neutral-white/65 sm:text-base">
                Let's understand your energy requirements and help you
                explore the right solar solution for your property.
              </p>
            </div>

            {/* CTA actions */}
            <div className="flex shrink-0 flex-col gap-4 sm:flex-row lg:flex-col xl:flex-row">

              <Link
                to="/contact"
                className="group inline-flex items-center justify-center gap-3 rounded-full bg-brand-gold px-7 py-4 font-sans text-sm font-bold text-brand-charcoal transition-all duration-300 hover:-translate-y-1 hover:bg-neutral-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2 focus-visible:ring-offset-brand-charcoal"
              >
                Schedule a Site Visit

                <ArrowUpRight
                  size={18}
                  className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                />
              </Link>

              <Link
                to="/projects"
                className="inline-flex items-center justify-center rounded-full border border-neutral-white/25 px-7 py-4 font-sans text-sm font-semibold text-neutral-white transition-all duration-300 hover:border-brand-gold hover:bg-neutral-white/5 hover:text-brand-gold"
              >
                View Our Projects
              </Link>

            </div>
          </div>

        </motion.div>

      </div>
    </section>
  );
};

export default SolarProcessSection;
