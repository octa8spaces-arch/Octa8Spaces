import React, { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowDownRight,
  ArrowUpRight,
  Building2,
  Check,
  Layers3,
  MapPin,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { doc, getDoc } from "firebase/firestore";

import { db } from "../firebase/firebase";
import { getOptimizedImageUrl } from "../config/cloudinary";

const PROJECTS_REF = doc(db, "featuredProjectsSection", "content");

const formatCount = (value) => String(value).padStart(2, "0");

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [activeCategory, setActiveCategory] = useState("All projects");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProject, setSelectedProject] = useState(null);

  useEffect(() => {
    document.title = "Our Projects | OCTA8 SPACES";

    let isMounted = true;

    const fetchProjects = async () => {
      try {
        const snapshot = await getDoc(PROJECTS_REF);

        if (!isMounted) return;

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
                  Boolean(project.image)
              )
              .sort(
                (a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)
              )
          : [];

        setProjects(portfolioProjects);
      } catch (error) {
        console.error("Projects page loading error:", error);
        if (isMounted) setLoadError(true);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchProjects();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedProject) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setSelectedProject(null);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedProject]);

  const categories = useMemo(() => {
    const uniqueCategories = Array.from(
      new Set(
        projects
          .map((project) => project.category?.trim())
          .filter(Boolean)
      )
    );

    return ["All projects", ...uniqueCategories];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return projects.filter((project) => {
      const matchesCategory =
        activeCategory === "All projects" ||
        project.category?.trim() === activeCategory;

      const searchableText = [
        project.title,
        project.category,
        project.location,
        project.description,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      return matchesCategory && (!query || searchableText.includes(query));
    });
  }, [projects, activeCategory, searchQuery]);

  const uniqueLocations = useMemo(
    () => new Set(projects.map((project) => project.location?.trim()).filter(Boolean)).size,
    [projects]
  );

  const featuredProject = projects[0];
  const secondaryProject = projects[1];

  const clearFilters = () => {
    setActiveCategory("All projects");
    setSearchQuery("");
  };

  return (
    <main className="min-h-screen bg-[#F1F5F3]">
      {/* --------------------------------------------------
          EDITORIAL HERO
      -------------------------------------------------- */}
      <section className="relative isolate overflow-hidden bg-gradient-to-br from-brand-charcoal via-[#272226] to-[#171416] text-neutral-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.11]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(255,255,255,.16) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.16) 1px, transparent 1px)",
            backgroundSize: "72px 72px",
            maskImage: "linear-gradient(to right, black, transparent 88%)",
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 -top-48 h-[520px] w-[520px] rounded-full bg-brand-gold/15 blur-[130px]"
        />

        <div className="relative mx-auto grid max-w-[1440px] items-center gap-12 px-5 pb-16 pt-20 sm:px-8 sm:pb-20 sm:pt-24 lg:grid-cols-12 lg:gap-10 lg:px-10 lg:pb-24 lg:pt-28">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: "easeOut" }}
            className="lg:col-span-6"
          >
            <div className="mb-6 inline-flex items-center gap-3">
              <span className="h-px w-9 bg-brand-gold" />
              <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-brand-gold sm:text-xs">
                The OCTA8 project archive
              </span>
            </div>

            <h1 className="max-w-3xl font-heading text-[2.65rem] font-semibold leading-[1.08] tracking-[-0.045em] text-neutral-white sm:text-5xl lg:text-[4.25rem]">
              Spaces shaped by
              <span className="block text-brand-gold">purpose and possibility.</span>
            </h1>

            <p className="mt-6 max-w-xl text-sm leading-7 text-neutral-white/65 sm:text-base sm:leading-8">
              Explore selected work across solar energy and interior solutions.
              Each project reflects a practical brief, a considered approach and
              a space designed around the people who use it.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a
                href="#project-gallery"
                className="group inline-flex items-center gap-3 rounded-full bg-brand-gold px-6 py-3.5 text-sm font-semibold text-brand-charcoal transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#D9A34D]"
              >
                Explore the work
                <ArrowDownRight size={17} className="transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
              </a>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-neutral-white/20 px-5 py-3.5 text-sm font-semibold text-neutral-white/85 transition-colors hover:border-brand-gold hover:text-brand-gold"
              >
                Start a project
                <ArrowUpRight size={16} />
              </Link>
            </div>

            <div className="mt-12 grid max-w-lg grid-cols-3 border-t border-neutral-white/15 pt-6">
              <div className="pr-3">
                <p className="font-heading text-2xl font-semibold text-neutral-white sm:text-3xl">
                  {formatCount(projects.length)}
                </p>
                <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-neutral-white/45 sm:text-[10px]">
                  Projects
                </p>
              </div>
              <div className="border-l border-neutral-white/15 px-4 sm:px-6">
                <p className="font-heading text-2xl font-semibold text-neutral-white sm:text-3xl">
                  {formatCount(Math.max(categories.length - 1, 0))}
                </p>
                <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-neutral-white/45 sm:text-[10px]">
                  Categories
                </p>
              </div>
              <div className="border-l border-neutral-white/15 pl-4 sm:pl-6">
                <p className="font-heading text-2xl font-semibold text-neutral-white sm:text-3xl">
                  {formatCount(uniqueLocations)}
                </p>
                <p className="mt-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-neutral-white/45 sm:text-[10px]">
                  Locations
                </p>
              </div>
            </div>
          </motion.div>

          {/* Dynamic photo composition: uses real images uploaded in Admin */}
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.75, delay: 0.12, ease: "easeOut" }}
            className="relative lg:col-span-6"
          >
            <div className="relative mx-auto max-w-[620px]">
              <div className="absolute -right-3 -top-3 h-28 w-28 rounded-tr-[28px] border-r border-t border-brand-gold/60 sm:-right-5 sm:-top-5 sm:h-36 sm:w-36" />
              <div className="absolute -bottom-4 -left-4 h-24 w-24 rounded-bl-[24px] border-b border-l border-brand-gold/50 sm:-bottom-6 sm:-left-6 sm:h-32 sm:w-32" />

              <div className="relative aspect-[1.13] overflow-hidden rounded-[22px] border border-neutral-white/15 bg-neutral-white/[0.06] shadow-2xl sm:rounded-[28px]">
                {featuredProject ? (
                  <>
                    <img
                      src={getOptimizedImageUrl(featuredProject.image, 1400)}
                      alt={featuredProject.alt || featuredProject.title}
                      fetchPriority="high"
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-brand-charcoal/85 via-brand-charcoal/10 to-brand-charcoal/5" />
                    <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8">
                      <span className="inline-flex rounded-full border border-neutral-white/25 bg-brand-charcoal/35 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.18em] text-brand-gold backdrop-blur-md sm:text-[10px]">
                        Portfolio highlight
                      </span>
                      <h2 className="mt-3 max-w-lg font-heading text-2xl font-semibold leading-tight text-neutral-white sm:text-3xl">
                        {featuredProject.title}
                      </h2>
                      {featuredProject.location && (
                        <p className="mt-2 inline-flex items-center gap-2 text-xs text-neutral-white/70 sm:text-sm">
                          <MapPin size={14} className="text-brand-gold" />
                          {featuredProject.location}
                        </p>
                      )}
                    </div>
                  </>
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#373036] via-[#242024] to-[#151315] p-8">
                    <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-xl border border-neutral-white/10">
                      <div className="absolute left-[16%] top-[15%] h-[70%] w-[27%] border border-brand-gold/45" />
                      <div className="absolute left-[45%] top-[7%] h-[78%] w-[32%] border border-neutral-white/35" />
                      <div className="absolute bottom-[15%] left-[28%] h-[34%] w-[49%] border border-brand-gold/35 bg-brand-gold/[0.06]" />
                      <div className="absolute bottom-[15%] left-[28%] h-[34%] w-[1px] bg-neutral-white/25" />
                      <div className="absolute bottom-[15%] left-[52%] h-[34%] w-[1px] bg-neutral-white/25" />
                      <div className="absolute left-[45%] top-[7%] h-[78%] w-[1px] bg-neutral-white/25" />
                      <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between">
                        <div>
                          <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-brand-gold">
                            OCTA8 SPACES
                          </span>
                          <p className="mt-1 font-heading text-xl font-semibold text-neutral-white sm:text-2xl">
                            Built around better living.
                          </p>
                        </div>
                        <Sparkles className="mb-1 text-brand-gold" size={23} />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {secondaryProject && (
                <div className="absolute -bottom-7 right-3 hidden w-[35%] overflow-hidden rounded-2xl border-[5px] border-brand-charcoal shadow-xl sm:block lg:-right-5">
                  <div className="aspect-[1.12]">
                    <img
                      src={getOptimizedImageUrl(secondaryProject.image, 600)}
                      alt={secondaryProject.alt || secondaryProject.title}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  </div>
                  <div className="bg-brand-charcoal px-3 py-2.5">
                    <p className="truncate text-[10px] font-semibold text-neutral-white">
                      {secondaryProject.title}
                    </p>
                    <p className="mt-0.5 text-[9px] uppercase tracking-[0.13em] text-brand-gold">
                      {secondaryProject.category || "Selected work"}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* --------------------------------------------------
          PROJECT GALLERY
      -------------------------------------------------- */}
      <section id="project-gallery" className="scroll-mt-20 py-16 sm:py-20 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col justify-between gap-6 border-b border-neutral-border pb-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <div className="mb-4 flex items-center gap-3">
                <span className="h-px w-8 bg-brand-gold" />
                <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-brand-gold sm:text-xs">
                  A closer look
                </span>
              </div>
              <h2 className="font-heading text-3xl font-semibold tracking-tight text-brand-charcoal sm:text-4xl lg:text-[46px]">
                The work speaks for itself.
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-neutral-muted sm:text-base">
                Browse the portfolio by project type or find a project by name
                and location.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-medium text-neutral-muted">
              <Layers3 size={16} className="text-brand-gold" />
              <span>
                {loading ? "Loading portfolio" : `${filteredProjects.length} of ${projects.length} projects`}
              </span>
            </div>
          </div>

          {/* Filters */}
          <div className="mt-7 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {categories.map((category) => {
                const selected = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setActiveCategory(category)}
                    className={`shrink-0 rounded-full border px-4 py-2.5 text-xs font-semibold transition-all duration-200 ${
                      selected
                        ? "border-brand-charcoal bg-brand-charcoal text-neutral-white"
                        : "border-neutral-border bg-neutral-white text-neutral-muted hover:border-brand-gold hover:text-brand-charcoal"
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            <label className="relative block w-full lg:max-w-[280px]">
              <Search
                size={17}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-neutral-muted"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search projects or locations"
                className="h-11 w-full rounded-full border border-neutral-border bg-neutral-white pl-11 pr-4 text-sm text-brand-charcoal outline-none transition placeholder:text-neutral-muted/70 focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/10"
              />
            </label>
          </div>

          {/* Gallery content */}
          <div className="mt-8">
            {loading ? (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {[0, 1, 2].map((item) => (
                  <div key={item} className="overflow-hidden rounded-2xl border border-neutral-border bg-neutral-white">
                    <div className="aspect-[1.25] animate-pulse bg-[#E7ECE9]" />
                    <div className="space-y-3 p-5">
                      <div className="h-3 w-24 animate-pulse rounded bg-[#E7ECE9]" />
                      <div className="h-5 w-3/4 animate-pulse rounded bg-[#E7ECE9]" />
                      <div className="h-3 w-1/2 animate-pulse rounded bg-[#E7ECE9]" />
                    </div>
                  </div>
                ))}
              </div>
            ) : loadError ? (
              <div className="rounded-2xl border border-neutral-border bg-neutral-white px-6 py-16 text-center">
                <Building2 size={34} className="mx-auto text-brand-gold" />
                <h3 className="mt-4 font-heading text-xl font-semibold text-brand-charcoal">
                  Projects are temporarily unavailable
                </h3>
                <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-neutral-muted">
                  Please try again in a moment, or contact our team to discuss
                  your requirements.
                </p>
                <Link
                  to="/contact"
                  className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-charcoal px-5 py-3 text-sm font-semibold text-neutral-white transition hover:bg-brand-gold hover:text-brand-charcoal"
                >
                  Contact our team <ArrowUpRight size={16} />
                </Link>
              </div>
            ) : filteredProjects.length > 0 ? (
              <motion.div layout className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                <AnimatePresence mode="popLayout">
                  {filteredProjects.map((project, index) => (
                    <motion.article
                      layout
                      key={project.id || `${project.title}-${index}`}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 12 }}
                      transition={{ duration: 0.3, delay: Math.min(index * 0.035, 0.18) }}
                      className="group overflow-hidden rounded-[20px] border border-neutral-border bg-neutral-white shadow-[0_8px_30px_rgba(27,23,25,0.035)] transition-all duration-300 hover:-translate-y-1 hover:border-brand-gold/50 hover:shadow-[0_18px_45px_rgba(27,23,25,0.10)]"
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedProject(project)}
                        className="block w-full text-left"
                        aria-label={`View details for ${project.title}`}
                      >
                        <div className="relative aspect-[1.24] overflow-hidden bg-[#E7ECE9]">
                          <img
                            src={getOptimizedImageUrl(project.image, 900)}
                            alt={project.alt || project.title}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.055]"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-brand-charcoal/55 via-transparent to-transparent opacity-80" />
                          <span className="absolute left-4 top-4 rounded-full border border-neutral-white/40 bg-brand-charcoal/35 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.15em] text-neutral-white backdrop-blur-md">
                            {project.category || "Selected work"}
                          </span>
                          <span className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full border border-neutral-white/40 bg-brand-charcoal/30 text-neutral-white backdrop-blur-md transition-all duration-300 group-hover:border-brand-gold group-hover:bg-brand-gold group-hover:text-brand-charcoal">
                            <ArrowUpRight size={18} />
                          </span>
                        </div>

                        <div className="p-5 sm:p-6">
                          <div className="flex items-center justify-between gap-3">
                            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-gold">
                              Project {formatCount(index + 1)}
                            </span>
                            {project.location && (
                              <span className="inline-flex min-w-0 items-center gap-1.5 truncate text-[11px] text-neutral-muted">
                                <MapPin size={12} className="shrink-0" />
                                <span className="truncate">{project.location}</span>
                              </span>
                            )}
                          </div>

                          <h3 className="mt-3 font-heading text-xl font-semibold leading-snug text-brand-charcoal transition-colors group-hover:text-[#9B681F]">
                            {project.title}
                          </h3>

                          {project.description && (
                            <p className="mt-2 line-clamp-2 text-sm leading-6 text-neutral-muted">
                              {project.description}
                            </p>
                          )}

                          <div className="mt-5 flex items-center justify-between border-t border-neutral-border pt-4">
                            <span className="text-xs font-semibold text-brand-charcoal">
                              View project details
                            </span>
                            <ArrowUpRight size={16} className="text-brand-gold transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                          </div>
                        </div>
                      </button>
                    </motion.article>
                  ))}
                </AnimatePresence>
              </motion.div>
            ) : projects.length === 0 ? (
              <div className="relative overflow-hidden rounded-[24px] border border-neutral-border bg-neutral-white px-6 py-16 text-center sm:px-10 sm:py-20">
                <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-brand-gold/10 blur-3xl" />
                <div className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-gold/15 text-brand-gold">
                  <Layers3 size={26} />
                </div>
                <p className="relative mt-5 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-gold">
                  The project collection
                </p>
                <h3 className="relative mt-3 font-heading text-2xl font-semibold text-brand-charcoal sm:text-3xl">
                  The next story starts here.
                </h3>
                <p className="relative mx-auto mt-3 max-w-lg text-sm leading-7 text-neutral-muted">
                  Our project collection is being updated. In the meantime,
                  tell us what you are planning and let's explore what is possible.
                </p>
                <Link
                  to="/contact"
                  className="relative mt-7 inline-flex items-center gap-2 rounded-full bg-brand-charcoal px-6 py-3.5 text-sm font-semibold text-neutral-white transition hover:bg-brand-gold hover:text-brand-charcoal"
                >
                  Discuss your project <ArrowUpRight size={16} />
                </Link>
              </div>
            ) : (
              <div className="rounded-2xl border border-neutral-border bg-neutral-white px-6 py-14 text-center">
                <Search size={26} className="mx-auto text-brand-gold" />
                <h3 className="mt-4 font-heading text-xl font-semibold text-brand-charcoal">
                  No matching projects found
                </h3>
                <p className="mt-2 text-sm text-neutral-muted">
                  Try another keyword or choose a different category.
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-5 inline-flex items-center gap-2 rounded-full border border-brand-charcoal/20 px-5 py-2.5 text-xs font-semibold text-brand-charcoal transition hover:border-brand-gold hover:bg-brand-gold/10"
                >
                  Clear filters <X size={14} />
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* --------------------------------------------------
          CONTACT STRIP
      -------------------------------------------------- */}
      <section className="border-t border-neutral-white/10 bg-brand-charcoal py-12 text-neutral-white sm:py-16">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-6 px-5 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-10">
          <div className="max-w-2xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-brand-gold">
              Have a project in mind?
            </p>
            <h2 className="mt-3 font-heading text-2xl font-semibold leading-tight text-neutral-white sm:text-3xl">
              Let's create something that works beautifully.
            </h2>
            <p className="mt-2 text-sm leading-6 text-neutral-white/60">
              Share your requirement with the OCTA8 SPACES team.
            </p>
          </div>
          <Link
            to="/contact"
            className="inline-flex w-fit items-center gap-3 rounded-full bg-brand-gold px-6 py-3.5 text-sm font-semibold text-brand-charcoal transition hover:-translate-y-0.5 hover:bg-[#D9A34D]"
          >
            Start a conversation <ArrowUpRight size={17} />
          </Link>
        </div>
      </section>

      {/* --------------------------------------------------
          PROJECT DETAIL MODAL
      -------------------------------------------------- */}
      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-brand-charcoal/80 p-3 backdrop-blur-sm sm:p-6"
            role="presentation"
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.985 }}
              transition={{ duration: 0.25 }}
              onClick={(event) => event.stopPropagation()}
              className="relative my-auto w-full max-w-4xl overflow-hidden rounded-[22px] bg-[#F1F5F3] shadow-2xl"
              role="dialog"
              aria-modal="true"
              aria-label={`${selectedProject.title} project details`}
            >
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
                className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-neutral-white/30 bg-brand-charcoal/65 text-neutral-white backdrop-blur-md transition hover:bg-brand-gold hover:text-brand-charcoal"
              >
                <X size={19} />
              </button>

              <div className="grid md:grid-cols-[1.1fr_0.9fr]">
                <div className="min-h-[250px] bg-[#E7ECE9] md:min-h-[490px]">
                  <img
                    src={getOptimizedImageUrl(selectedProject.image, 1400)}
                    alt={selectedProject.alt || selectedProject.title}
                    className="h-full min-h-[250px] w-full object-cover md:min-h-[490px]"
                  />
                </div>
                <div className="flex flex-col justify-center p-6 sm:p-9">
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-gold">
                    {selectedProject.category || "Selected work"}
                  </span>
                  <h2 className="mt-3 font-heading text-2xl font-semibold leading-tight text-brand-charcoal sm:text-3xl">
                    {selectedProject.title}
                  </h2>
                  {selectedProject.location && (
                    <p className="mt-4 inline-flex items-center gap-2 text-sm text-neutral-muted">
                      <MapPin size={15} className="text-brand-gold" />
                      {selectedProject.location}
                    </p>
                  )}
                  {selectedProject.description && (
                    <p className="mt-5 border-t border-neutral-border pt-5 text-sm leading-7 text-neutral-muted">
                      {selectedProject.description}
                    </p>
                  )}
                  <div className="mt-8 flex flex-wrap gap-3">
                    {selectedProject.link && selectedProject.link !== "/projects" ? (
                      selectedProject.link.startsWith("http") ? (
                        <a
                          href={selectedProject.link}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 rounded-full bg-brand-charcoal px-5 py-3 text-xs font-semibold text-neutral-white transition hover:bg-brand-gold hover:text-brand-charcoal"
                        >
                          More about this project <ArrowUpRight size={15} />
                        </a>
                      ) : (
                        <Link
                          to={selectedProject.link}
                          onClick={() => setSelectedProject(null)}
                          className="inline-flex items-center gap-2 rounded-full bg-brand-charcoal px-5 py-3 text-xs font-semibold text-neutral-white transition hover:bg-brand-gold hover:text-brand-charcoal"
                        >
                          More about this project <ArrowUpRight size={15} />
                        </Link>
                      )
                    ) : (
                      <Link
                        to="/contact"
                        onClick={() => setSelectedProject(null)}
                        className="inline-flex items-center gap-2 rounded-full bg-brand-charcoal px-5 py-3 text-xs font-semibold text-neutral-white transition hover:bg-brand-gold hover:text-brand-charcoal"
                      >
                        Discuss a similar project <ArrowUpRight size={15} />
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => setSelectedProject(null)}
                      className="rounded-full border border-neutral-border px-5 py-3 text-xs font-semibold text-brand-charcoal transition hover:border-brand-gold"
                    >
                      Close
                    </button>
                  </div>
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
