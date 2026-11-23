
import React from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  House,
  Building2,
  Factory,
  ArrowUpRight,
} from "lucide-react";

const solarSolutions = [
  {
    id: "residential",
    number: "01",
    title: "Residential Solar",
    subtitle: "Power your home with clean energy.",
    description:
      "Explore rooftop solar solutions designed for homes and residential properties.",
    image:
      "https://images.unsplash.com/photo-1509391366360-2e959784a276?w=1200&q=85",
    imageAlt: "Solar panels installed on a rooftop",
    link: "/solar/residential",
    icon: House,
  },
  {
    id: "commercial",
    number: "02",
    title: "Commercial Solar",
    subtitle: "Smarter energy for your business.",
    description:
      "Explore solar solutions for offices, commercial buildings and business facilities.",
    image:
      "https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?w=1200&q=85",
    imageAlt: "Solar panels for commercial energy generation",
    link: "/solar/commercial",
    icon: Building2,
  },
  {
    id: "industrial",
    number: "03",
    title: "Industrial Solar",
    subtitle: "Energy solutions built to scale.",
    description:
      "Discover solar installations for factories, warehouses and industrial facilities.",
    image:
      "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=1200&q=85",
    imageAlt: "Large-scale solar panel installation",
    link: "/solar/industrial",
    icon: Factory,
  },
];

const SolarSolutionsSection = () => {
  return (
    <section
      id="solar-solutions"
      className="relative overflow-hidden bg-[#F7F6F3] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">

        {/* Section heading */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6 }}
          className="mb-10 flex flex-col justify-between gap-6 lg:mb-14 lg:flex-row lg:items-end"
        >
          <div className="max-w-2xl">
            <div className="mb-5 flex items-center gap-3">
              <span className="h-[2px] w-8 bg-[#CB8E35]" />
              <span className="text-xs font-semibold uppercase tracking-[0.24em] text-[#CB8E35]">
                Solar Solutions
              </span>
            </div>

            <h2 className="font-heading text-3xl font-bold leading-tight tracking-tight text-[#1B1719] sm:text-4xl lg:text-[48px]">
              Solar solutions for{" "}
              <span className="text-[#CB8E35]">
                every scale.
              </span>
            </h2>
          </div>

          <p className="max-w-md text-sm leading-7 text-[#71696A] sm:text-base">
            From residential rooftops to large-scale facilities, explore
            solar solutions designed around your energy requirements.
          </p>
        </motion.div>

        {/* Solution cards */}
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {solarSolutions.map((solution, index) => {
            const Icon = solution.icon;

            return (
              <motion.div
                key={solution.id}
                initial={{ opacity: 0, y: 35 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.6,
                  delay: index * 0.12,
                }}
                className="group"
              >
                <Link
                  to={solution.link}
                  aria-label={`Explore ${solution.title}`}
                  className="relative block min-h-[430px] overflow-hidden rounded-[24px] bg-[#1B1719] shadow-sm sm:min-h-[480px]"
                >
                  {/* Background image */}
                  <img
                    src={solution.image}
                    alt={solution.imageAlt}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                  />

                  {/* Dark gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-b from-black/15 via-black/15 to-[#1B1719]/95 transition-colors duration-500 group-hover:from-black/25 group-hover:to-[#1B1719]/90" />

                  {/* Top details */}
                  <div className="absolute left-6 right-6 top-6 flex items-center justify-between">
                    <span className="text-xs font-semibold tracking-[0.2em] text-white/85">
                      {solution.number}
                    </span>

                    <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/40 bg-white/10 text-white backdrop-blur-md transition-all duration-300 group-hover:border-[#CB8E35] group-hover:bg-[#CB8E35]">
                      <Icon size={20} strokeWidth={1.7} />
                    </div>
                  </div>

                  {/* Bottom content */}
                  <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-7">
                    <span className="mb-3 block text-xs font-medium uppercase tracking-[0.15em] text-[#E5B66B]">
                      {solution.subtitle}
                    </span>

                    <h3 className="font-heading text-2xl font-semibold text-white sm:text-[28px]">
                      {solution.title}
                    </h3>

                    <p className="mt-3 max-w-sm text-sm leading-6 text-white/75">
                      {solution.description}
                    </p>

                    <div className="mt-6 flex items-center justify-between border-t border-white/25 pt-5">
                      <span className="text-sm font-semibold text-white transition-colors group-hover:text-[#E5B66B]">
                        Explore solution
                      </span>

                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#1B1719] transition-all duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:bg-[#CB8E35]">
                        <ArrowUpRight size={19} />
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* Bottom enquiry prompt */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="mt-10 flex flex-col items-start justify-between gap-5 rounded-2xl border border-[#E8E1DA] bg-white px-6 py-6 sm:flex-row sm:items-center sm:px-8"
        >
          <div>
            <h3 className="font-heading text-lg font-semibold text-[#1B1719]">
              Not sure which solution is right for you?
            </h3>
            <p className="mt-1 text-sm text-[#71696A]">
              Let's understand your requirements and help you get started.
            </p>
          </div>

          <Link
            to="/contact"
            className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#1B1719] px-6 py-3 text-sm font-semibold text-white transition-all duration-300 hover:bg-[#CB8E35]"
          >
            Talk to our team
            <ArrowUpRight size={17} />
          </Link>
        </motion.div>

      </div>
    </section>
  );
};

export default SolarSolutionsSection;
