import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, MapPin, X } from "lucide-react";
import { doc, getDoc } from "firebase/firestore";

import { db } from "../firebase/firebase";
import { getOptimizedImageUrl } from "../config/cloudinary";
import {
  extractDriveFileId,
  getDriveImageCandidates,
} from "../utils/driveMedia";

const PROJECTS_REF = doc(db, "featuredProjectsSection", "content");

const getProjectImages = (project) => {
  if (Array.isArray(project?.images)) {
    return project.images
      .filter((image) => image && (image.url || image.originalUrl))
      .map((image, index) => ({
        id: image.id || `project-image-${index}`,
        url: image.url || image.originalUrl || "",
        source:
          image.source ||
          (extractDriveFileId(image.originalUrl || image.url)
            ? "googleDrive"
            : "cloudinary"),
        originalUrl: image.originalUrl || "",
      }));
  }

  // Backwards compatibility for projects created before multi-image galleries.
  if (!project?.image) return [];
  const isDrive =
    project.imageSource === "googleDrive" ||
    Boolean(extractDriveFileId(project.imageOriginalUrl)) ||
    Boolean(extractDriveFileId(project.image));
  return [
    {
      id: "legacy-cover",
      url: project.image,
      source: isDrive ? "googleDrive" : "cloudinary",
      originalUrl: isDrive ? project.imageOriginalUrl || project.image : "",
    },
  ];
};

const getImageCandidates = (image, width = 1600) => {
  if (!image) return [];
  if (image.source === "googleDrive" || extractDriveFileId(image.originalUrl)) {
    return getDriveImageCandidates(image.originalUrl || image.url, width);
  }
  return image.url ? [getOptimizedImageUrl(image.url, width)] : [];
};

const widthForProjectFrame = (className) =>
  className?.includes("max-w") ? 1800 : 1200;

const ProjectSlideImage = ({
  image,
  project,
  width = 1200,
  loading = "lazy",
}) => {
  const candidates = useMemo(
    () => getImageCandidates(image, width),
    [image, width]
  );
  const [candidateIndex, setCandidateIndex] = useState(0);

  useEffect(() => {
    setCandidateIndex(0);
  }, [image?.id, image?.url, image?.originalUrl]);

  const source = candidates[candidateIndex];

  if (!source) {
    return (
      <div className="flex h-full w-full items-center justify-center text-xs text-neutral-muted">
        Project photo unavailable
      </div>
    );
  }

  return (
    <img
      src={source}
      alt={project?.alt || project?.title || "OCTA8 SPACES project photo"}
      loading={loading}
      decoding="async"
      referrerPolicy="no-referrer"
      className="h-full w-full object-contain"
      onError={() => setCandidateIndex((current) => current + 1)}
    />
  );
};

const ProjectSlideshow = ({
  project,
  onOpen,
  className = "",
  loading = "lazy",
  showCategory = true,
}) => {
  const images = useMemo(() => getProjectImages(project), [project]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [touchStart, setTouchStart] = useState(null);

  useEffect(() => {
    setActiveIndex(0);
  }, [project?.id, project?.images, project?.image]);

  const changeSlide = (nextDirection) => {
    if (images.length < 2) return;
    setDirection(nextDirection);
    setActiveIndex(
      (current) => (current + nextDirection + images.length) % images.length
    );
  };

  const activeImage = images[activeIndex];

  return (
    <div
      className={`group/slideshow relative overflow-hidden bg-[#EAE5DE] ${className}`}
      onTouchStart={(event) => setTouchStart(event.touches[0].clientX)}
      onTouchEnd={(event) => {
        if (touchStart === null) return;
        const delta = event.changedTouches[0].clientX - touchStart;
        if (Math.abs(delta) > 45) changeSlide(delta < 0 ? 1 : -1);
        setTouchStart(null);
      }}
    >
      <button
        type="button"
        onClick={onOpen}
        disabled={!onOpen}
        className={`absolute inset-0 z-0 block h-full w-full ${onOpen ? "cursor-zoom-in" : "cursor-default"}`}
        aria-label={`Open ${project?.title || "project"} gallery`}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activeImage?.id || activeIndex}
            initial={{ opacity: 0, x: direction * 14 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -14 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="absolute inset-0"
          >
            {activeImage ? (
              <ProjectSlideImage
                image={activeImage}
                project={project}
                width={widthForProjectFrame(className)}
                loading={loading}
              />
            ) : (
              <div className="flex h-full items-center justify-center text-xs text-neutral-muted">
                No project photo
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </button>

      {showCategory && project?.category && (
        <span className="pointer-events-none absolute left-4 top-4 z-10 rounded-full border border-white/50 bg-brand-charcoal/55 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-white backdrop-blur-sm">
          {project.category}
        </span>
      )}

      {images.length > 1 && (
        <>
          <span className="pointer-events-none absolute right-4 top-4 z-10 rounded-full bg-brand-charcoal/65 px-3 py-1.5 text-[10px] font-semibold tabular-nums text-white backdrop-blur-sm">
            {String(activeIndex + 1).padStart(2, "0")} /{" "}
            {String(images.length).padStart(2, "0")}
          </span>
          <button
            type="button"
            onClick={() => changeSlide(-1)}
            aria-label="Previous project photo"
            className="absolute left-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/60 bg-brand-charcoal/65 text-white opacity-100 shadow-lg backdrop-blur-sm transition hover:bg-brand-gold hover:text-brand-charcoal sm:opacity-0 sm:group-hover/slideshow:opacity-100"
          >
            <ArrowRight className="rotate-180" size={16} />
          </button>
          <button
            type="button"
            onClick={() => changeSlide(1)}
            aria-label="Next project photo"
            className="absolute right-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/60 bg-brand-charcoal/65 text-white opacity-100 shadow-lg backdrop-blur-sm transition hover:bg-brand-gold hover:text-brand-charcoal sm:opacity-0 sm:group-hover/slideshow:opacity-100"
          >
            <ArrowRight size={16} />
          </button>
          <div className="absolute inset-x-0 bottom-3 z-20 flex justify-center gap-1.5">
            {images.map((image, index) => (
              <button
                key={image.id}
                type="button"
                onClick={() => {
                  setDirection(index > activeIndex ? 1 : -1);
                  setActiveIndex(index);
                }}
                aria-label={`Show project photo ${index + 1}`}
                aria-current={index === activeIndex ? "true" : undefined}
                className={`h-1.5 rounded-full transition-all duration-300 ${index === activeIndex ? "w-6 bg-brand-gold" : "w-1.5 bg-white/75 hover:bg-white"}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
};

const ProjectCard = ({ project, index, onSelect }) => (
  <motion.article
    layout
    initial={{ opacity: 0, y: 24 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.12 }}
    transition={{ duration: 0.55, delay: Math.min(index * 0.06, 0.24) }}
    className="group"
  >
    <ProjectSlideshow
      project={project}
      onOpen={() => onSelect(project)}
      className="aspect-[4/5] w-full rounded-[4px]"
    />

    <button
      type="button"
      onClick={() => onSelect(project)}
      className="flex w-full items-start justify-between gap-4 pt-4 text-left"
    >
      <div className="min-w-0">
        <h3 className="font-heading text-xl font-semibold leading-snug text-brand-charcoal transition-colors group-hover:text-[#9B681F] sm:text-2xl">
          {project.title}
        </h3>
        {project.location && (
          <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-neutral-muted">
            <MapPin size={13} className="text-brand-gold" />
            {project.location}
          </p>
        )}
        {project.description && (
          <p className="mt-3 max-w-xl text-sm leading-6 text-neutral-muted">
            {project.description}
          </p>
        )}
        {getProjectImages(project).length > 1 && (
          <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#A8742A]">
            {getProjectImages(project).length} project photos · Slide to explore
          </p>
        )}
      </div>
      <span className="mt-1 shrink-0 font-heading text-sm text-neutral-muted/60">
        {String(index + 1).padStart(2, "0")}
      </span>
    </button>
  </motion.article>
);

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [heroSlides, setHeroSlides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [activeCategory, setActiveCategory] = useState("All work");
  const [selectedProject, setSelectedProject] = useState(null);
  const [heroIndex, setHeroIndex] = useState(0);
  const [heroPaused, setHeroPaused] = useState(false);
  const [heroCandidateIndex, setHeroCandidateIndex] = useState(0);

  useEffect(() => {
    document.title = "Our Projects | OCTA8 SPACES";
    let mounted = true;

    const fetchProjects = async () => {
      try {
        const snapshot = await getDoc(PROJECTS_REF);
        if (!mounted) return;

        if (!snapshot.exists()) {
          setProjects([]);
          setHeroSlides([]);
          return;
        }

        const data = snapshot.data();
        const portfolioProjects = Array.isArray(data.projects)
          ? [...data.projects]
              .filter(
                (project) =>
                  project.showInPortfolio !== false &&
                  Boolean(project.title?.trim()) &&
                  Boolean(
                    (Array.isArray(project.images) && project.images.length) ||
                      project.image
                  )
              )
              .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
          : [];

        const savedHeroSlides = Array.isArray(data.heroSlides)
          ? data.heroSlides.filter(
              (slide) => slide && (slide.url || slide.originalUrl)
            )
          : [];

        setProjects(portfolioProjects);
        setHeroSlides(savedHeroSlides);
      } catch (error) {
        console.error("Projects page loading error:", error);
        if (mounted) setLoadError(true);
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchProjects();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedProject) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event) => {
      if (event.key === "Escape") setSelectedProject(null);
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedProject]);

  const categories = useMemo(() => {
    const values = [
      ...new Set(
        projects.map((project) => project.category?.trim()).filter(Boolean)
      ),
    ];
    return ["All work", ...values];
  }, [projects]);

  const filteredProjects = useMemo(
    () =>
      projects.filter(
        (project) =>
          activeCategory === "All work" ||
          project.category?.trim() === activeCategory
      ),
    [projects, activeCategory]
  );

  const featuredProject = projects[0] || null;
  const totalLocations = new Set(
    projects.map((project) => project.location?.trim()).filter(Boolean)
  ).size;

  // Prefer dedicated landscape heroSlides from admin; fall back to project photos.
  const activeSlides = useMemo(() => {
    if (heroSlides.length > 0) {
      return heroSlides.map((slide, idx) => ({
        id: slide.id || `hero-slide-${idx}`,
        image: {
          url: slide.url || slide.originalUrl || "",
          source:
            slide.source ||
            (extractDriveFileId(slide.originalUrl || slide.url)
              ? "googleDrive"
              : "cloudinary"),
          originalUrl: slide.originalUrl || "",
        },
        caption: slide.caption || "",
      }));
    }

    return projects.slice(0, 5).map((project, idx) => ({
      id: project.id || `project-hero-${idx}`,
      image: getProjectImages(project)[0],
      caption: project.title || "",
    }));
  }, [heroSlides, projects]);

  useEffect(() => {
    if (heroIndex >= activeSlides.length) setHeroIndex(0);
  }, [activeSlides.length, heroIndex]);

  useEffect(() => {
    setHeroCandidateIndex(0);
  }, [heroIndex, activeSlides]);

  useEffect(() => {
    if (activeSlides.length < 2 || heroPaused) return undefined;

    const timer = setInterval(() => {
      setHeroIndex((current) => (current + 1) % activeSlides.length);
    }, 5500);

    return () => clearInterval(timer);
  }, [activeSlides.length, heroPaused]);

  const currentHeroSlide = activeSlides[heroIndex] || null;
  const heroBackgroundCandidates = useMemo(
    () =>
      currentHeroSlide?.image
        ? getImageCandidates(currentHeroSlide.image, 1920)
        : [],
    [currentHeroSlide]
  );
  const heroBackgroundSrc = heroBackgroundCandidates[heroCandidateIndex] || "";

  return (
    <main className="min-h-screen bg-[#F7F6F3] text-brand-charcoal">
      {/* Architectural Moving Solar Hero — Full Screen */}
<section
  className="relative flex min-h-screen w-full flex-col justify-between overflow-hidden bg-[#161413] text-white"
  onMouseEnter={() => setHeroPaused(true)}
  onMouseLeave={() => setHeroPaused(false)}
>
  {/* Auto-moving Ken Burns background layer */}
  <div className="absolute inset-0 z-0 overflow-hidden">
    <AnimatePresence mode="wait">
      {heroBackgroundSrc ? (
        <motion.div
          key={currentHeroSlide?.id || heroIndex}
          initial={{ opacity: 0, scale: 1.07 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.02 }}
          transition={{
            opacity: { duration: 0.9, ease: "easeInOut" },
            scale: { duration: 6.5, ease: "easeOut" },
          }}
          className="absolute inset-0"
        >
          <img
            src={heroBackgroundSrc}
            alt={
              currentHeroSlide?.caption ||
              "OCTA8 SPACES solar installation"
            }
            referrerPolicy="no-referrer"
            className="h-full w-full object-cover"
            onError={() =>
              setHeroCandidateIndex((current) => current + 1)
            }
          />
        </motion.div>
      ) : (
        <motion.div
          key="fallback-bg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(217,163,77,0.28),transparent_50%),linear-gradient(135deg,#1B1719_0%,#2B2420_100%)]"
        />
      )}
    </AnimatePresence>

    {/* Subtle architectural vignette */}
    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#141210]/90 via-[#141210]/30 to-[#141210]/35" />
    <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#141210]/75 via-transparent to-transparent" />
  </div>

  {/* Top bar: Brand stamp + quick sector pills */}
  <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 pt-24 sm:px-8 sm:pt-28 lg:px-10">
    <div className="inline-flex items-center gap-2.5 rounded-full border border-white/25 bg-black/25 px-4 py-2 backdrop-blur-md">
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand-gold" />
      <span className="text-[10px] font-bold uppercase tracking-[0.24em] text-white/95">
        OCTA8 SPACES · Portfolio
      </span>
    </div>

    <div className="hidden flex-wrap items-center gap-2 md:flex">
      {categories.slice(0, 5).map((cat) => (
        <a
          key={cat}
          href="#our-work"
          onClick={() => setActiveCategory(cat)}
          className={`rounded-full px-4 py-2 text-[10px] font-bold uppercase tracking-[0.16em] backdrop-blur-md transition ${
            activeCategory === cat
              ? "bg-brand-gold text-brand-charcoal"
              : "border border-white/25 bg-black/20 text-white/85 hover:border-brand-gold hover:text-brand-gold"
          }`}
        >
          {cat}
        </a>
      ))}
    </div>
  </div>

  {/* Bottom editorial layout */}
  <div className="relative z-10 mx-auto w-full max-w-[1440px] px-5 pb-10 pt-20 sm:px-8 sm:pb-12 lg:px-10 lg:pb-14">
    <div className="grid items-end gap-8 lg:grid-cols-[1.2fr_0.8fr]">
      {/* Left: Headline & CTAs */}
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
      >
        <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.26em] text-brand-gold">
          {currentHeroSlide?.caption
            ? currentHeroSlide.caption
            : "Clean Energy · Real Rooftops"}
        </p>

        <h1 className="font-heading text-[2.8rem] leading-[0.98] tracking-[-0.03em] sm:text-6xl lg:text-[4.8rem]">
          <span className="block font-light text-white/90">
            Engineering the sun
          </span>
          <span className="mt-1 block font-bold uppercase text-white">
            For real <span className="text-brand-gold">spaces.</span>
          </span>
        </h1>

        <p className="mt-5 max-w-lg text-sm leading-7 text-white/80 sm:text-base">
          Explore commissioned residential, commercial, industrial, and PM
          Surya Ghar solar installations built for decades of clean output.
        </p>

        <div className="mt-7 flex flex-wrap items-center gap-3">
          <a
            href="#our-work"
            className="inline-flex items-center gap-2.5 rounded-full bg-brand-gold px-7 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-brand-charcoal shadow-lg transition hover:-translate-y-0.5 hover:bg-[#E0AF5B]"
          >
            Explore projects <ArrowRight size={15} />
          </a>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-white/10 px-6 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-white backdrop-blur-md transition hover:border-brand-gold hover:bg-white/15"
          >
            Get a free quote <ArrowUpRight size={15} />
          </Link>
        </div>
      </motion.div>

      {/* Right: Bento Proof Card + Progress Dots */}
      <div className="ml-auto flex w-full max-w-md flex-col gap-3">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.14 }}
          className="rounded-2xl border border-white/20 bg-black/35 p-5 backdrop-blur-xl sm:p-6"
        >
          <div className="grid grid-cols-3 divide-x divide-white/15 pb-5">
            <div className="pr-3">
              <p className="font-heading text-2xl font-bold text-white sm:text-3xl">
                {String(projects.length).padStart(2, "0")}
              </p>
              <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-white/60">
                Projects
              </p>
            </div>
            <div className="px-3">
              <p className="font-heading text-2xl font-bold text-brand-gold sm:text-3xl">
                {String(Math.max(categories.length - 1, 0)).padStart(2, "0")}
              </p>
              <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-white/60">
                Sectors
              </p>
            </div>
            <div className="pl-3">
              <p className="font-heading text-2xl font-bold text-white sm:text-3xl">
                {String(totalLocations).padStart(2, "0")}
              </p>
              <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-white/60">
                Locations
              </p>
            </div>
          </div>

          {featuredProject && (
            <button
              type="button"
              onClick={() => setSelectedProject(featuredProject)}
              className="group flex w-full items-center justify-between gap-4 border-t border-white/15 pt-4 text-left"
            >
              <div className="min-w-0">
                <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-brand-gold">
                  Featured installation
                </p>
                <p className="mt-1 truncate font-heading text-base font-semibold text-white">
                  {featuredProject.title}
                </p>
                {featuredProject.location && (
                  <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-white/65">
                    <MapPin size={11} className="text-brand-gold" />
                    {featuredProject.location}
                  </p>
                )}
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition group-hover:border-brand-gold group-hover:bg-brand-gold group-hover:text-brand-charcoal">
                <ArrowUpRight size={17} />
              </span>
            </button>
          )}
        </motion.div>

        {activeSlides.length > 1 && (
          <div className="flex items-center justify-end gap-2 px-1">
            {activeSlides.map((slide, idx) => {
              const isActive = idx === heroIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setHeroIndex(idx)}
                  aria-label={`Show hero slide ${idx + 1}`}
                  className={`relative h-1.5 overflow-hidden rounded-full transition-all duration-300 ${
                    isActive
                      ? "w-10 bg-white/30"
                      : "w-2 bg-white/40 hover:bg-white/70"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      key={`bar-${heroIndex}-${heroPaused}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: heroPaused ? 0.5 : 1 }}
                      transition={{
                        duration: heroPaused ? 0.2 : 5.5,
                        ease: "linear",
                      }}
                      style={{ transformOrigin: "left" }}
                      className="absolute inset-0 bg-brand-gold"
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  </div>
</section>

      {/* Project collection */}
      <section id="our-work" className="scroll-mt-20 py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55 }}
            className="mb-9 flex flex-col justify-between gap-5 border-b border-[#DED9D1] pb-7 sm:flex-row sm:items-end"
          >
            <div>
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.24em] text-[#A8742A]">
                Selected projects
              </p>
              <h2 className="font-heading text-3xl font-semibold tracking-tight sm:text-4xl lg:text-[46px]">
                Built around real needs.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-neutral-muted sm:text-base">
                A selection of spaces, installations and ideas brought to life
                by the OCTA8 SPACES team.
              </p>
            </div>
            <p className="text-xs text-neutral-muted">
              {loading
                ? "Loading our work..."
                : `${filteredProjects.length} projects`}
            </p>
          </motion.div>

          {categories.length > 1 && (
            <div className="mb-10 flex flex-wrap gap-2">
              {categories.map((category) => {
                const active = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setActiveCategory(category)}
                    className={`rounded-full px-5 py-2.5 text-xs font-semibold transition duration-300 ${
                      active
                        ? "bg-brand-charcoal text-white"
                        : "border border-[#DCD6CE] bg-white text-neutral-muted hover:border-brand-gold hover:text-brand-charcoal"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          )}

          {loading ? (
            <div className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
              {[0, 1, 2].map((item) => (
                <div key={item} className="animate-pulse">
                  <div className="aspect-[4/5] rounded-sm bg-[#EAE5DE]" />
                  <div className="mt-5 h-5 w-3/4 rounded bg-[#EAE5DE]" />
                  <div className="mt-3 h-3 w-1/3 rounded bg-[#EAE5DE]" />
                </div>
              ))}
            </div>
          ) : loadError ? (
            <div className="rounded-xl bg-white px-6 py-16 text-center">
              <h3 className="font-heading text-xl font-semibold">
                Our projects are temporarily unavailable.
              </h3>
              <p className="mt-2 text-sm text-neutral-muted">
                Please try again later or contact our team.
              </p>
              <Link
                to="/contact"
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand-charcoal px-5 py-3 text-sm font-semibold text-white"
              >
                Contact us <ArrowUpRight size={16} />
              </Link>
            </div>
          ) : filteredProjects.length ? (
            <motion.div
              layout
              className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3"
            >
              <AnimatePresence mode="popLayout">
                {filteredProjects.map((project, index) => (
                  <ProjectCard
                    key={project.id || `${project.title}-${index}`}
                    project={project}
                    index={index}
                    onSelect={setSelectedProject}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          ) : (
            <div className="rounded-xl bg-white px-6 py-16 text-center">
              <h3 className="font-heading text-xl font-semibold">
                No projects in this category yet.
              </h3>
              <p className="mt-2 text-sm text-neutral-muted">
                Choose another category to explore our work.
              </p>
              <button
                type="button"
                onClick={() => setActiveCategory("All work")}
                className="mt-5 rounded-full border border-neutral-border px-5 py-2.5 text-xs font-semibold hover:border-brand-gold"
              >
                View all projects
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Closing invitation */}
      <section className="bg-[#EDE8E0] py-16 sm:py-20">
        <div className="mx-auto flex max-w-[1440px] flex-col justify-between gap-7 px-5 sm:px-8 md:flex-row md:items-center lg:px-10">
          <div className="max-w-2xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#A8742A]">
              Your idea could be next
            </p>
            <h2 className="mt-3 font-heading text-3xl font-semibold leading-tight sm:text-4xl">
              Let's create a space that moves you forward.
            </h2>
            <p className="mt-3 text-sm leading-7 text-neutral-muted">
              Tell us what you have in mind. We'll help shape the next step.
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex w-fit items-center gap-3 rounded-full bg-brand-charcoal px-7 py-4 text-sm font-semibold text-white transition duration-300 hover:-translate-y-0.5 hover:bg-brand-gold hover:text-brand-charcoal"
          >
            Discuss your project <ArrowUpRight size={17} />
          </Link>
        </div>
      </section>

      {/* Project details */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-brand-charcoal/85 p-3 backdrop-blur-sm sm:p-6"
            role="presentation"
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={{ duration: 0.25 }}
              onClick={(event) => event.stopPropagation()}
              className="relative my-auto grid w-full max-w-5xl overflow-hidden rounded-xl bg-[#F7F6F3] shadow-2xl md:grid-cols-[1.15fr_0.85fr]"
              role="dialog"
              aria-modal="true"
              aria-label={`${selectedProject.title} project details`}
            >
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
                className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-brand-charcoal/75 text-white transition hover:bg-brand-gold hover:text-brand-charcoal"
              >
                <X size={19} />
              </button>

              <ProjectSlideshow
                project={selectedProject}
                onOpen={undefined}
                className="min-h-[360px] aspect-[4/5] md:min-h-[560px] md:aspect-auto"
                loading="eager"
                showCategory={false}
              />

              <div className="flex flex-col justify-center p-7 sm:p-10">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A8742A]">
                  {selectedProject.category || "Selected work"}
                </p>
                <h2 className="mt-3 font-heading text-3xl font-semibold leading-tight sm:text-4xl">
                  {selectedProject.title}
                </h2>
                {selectedProject.location && (
                  <p className="mt-4 inline-flex items-center gap-2 text-sm text-neutral-muted">
                    <MapPin size={15} className="text-brand-gold" />
                    {selectedProject.location}
                  </p>
                )}
                {selectedProject.description && (
                  <p className="mt-6 border-t border-[#DED9D1] pt-6 text-sm leading-7 text-neutral-muted">
                    {selectedProject.description}
                  </p>
                )}
                <div className="mt-8 flex flex-wrap gap-3">
                  {selectedProject.link &&
                  selectedProject.link !== "/projects" ? (
                    selectedProject.link.startsWith("http") ? (
                      <a
                        href={selectedProject.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full bg-brand-charcoal px-5 py-3 text-xs font-semibold text-white transition hover:bg-brand-gold hover:text-brand-charcoal"
                      >
                        More about this project <ArrowUpRight size={15} />
                      </a>
                    ) : (
                      <Link
                        to={selectedProject.link}
                        onClick={() => setSelectedProject(null)}
                        className="inline-flex items-center gap-2 rounded-full bg-brand-charcoal px-5 py-3 text-xs font-semibold text-white transition hover:bg-brand-gold hover:text-brand-charcoal"
                      >
                        More about this project <ArrowUpRight size={15} />
                      </Link>
                    )
                  ) : (
                    <Link
                      to="/contact"
                      onClick={() => setSelectedProject(null)}
                      className="inline-flex items-center gap-2 rounded-full bg-brand-charcoal px-5 py-3 text-xs font-semibold text-white transition hover:bg-brand-gold hover:text-brand-charcoal"
                    >
                      Discuss a similar project <ArrowUpRight size={15} />
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedProject(null)}
                    className="rounded-full border border-[#D7D0C6] px-5 py-3 text-xs font-semibold text-brand-charcoal transition hover:border-brand-gold"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
};

export default Projects;