import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  MapPin,
  X,
  Sparkles,
} from "lucide-react";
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

const ProjectSlideImage = ({ image, project, width = 1200, loading = "lazy" }) => {
  const candidates = useMemo(() => getImageCandidates(image, width), [image, width]);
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
    setActiveIndex((current) => (current + nextDirection + images.length) % images.length);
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
            {String(activeIndex + 1).padStart(2, "0")} / {String(images.length).padStart(2, "0")}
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
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [activeCategory, setActiveCategory] = useState("All work");
  const [selectedProject, setSelectedProject] = useState(null);

  useEffect(() => {
    document.title = "Our Projects | OCTA8 SPACES";
    let mounted = true;

    const fetchProjects = async () => {
      try {
        const snapshot = await getDoc(PROJECTS_REF);
        if (!mounted) return;

        if (!snapshot.exists()) {
          setProjects([]);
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

        setProjects(portfolioProjects);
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
      ...new Set(projects.map((project) => project.category?.trim()).filter(Boolean)),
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

  return (
    <main className="min-h-screen bg-[#F7F6F3] text-brand-charcoal">
      {/* Advertising-style hero */}
      <section className="relative overflow-hidden bg-brand-charcoal text-white">
        <div className="pointer-events-none absolute -right-32 -top-32 h-[460px] w-[460px] rounded-full bg-brand-gold/15 blur-[120px]" />

        <div className="relative mx-auto grid max-w-[1440px] items-center gap-12 px-5 pb-16 pt-20 sm:px-8 sm:pb-20 sm:pt-24 lg:grid-cols-2 lg:gap-16 lg:px-10 lg:pb-24 lg:pt-28">
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <div className="mb-6 flex items-center gap-3">
              <span className="h-px w-10 bg-brand-gold" />
              <p className="text-[10px] font-bold uppercase tracking-[0.26em] text-brand-gold sm:text-xs">
                A portfolio by OCTA8 SPACES
              </p>
            </div>

            <h1 className="max-w-2xl font-heading text-[2.8rem] font-semibold leading-[1.06] tracking-[-0.04em] sm:text-6xl lg:text-[4.4rem]">
              Thoughtful spaces.
              <span className="mt-2 block text-brand-gold">Remarkable results.</span>
            </h1>

            <p className="mt-7 max-w-xl text-sm leading-7 text-white/65 sm:text-base sm:leading-8">
              From clean energy to considered interiors, explore the projects
              where ideas become places, and plans become progress.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a
                href="#our-work"
                className="inline-flex items-center gap-3 rounded-full bg-brand-gold px-6 py-3.5 text-sm font-semibold text-brand-charcoal transition duration-300 hover:-translate-y-0.5 hover:bg-[#D9A34D]"
              >
                Explore our work <ArrowRight size={17} />
              </a>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-white/25 px-5 py-3.5 text-sm font-semibold text-white transition hover:border-brand-gold hover:text-brand-gold"
              >
                Start a project <ArrowUpRight size={16} />
              </Link>
            </div>

            <div className="mt-12 flex flex-wrap gap-8 border-t border-white/15 pt-6">
              <div>
                <p className="font-heading text-3xl font-semibold">
                  {String(projects.length).padStart(2, "0")}
                </p>
                <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-white/45">
                  Projects showcased
                </p>
              </div>
              <div>
                <p className="font-heading text-3xl font-semibold">
                  {String(Math.max(categories.length - 1, 0)).padStart(2, "0")}
                </p>
                <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-white/45">
                  Project types
                </p>
              </div>
              <div>
                <p className="font-heading text-3xl font-semibold">
                  {String(totalLocations).padStart(2, "0")}
                </p>
                <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.2em] text-white/45">
                  Locations
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.97, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.12 }}
            className="relative"
          >
            <div className="absolute -right-3 -top-3 h-24 w-24 border-r border-t border-brand-gold/60 sm:-right-5 sm:-top-5 sm:h-32 sm:w-32" />
            <div className="absolute -bottom-3 -left-3 h-24 w-24 border-b border-l border-brand-gold/50 sm:-bottom-5 sm:-left-5 sm:h-32 sm:w-32" />

            <div className="relative aspect-[1.12] overflow-hidden rounded-[5px] bg-[#332D30] shadow-2xl">
              {featuredProject ? (
                <>
                  <ProjectSlideshow
                    project={featuredProject}
                    onOpen={() => setSelectedProject(featuredProject)}
                    className="absolute inset-0 h-full w-full"
                    loading="eager"
                    showCategory={false}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-brand-charcoal/85 via-brand-charcoal/10 to-transparent" />
                  <div className="pointer-events-none absolute bottom-0 left-0 right-0 p-6 sm:p-9">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-gold">
                      Featured work
                    </p>
                    <h2 className="mt-3 max-w-lg font-heading text-2xl font-semibold leading-tight sm:text-3xl">
                      {featuredProject.title}
                    </h2>
                    {featuredProject.location && (
                      <p className="mt-2 inline-flex items-center gap-2 text-sm text-white/70">
                        <MapPin size={14} className="text-brand-gold" />
                        {featuredProject.location}
                      </p>
                    )}
                  </div>
                </>
              ) : (
                <div className="flex h-full flex-col items-center justify-center px-8 text-center">
                  <Sparkles size={34} className="text-brand-gold" />
                  <p className="mt-4 font-heading text-2xl font-semibold">Made with purpose.</p>
                  <p className="mt-2 max-w-xs text-sm leading-6 text-white/55">
                    Our project stories will appear here as they are added.
                  </p>
                </div>
              )}
            </div>
          </motion.div>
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
              {loading ? "Loading our work..." : `${filteredProjects.length} projects`}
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
            <motion.div layout className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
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
                  {selectedProject.link && selectedProject.link !== "/projects" ? (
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