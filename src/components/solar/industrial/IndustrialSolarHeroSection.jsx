import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

import { db } from "../../../firebase/firebase";
import { getOptimizedImageUrl } from "../../../config/cloudinary";

const DEFAULT_INDUSTRIAL_IMAGE =
  "https://images.unsplash.com/photo-1497435334941-8c899ee9e8e9?auto=format&fit=crop&w=1800&q=85";

const FALLBACK_HERO = {
  eyebrow: "SOLAR SOLUTIONS · INDUSTRIAL EPC",
  title: "Megawatt-Ready Power.",
  highlight: "Engineered for Industry.",
  description:
    "Turnkey high-capacity solar plants for manufacturing units, cold storages, and industrial parks—built with HT synchronization, DG-PV integration, CEIG compliance, and SCADA monitoring.",
  imageUrl: DEFAULT_INDUSTRIAL_IMAGE,
  isActive: true,
};

const resolveHeroImage = (url) => {
  if (!url) return DEFAULT_INDUSTRIAL_IMAGE;
  return url.includes("res.cloudinary.com")
    ? getOptimizedImageUrl(url, 1600)
    : url;
};

const IndustrialSolarHeroSection = () => {
  const [heroData, setHeroData] = useState(FALLBACK_HERO);

  useEffect(() => {
    let active = true;

    const fetchHero = async () => {
      try {
        const snap = await getDoc(doc(db, "industrialSolarPage", "hero"));
        if (!active || !snap.exists()) return;

        const data = snap.data();
        if (data.isActive === false) return;

        setHeroData({
          ...FALLBACK_HERO,
          ...data,
          imageUrl: data.imageUrl || DEFAULT_INDUSTRIAL_IMAGE,
        });
      } catch (err) {
        console.error("IndustrialSolarHeroSection fetch error:", err);
      }
    };

    fetchHero();

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="relative flex min-h-[480px] items-end overflow-hidden bg-brand-charcoal py-16 text-neutral-white sm:min-h-[540px] lg:min-h-[600px] lg:py-24">
      <img
        src={resolveHeroImage(heroData.imageUrl)}
        alt={`${heroData.title} ${heroData.highlight}`.trim()}
        loading="eager"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      <div
        className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand-gold/15 blur-3xl"
        aria-hidden="true"
      />

      <div
        className="absolute inset-0 bg-gradient-to-t from-brand-charcoal via-brand-charcoal/70 to-brand-charcoal/35"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 sm:px-6 xl:px-8">
        

        <div className="grid items-end gap-8 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="lg:col-span-8"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-gold">
              {heroData.eyebrow}
            </p>

            <h1 className="mt-4 font-heading text-4xl font-bold leading-[1.06] text-neutral-white sm:text-5xl lg:text-6xl">
              {heroData.title}{" "}
              {heroData.highlight && (
                <span className="text-brand-gold">{heroData.highlight}</span>
              )}
            </h1>

            <p className="mt-5 max-w-2xl font-sans text-base leading-relaxed text-neutral-border/90 sm:text-lg">
              {heroData.description}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: "easeOut" }}
            className="flex flex-wrap items-center gap-4 lg:col-span-4 lg:justify-end"
          >
            <Link
              to="/contact?service=industrial-solar"
              className="group inline-flex items-center gap-2 rounded-full bg-brand-gold px-6 py-3.5 font-sans text-sm font-semibold text-brand-charcoal transition-all duration-200 hover:bg-neutral-white"
            >
              <span>Request Industrial EPC Audit</span>
              <ArrowUpRight
                size={17}
                className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>

            <Link
              to="/projects"
              className="inline-flex items-center gap-2 rounded-full border border-neutral-white/25 px-6 py-3.5 font-sans text-sm font-semibold text-neutral-white transition-colors duration-200 hover:border-brand-gold hover:text-brand-gold"
            >
              View Installations
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default IndustrialSolarHeroSection;