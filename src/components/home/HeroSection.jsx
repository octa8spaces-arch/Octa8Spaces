
import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { collection, getDocs } from "firebase/firestore";
import { db } from "../../firebase/firebase";
import { getOptimizedImageUrl } from "../../config/cloudinary";

/*
  Temporary fallback slides.

  These are used until the heroSlides collection
  contains active slides with valid Cloudinary URLs.
*/

const FALLBACK_SLIDES = [
  {
    id: "default-solar",
    eyebrow: "SOLAR ENERGY SOLUTIONS",
    title: "Powering a",
    highlight: "Brighter Tomorrow.",
    description:
      "Make the most of clean energy with thoughtfully planned solar solutions for homes, businesses and industries.",
    imageUrl: "/images/hero-solar.jpg",
    primaryButtonText: "Explore Solar Solutions",
    primaryButtonLink: "/solar",
    secondaryButtonText: "View Our Projects",
    secondaryButtonLink: "/projects",
  },
  {
    id: "default-interiors",
    eyebrow: "INTERIOR SOLUTIONS",
    title: "Spaces That Feel",
    highlight: "Like Home.",
    description:
      "Discover interior solutions that bring together comfort, functionality and thoughtful design.",
    imageUrl: "/images/interior-service.jpg",
    primaryButtonText: "Explore Interiors",
    primaryButtonLink: "/interiors",
    secondaryButtonText: "Get in Touch",
    secondaryButtonLink: "/contact",
  },
  {
    id: "default-commercial",
    eyebrow: "SOLUTIONS FOR BUSINESSES",
    title: "Designed for Today.",
    highlight: "Ready for Tomorrow.",
    description:
      "Explore solar and interior solutions designed around the needs of modern businesses and workspaces.",
    imageUrl: "/images/solar-service.jpg",
    primaryButtonText: "Explore Our Solutions",
    primaryButtonLink: "/solar",
    secondaryButtonText: "Contact Our Team",
    secondaryButtonLink: "/contact",
  },
];

const SLIDE_INTERVAL = 6500;

const HeroSection = () => {
  const [slides, setSlides] = useState(FALLBACK_SLIDES);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [failedImages, setFailedImages] = useState({});

  const activeSlide = slides[currentIndex] || FALLBACK_SLIDES[0];

  // Fetch active hero slides from Firebase.
  useEffect(() => {
    let cancelled = false;

    const fetchHeroSlides = async () => {
      try {
        const snapshot = await getDocs(
          collection(db, "heroSlides")
        );

        const firebaseSlides = snapshot.docs
          .map((document) => ({
            id: document.id,
            ...document.data(),
          }))
          .filter(
            (slide) =>
              slide.isActive !== false &&
              typeof slide.imageUrl === "string" &&
              slide.imageUrl.trim() !== ""
          )
          .sort(
            (a, b) =>
              Number(a.sortOrder || 0) -
              Number(b.sortOrder || 0)
          );

        if (!cancelled && firebaseSlides.length > 0) {
          setSlides(firebaseSlides);
          setCurrentIndex(0);
        }
      } catch (error) {
        console.warn(
          "Could not load hero slides from Firebase. Using fallback slides.",
          error
        );
      }
    };

    fetchHeroSlides();

    return () => {
      cancelled = true;
    };
  }, []);

  // Automatically move to the next slide.
  useEffect(() => {
    if (slides.length <= 1 || isPaused) return;

    const timer = setInterval(() => {
      setCurrentIndex((previousIndex) =>
        (previousIndex + 1) % slides.length
      );
    }, SLIDE_INTERVAL);

    return () => clearInterval(timer);
  }, [slides.length, isPaused]);

  // Reset failed image state when the slide changes.
  useEffect(() => {
    setFailedImages({});
  }, [currentIndex]);

  const goToNext = () => {
    setCurrentIndex(
      (previousIndex) => (previousIndex + 1) % slides.length
    );
  };

  const goToPrevious = () => {
    setCurrentIndex(
      (previousIndex) =>
        (previousIndex - 1 + slides.length) % slides.length
    );
  };

  const goToSlide = (index) => {
    setCurrentIndex(index);
  };

  const imageUrl = activeSlide.imageUrl
    ? getOptimizedImageUrl(activeSlide.imageUrl, 1920)
    : "";

  return (
    <section
      className="relative isolate min-h-[620px] overflow-hidden
        bg-brand-charcoal text-brand-offwhite
        lg:min-h-[690px]"
      aria-label="OCTA8 SPACES featured solutions"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >

      {/* BACKGROUND SLIDESHOW */}
      <AnimatePresence initial={false}>
        <motion.div
          key={activeSlide.id}
          className="absolute inset-0 -z-10"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.1, ease: "easeInOut" }}
        >
          {!failedImages[activeSlide.id] && imageUrl && (
            <motion.img
              src={imageUrl}
              alt=""
              aria-hidden="true"
              className="absolute inset-0 h-full w-full object-cover"
              initial={{ scale: 1.09 }}
              animate={{ scale: 1 }}
              transition={{
                duration: 7,
                ease: "linear",
              }}
              onError={() => {
                setFailedImages((previous) => ({
                  ...previous,
                  [activeSlide.id]: true,
                }));
              }}
            />
          )}

          {/* IMAGE OVERLAY */}
          <div
            className="absolute inset-0
              bg-[linear-gradient(90deg,rgba(27,23,25,0.94)_0%,rgba(27,23,25,0.78)_52%,rgba(27,23,25,0.35)_100%)]"
          />

          <div
            className="absolute inset-0
              bg-[linear-gradient(0deg,rgba(27,23,25,0.55)_0%,transparent_45%)]"
          />
        </motion.div>
      </AnimatePresence>

      {/* SUBTLE BRAND DETAIL */}
      <div
        className="pointer-events-none absolute right-0 top-0
          hidden h-full w-[1px] bg-brand-gold/20 lg:block"
      />

      {/* MAIN CONTENT */}
      <div
        className="relative mx-auto flex min-h-[620px]
          max-w-[1440px] items-center px-5 pb-28 pt-20
          sm:px-8 lg:min-h-[690px] lg:px-12
          xl:px-16"
      >
        <div className="w-full max-w-[790px]">

          <AnimatePresence mode="wait">
            <motion.div
              key={activeSlide.id}
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{
                duration: 0.65,
                ease: [0.22, 1, 0.36, 1],
              }}
            >

              {/* EYEBROW */}
              <div className="mb-7 flex items-center gap-3">
                <span className="h-[2px] w-10 bg-brand-gold" />

                <p
                  className="font-sans text-xs font-semibold
                    uppercase tracking-[0.22em]
                    text-brand-offwhite/90 sm:text-sm"
                >
                  {activeSlide.eyebrow || "OCTA8 SPACES"}
                </p>
              </div>

              {/* MAIN HEADING */}
              <h1
                className="max-w-[850px] font-heading
                  text-[40px] font-bold leading-[1.08]
                  tracking-[-0.045em] text-brand-offwhite
                  sm:text-5xl md:text-6xl lg:text-[68px]"
              >
                <span className="block">
                  {activeSlide.title}
                </span>

                {activeSlide.highlight && (
                  <span className="mt-1 block text-brand-gold">
                    {activeSlide.highlight}
                  </span>
                )}
              </h1>

              {/* DESCRIPTION */}
              <p
                className="mt-7 max-w-[590px]
                  font-sans text-[15px] font-normal
                  leading-[1.8] text-brand-offwhite/85
                  sm:text-base lg:text-lg"
              >
                {activeSlide.description}
              </p>

              {/* CALL TO ACTIONS */}
              <div className="mt-9 flex flex-wrap items-center gap-4">

                <Link
                  to={activeSlide.primaryButtonLink || "/contact"}
                  className="group inline-flex min-h-12
                    items-center gap-3 rounded-md
                    bg-brand-gold px-6 py-3
                    font-sans text-sm font-semibold
                    text-brand-charcoal transition-all
                    duration-300 hover:-translate-y-1
                    hover:bg-[#D9A34F] hover:shadow-lg"
                >
                  {activeSlide.primaryButtonText || "Explore Solutions"}

                  <ArrowUpRight
                    size={17}
                    className="transition-transform
                      duration-300 group-hover:translate-x-1
                      group-hover:-translate-y-1"
                  />
                </Link>

                {activeSlide.secondaryButtonText && (
                  <Link
                    to={
                      activeSlide.secondaryButtonLink ||
                      "/contact"
                    }
                    className="inline-flex min-h-12 items-center
                      rounded-md border border-brand-offwhite/50
                      px-6 py-3 font-sans text-sm
                      font-semibold text-brand-offwhite
                      transition-all duration-300
                      hover:border-brand-gold
                      hover:bg-brand-offwhite/10
                      hover:text-brand-gold"
                  >
                    {activeSlide.secondaryButtonText}
                  </Link>
                )}
              </div>

            </motion.div>
          </AnimatePresence>

        </div>
      </div>

      {/* SLIDESHOW CONTROLS */}
      <div
        className="absolute bottom-0 left-0 right-0
          z-10 mx-auto flex max-w-[1440px]
          items-center justify-between px-5 pb-7
          sm:px-8 lg:px-12 xl:px-16"
      >

        {/* SLIDE INDICATORS */}
        <div className="flex items-center gap-4">

          <span
            className="font-heading text-sm font-semibold
              tabular-nums text-brand-gold"
          >
            {String(currentIndex + 1).padStart(2, "0")}
          </span>

          <div className="flex items-center gap-2">
            {slides.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                onClick={() => goToSlide(index)}
                aria-label={`Go to slide ${index + 1}`}
                aria-current={
                  currentIndex === index ? "true" : undefined
                }
                className={`h-[3px] rounded-full transition-all
                  duration-300 ${
                    currentIndex === index
                      ? "w-10 bg-brand-gold"
                      : "w-5 bg-brand-offwhite/40 hover:bg-brand-offwhite"
                  }`}
              />
            ))}
          </div>

          <span
            className="font-heading text-sm font-medium
              tabular-nums text-brand-offwhite/60"
          >
            {String(slides.length).padStart(2, "0")}
          </span>
        </div>

        {/* PREVIOUS / NEXT */}
        {slides.length > 1 && (
          <div className="flex items-center gap-2">

            <button
              type="button"
              onClick={goToPrevious}
              aria-label="Previous slide"
              className="flex h-10 w-10 items-center
                justify-center rounded-full
                border border-brand-offwhite/40
                text-brand-offwhite transition-all
                hover:border-brand-gold hover:bg-brand-gold
                hover:text-brand-charcoal"
            >
              <ChevronLeft size={19} />
            </button>

            <button
              type="button"
              onClick={goToNext}
              aria-label="Next slide"
              className="flex h-10 w-10 items-center
                justify-center rounded-full
                border border-brand-offwhite/40
                text-brand-offwhite transition-all
                hover:border-brand-gold hover:bg-brand-gold
                hover:text-brand-charcoal"
            >
              <ChevronRight size={19} />
            </button>

          </div>
        )}

      </div>
    </section>
  );
};

export default HeroSection;
