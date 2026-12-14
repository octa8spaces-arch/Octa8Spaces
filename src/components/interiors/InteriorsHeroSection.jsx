import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { motion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

import { db } from "../../firebase/firebase";
import { getOptimizedImageUrl } from "../../config/cloudinary";

const DEFAULT_INTERIORS_IMAGE =
  "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1800&q=85";

const FALLBACK_HERO = {
  eyebrow: "OCTA8 SPACES · INTERIOR DESIGN",
  title: "Thoughtful Interiors for",
  highlight: "Everyday Living.",
  description:
    "Residential and commercial interiors shaped around your lifestyle, your work, and the way you want every space to feel.",
  imageUrl: DEFAULT_INTERIORS_IMAGE,
  primaryCtaLabel: "Plan Your Space",
  secondaryCtaLabel: "Explore Interiors",
  isActive: true,
};

const InteriorsHeroSection = () => {
  const [heroData, setHeroData] = useState(FALLBACK_HERO);

  useEffect(() => {
    let isMounted = true;

    const fetchInteriorsHero = async () => {
      try {
        const snapshot = await getDoc(doc(db, "interiorsPage", "hero"));

        if (!isMounted || !snapshot.exists()) return;

        const data = snapshot.data();
        if (data.isActive === false) return;

        setHeroData({
          ...FALLBACK_HERO,
          ...data,
          imageUrl: data.imageUrl || DEFAULT_INTERIORS_IMAGE,
        });
      } catch (error) {
        console.error("InteriorsHeroSection Firestore fetch error:", error);
      }
    };

    fetchInteriorsHero();

    return () => {
      isMounted = false;
    };
  }, []);

  const backgroundImage = heroData.imageUrl || DEFAULT_INTERIORS_IMAGE;

  return (
    <section className="relative flex min-h-[480px] items-end overflow-hidden bg-brand-charcoal py-16 text-neutral-white sm:min-h-[540px] lg:min-h-[600px] lg:py-24">
      {/* Full-width interior photograph, matching the About and Solar heroes */}
      <img
        src={getOptimizedImageUrl(backgroundImage, 1600)}
        alt={`${heroData.title} ${heroData.highlight}`.trim()}
        loading="eager"
        fetchPriority="high"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* A restrained warm glow gives this page its own interior-design character */}
      <div
        className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-brand-gold/15 blur-3xl"
        aria-hidden="true"
      />

      {/* Same dark image treatment used by the About and Solar hero sections */}
      <div
        className="absolute inset-0 bg-gradient-to-t from-brand-charcoal via-brand-charcoal/70 to-brand-charcoal/35"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-brand-charcoal/35 via-transparent to-transparent"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 sm:px-6 xl:px-8">
        <div className="grid items-end gap-8 lg:grid-cols-12">
          {/* HERO COPY */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="lg:col-span-8"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-brand-gold">
              {heroData.eyebrow}
            </p>

            <h1 className="mt-4 max-w-4xl font-heading text-4xl font-bold leading-[1.06] tracking-tight text-neutral-white sm:text-5xl lg:text-6xl">
              {heroData.title}{" "}
              {heroData.highlight && (
                <span className="text-brand-gold">{heroData.highlight}</span>
              )}
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-neutral-border/90 sm:text-lg">
              {heroData.description}
            </p>
          </motion.div>

          {/* HERO ACTIONS */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: "easeOut" }}
            className="flex flex-wrap items-center gap-4 lg:col-span-4 lg:justify-end"
          >
            <Link
              to="/contact"
              className="group inline-flex items-center gap-2 rounded-full bg-brand-gold px-6 py-3.5 text-sm font-semibold text-brand-charcoal transition-all duration-200 hover:bg-neutral-white"
            >
              <span>{heroData.primaryCtaLabel || "Plan Your Space"}</span>
              <ArrowUpRight
                size={17}
                className="transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>

            <a
              href="#interior-solutions"
              className="inline-flex items-center gap-2 rounded-full border border-neutral-white/25 px-6 py-3.5 text-sm font-semibold text-neutral-white transition-colors duration-200 hover:border-brand-gold hover:text-brand-gold"
            >
              {heroData.secondaryCtaLabel || "Explore Interiors"}
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default InteriorsHeroSection;
