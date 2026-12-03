import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  BadgeCheck,
  ClipboardCheck,
  Headset,
  PanelsTopLeft,
  ArrowUpRight,
} from "lucide-react";

const benefits = [
  {
    number: "01",
    icon: PanelsTopLeft,
    title: "Tailored Solutions",
    description:
      "Solutions planned around your property, energy needs and requirements.",
  },
  {
    number: "02",
    icon: BadgeCheck,
    title: "Quality-Focused Execution",
    description:
      "A focus on quality products, careful planning and reliable installation.",
  },
  {
    number: "03",
    icon: ClipboardCheck,
    title: "Guidance & Assistance",
    description:
      "Support with project requirements, documentation and applicable subsidy processes.",
  },
  {
    number: "04",
    icon: Headset,
    title: "Customer Support",
    description:
      "A team ready to guide you through your project and answer your questions.",
  },
];

const WhyChooseUsSection = () => {
  return (
    <section className="relative isolate overflow-hidden bg-brand-charcoal py-24 sm:py-28 lg:py-32">

      {/* Background image */}
      <div
        className="absolute inset-0 -z-20 bg-cover bg-center"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1509391366360-2e959784a276?w=2000&q=90')",
        }}
      />

      {/* Dark overlay */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-brand-charcoal/95 via-brand-charcoal/85 to-brand-charcoal/65" />

      {/* Gold ambient highlight */}
      <div className="pointer-events-none absolute -right-40 top-0 -z-10 h-96 w-96 rounded-full bg-brand-gold/15 blur-[120px]" />

      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">

        {/* Heading */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl"
        >
          <div className="mb-5 flex items-center gap-3">
            <span className="h-[2px] w-9 bg-brand-gold" />
            <span className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-gold">
              The OCTA8 Advantage
            </span>
          </div>

          <h2 className="font-heading text-3xl font-bold leading-tight tracking-tight text-neutral-white sm:text-4xl lg:text-[52px]">
            More than solutions.
            <br />
            <span className="text-brand-gold">
              A commitment you can count on.
            </span>
          </h2>

          <p className="mt-6 max-w-xl text-sm leading-7 text-neutral-white/70 sm:text-base">
            Every project begins with understanding your needs. We bring
            together thoughtful planning, quality-focused execution and
            customer support to deliver solutions that matter.
          </p>
        </motion.div>

        {/* Benefits */}
        <div className="mt-14 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4">
          {benefits.map((benefit, index) => {
            const Icon = benefit.icon;

            return (
              <motion.div
                key={benefit.number}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.55,
                  delay: index * 0.1,
                }}
                className="group relative overflow-hidden rounded-2xl border border-neutral-white/15 bg-neutral-white/[0.07] p-6 backdrop-blur-md transition-all duration-300 hover:-translate-y-2 hover:border-brand-gold/70 hover:bg-neutral-white/[0.12] sm:p-7"
              >
                <div className="flex items-start justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-gold/15 text-brand-gold transition-colors duration-300 group-hover:bg-brand-gold group-hover:text-brand-charcoal">
                    <Icon size={23} strokeWidth={1.7} />
                  </div>

                  <span className="font-heading text-sm font-semibold tracking-widest text-neutral-white/35">
                    {benefit.number}
                  </span>
                </div>

                <h3 className="mt-9 font-heading text-xl font-semibold text-neutral-white">
                  {benefit.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-neutral-white/65">
                  {benefit.description}
                </p>

                <div className="mt-7 h-[2px] w-10 bg-brand-gold transition-all duration-300 group-hover:w-16" />
              </motion.div>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mt-12 flex flex-col items-start justify-between gap-5 border-t border-neutral-white/20 pt-8 sm:flex-row sm:items-center"
        >
          <p className="max-w-xl text-sm leading-6 text-neutral-white/75 sm:text-base">
            Have a project in mind? Let's find the right solution together.
          </p>

          <Link
            to="/contact"
            className="inline-flex items-center gap-3 rounded-full bg-brand-gold px-7 py-3.5 text-sm font-semibold text-brand-charcoal transition-all duration-300 hover:bg-neutral-white"
          >
            Start a Conversation
            <ArrowUpRight size={18} />
          </Link>
        </motion.div>

      </div>
    </section>
  );
};

export default WhyChooseUsSection;