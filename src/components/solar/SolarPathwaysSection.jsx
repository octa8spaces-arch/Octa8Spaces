import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUpRight, MoveUpRight } from "lucide-react";

import { db } from "../../firebase/firebase";
import { getOptimizedImageUrl } from "../../config/cloudinary";
import { DEFAULT_SOLAR_PATHWAYS_DATA } from "../../admincomponents/Solar/SolarPathwaysManager";

const resolveImageUrl = (url) => {
  if (!url) return "";
  return url.includes("res.cloudinary.com")
    ? getOptimizedImageUrl(url, 1400)
    : url;
};

const SolarShowcaseBand = ({ item, bandIndex }) => {
  const [lineIndex, setLineIndex] = useState(0);
  const lines =
    Array.isArray(item.rotatingLines) && item.rotatingLines.length > 0
      ? item.rotatingLines
      : [""];

  // Alternate the image position for each section.
  const imageOnLeft = bandIndex % 2 === 0;

  useEffect(() => {
    setLineIndex(0);
  }, [item.id, lines.length]);

  useEffect(() => {
    if (lines.length < 2) return;

    const interval = window.setInterval(() => {
      setLineIndex((previous) => (previous + 1) % lines.length);
    }, 5000);

    return () => window.clearInterval(interval);
  }, [lines.length]);

  const activeLine = lines[lineIndex] || lines[0];

  return (
    <article className="group grid w-full overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_12px_45px_rgba(15,23,42,0.06)] transition-shadow duration-500 hover:shadow-[0_20px_60px_rgba(15,23,42,0.11)] lg:min-h-[510px] lg:grid-cols-2">
      {/* IMAGE PANEL */}
      <div
        className={`relative min-h-[270px] overflow-hidden bg-slate-200 sm:min-h-[350px] lg:min-h-[510px] ${
          imageOnLeft ? "lg:order-1" : "lg:order-2"
        }`}
      >
        {item.imageUrl && (
          <img
            src={resolveImageUrl(item.imageUrl)}
            alt={item.imageAlt || item.category}
            loading={bandIndex === 0 ? "eager" : "lazy"}
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-1000 ease-out group-hover:scale-[1.04]"
          />
        )}

        {/* Subtle image overlay */}
        <div
          className="absolute inset-0 bg-gradient-to-t from-slate-950/55 via-transparent to-slate-950/10"
          aria-hidden="true"
        />

        {/* Image label */}
        <div className="absolute bottom-6 left-6 sm:bottom-8 sm:left-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-black/20 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-white backdrop-blur-md">
            <span className="h-1.5 w-1.5 rounded-full bg-brand-gold" />
            OCTA8 SPACES · SOLAR
          </span>
        </div>

        {/* Number indicator */}
        <div className="absolute right-6 top-6 flex h-12 w-12 items-center justify-center rounded-full border border-white/40 bg-white/15 font-heading text-sm font-semibold text-white backdrop-blur-md sm:right-8 sm:top-8">
          {item.index}
        </div>
      </div>

      {/* CONTENT PANEL */}
      <div
        className={`flex items-center px-6 py-10 sm:px-10 sm:py-12 lg:px-12 xl:px-16 ${
          imageOnLeft ? "lg:order-2" : "lg:order-1"
        }`}
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="w-full"
        >
          {/* Category label */}
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-brand-gold" />

            <span className="font-sans text-xs font-bold uppercase tracking-[0.2em] text-brand-charcoal/65">
              {item.category}
            </span>
          </div>

          {/* Heading */}
          <h2 className="mt-6 max-w-xl font-heading text-3xl font-bold leading-[1.12] tracking-tight text-brand-charcoal sm:text-4xl xl:text-5xl">
            {item.title}
          </h2>

          {/* Rotating description */}
          <div className="mt-6 min-h-[105px] max-w-lg">
            <AnimatePresence mode="wait">
              <motion.p
                key={`${item.id}-${lineIndex}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.4, ease: "easeInOut" }}
                className="font-sans text-base leading-8 text-slate-600 sm:text-lg"
              >
                {activeLine}
              </motion.p>
            </AnimatePresence>
          </div>

          {/* Progress indicators */}
          {lines.length > 1 && (
            <div className="mt-3 flex items-center gap-2" aria-hidden="true">
              {lines.map((_, idx) => (
                <span
                  key={idx}
                  className={`h-1 rounded-full transition-all duration-500 ${
                    idx === lineIndex ? "w-10 bg-brand-gold" : "w-5 bg-slate-200"
                  }`}
                />
              ))}
            </div>
          )}

          {/* Buttons */}
          <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:items-center">
            <Link
              to={item.path || "/solar"}
              className="group/btn inline-flex w-fit items-center justify-center gap-3 rounded-full bg-brand-gold px-7 py-4 font-sans text-sm font-bold text-brand-charcoal shadow-sm transition-all duration-300 hover:-translate-y-1 hover:bg-brand-charcoal hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold focus-visible:ring-offset-2"
            >
              {item.ctaLabel || "Explore Solution"}

              <ArrowUpRight
                size={18}
                className="transition-transform duration-300 group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1"
              />
            </Link>

            <Link
              to="/contact"
              className="inline-flex items-center gap-2 font-sans text-sm font-semibold text-brand-charcoal transition-colors duration-300 hover:text-brand-gold"
            >
              Request a Quote

              <MoveUpRight size={15} />
            </Link>
          </div>

          {/* Bottom decorative detail */}
          <div className="mt-10 border-t border-slate-100 pt-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400">
              Thoughtfully planned. Professionally delivered.
            </p>
          </div>
        </motion.div>
      </div>
    </article>
  );
};

const SolarPathwaysSection = () => {
  const [sectionData, setSectionData] = useState(DEFAULT_SOLAR_PATHWAYS_DATA);

  useEffect(() => {
    let mounted = true;

    const fetchPathways = async () => {
      try {
        const snap = await getDoc(doc(db, "solarPage", "pathways"));
        if (!mounted || !snap.exists()) return;

        const fetched = snap.data();
        setSectionData({
          ...DEFAULT_SOLAR_PATHWAYS_DATA,
          ...fetched,
          items:
            Array.isArray(fetched.items) && fetched.items.length > 0
              ? fetched.items
              : DEFAULT_SOLAR_PATHWAYS_DATA.items,
        });
      } catch (err) {
        console.error("SolarPathwaysSection fetch error:", err);
      }
    };

    fetchPathways();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <section
      aria-label="Solar Solutions Overview"
      className="w-full bg-stone-50 px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24"
    >
      <div className="mx-auto max-w-7xl">
        {/* SECTION INTRO */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-12 max-w-3xl sm:mb-16"
        >
          <div className="flex items-center gap-3">
            <span className="h-px w-9 bg-brand-gold" />

            <span className="text-xs font-bold uppercase tracking-[0.22em] text-brand-charcoal/65">
              {sectionData.eyebrow}
            </span>
          </div>

          <h2 className="mt-5 font-heading text-3xl font-bold leading-tight tracking-tight text-brand-charcoal sm:text-4xl lg:text-5xl">
            {sectionData.heading}{" "}
            {sectionData.highlight && (
              <span className="text-brand-gold">{sectionData.highlight}</span>
            )}
          </h2>

          <p className="mt-5 max-w-2xl font-sans text-base leading-8 text-slate-600 sm:text-lg">
            {sectionData.description}
          </p>
        </motion.div>

        {/* SOLAR SHOWCASE CARDS */}
        <div className="space-y-7 sm:space-y-9 lg:space-y-11">
          {sectionData.items.map((item, idx) => (
            <SolarShowcaseBand
              key={item.id || idx}
              item={item}
              bandIndex={idx}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default SolarPathwaysSection;