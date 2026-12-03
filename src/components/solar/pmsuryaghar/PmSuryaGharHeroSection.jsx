import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { motion } from "framer-motion";
import { ArrowUpRight, ExternalLink, CalendarClock } from "lucide-react";

import { db } from "../../../firebase/firebase";
import { getOptimizedImageUrl } from "../../../config/cloudinary";

const DEFAULT_PMSG_IMAGE =
  "https://www.bluekraft.in/wp-content/uploads/2025/06/Muft-Bijli-Yojana.jpg";

const FALLBACK_HERO = {
  eyebrow: "SOLAR SOLUTIONS · PM SURYA GHAR: MUFT BIJLI YOJANA",
  badgeText: "Scheme Window: Active Through 31 March 2027",
  title: "Up to ₹78,000 Subsidy.",
  highlight: "Guided End to End.",
  description:
    "Structured portal registration, DCR-compliant rooftop installation, and DISCOM net-metering support across Telangana, Andhra Pradesh, and Puducherry—backed by 180+ assisted subsidy beneficiaries.",
  imageUrl: DEFAULT_PMSG_IMAGE,
  isActive: true,
};

const resolveHeroImage = (url) => {
  if (!url) return DEFAULT_PMSG_IMAGE;
  return url.includes("res.cloudinary.com")
    ? getOptimizedImageUrl(url, 1600)
    : url;
};

const PmSuryaGharHeroSection = () => {
  const [heroData, setHeroData] = useState(FALLBACK_HERO);

  useEffect(() => {
    let active = true;

    const fetchHero = async () => {
      try {
        const snap = await getDoc(doc(db, "pmSuryaGharPage", "hero"));
        if (!active || !snap.exists()) return;

        const data = snap.data();
        if (data.isActive === false) return;

        setHeroData({
          ...FALLBACK_HERO,
          ...data,
          imageUrl: data.imageUrl || DEFAULT_PMSG_IMAGE,
        });
      } catch (err) {
        console.error("PmSuryaGharHeroSection fetch error:", err);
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
        className="absolute inset-0 bg-gradient-to-t from-brand-charcoal via-brand-charcoal/75 to-brand-charcoal/40"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 sm:px-6 xl:px-8">
        {/* Breadcrumb + Official Window Badge */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          

          {heroData.badgeText && (
            <span className="inline-flex items-center gap-2 rounded-full border border-brand-gold/40 bg-brand-charcoal/75 px-3.5 py-1.5 font-sans text-xs font-semibold text-brand-gold backdrop-blur-md">
              <CalendarClock size={14} />
              <span>{heroData.badgeText}</span>
            </span>
          )}
        </div>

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
              to="/contact?service=pm-surya-ghar"
              className="group inline-flex items-center gap-2 rounded-full bg-brand-gold px-6 py-3.5 font-sans text-sm font-semibold text-brand-charcoal transition-all duration-200 hover:bg-neutral-white"
            >
              <span>Start Subsidy Assessment</span>
              <ArrowUpRight
                size={17}
                className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>

            <a
              href="https://pmsuryaghar.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-neutral-white/25 px-6 py-3.5 font-sans text-sm font-semibold text-neutral-white transition-colors duration-200 hover:border-brand-gold hover:text-brand-gold"
            >
              <span>Official Portal</span>
              <ExternalLink size={15} />
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default PmSuryaGharHeroSection;