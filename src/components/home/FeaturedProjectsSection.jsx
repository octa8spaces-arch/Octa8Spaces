import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowUpRight, MapPin } from "lucide-react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../../firebase/firebase";

const FeaturedProjectsSection = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const snapshot = await getDoc(
          doc(db, "featuredProjectsSection", "content")
        );

        if (snapshot.exists()) {
          const data = snapshot.data();

          const activeProjects = Array.isArray(data.projects)
            ? data.projects
                .filter(
                  (project) =>
                    project.isActive !== false &&
                    project.title &&
                    project.image
                )
                .sort(
                  (a, b) =>
                    (a.sortOrder || 0) - (b.sortOrder || 0)
                )
                .slice(0, 3)
            : [];

          setProjects(activeProjects);
        }
      } catch (error) {
        console.error("Featured projects loading error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  // Loading placeholder
  if (loading) {
    return (
      <section className="bg-brand-charcoal py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="h-9 w-64 animate-pulse rounded bg-neutral-white/10" />

          <div className="mt-12 grid gap-5 lg:grid-cols-[1.35fr_0.85fr]">
            <div className="h-[480px] animate-pulse rounded-2xl bg-neutral-white/10" />
            <div className="space-y-5">
              <div className="h-[230px] animate-pulse rounded-2xl bg-neutral-white/10" />
              <div className="h-[230px] animate-pulse rounded-2xl bg-neutral-white/10" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Hide the section when there are no active projects.
  if (projects.length === 0) return null;

  const featuredProject = projects[0];
  const secondaryProjects = projects.slice(1);

  const projectLink = (project) => project.link || "/projects";

  return (
    <section
      id="featured-projects"
      className="relative overflow-hidden bg-brand-charcoal py-20 sm:py-24 lg:py-28"
    >
      {/* Background decoration */}
      <div className="pointer-events-none absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-brand-gold/10 blur-[130px]" />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">

        {/* Section heading */}
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="mb-11 flex flex-col justify-between gap-6 lg:mb-14 lg:flex-row lg:items-end"
        >
          <div className="max-w-2xl">
            <div className="mb-5 flex items-center gap-3">
              <span className="h-[2px] w-9 bg-brand-gold" />
              <span className="text-xs font-semibold uppercase tracking-[0.24em] text-brand-gold">
                Selected Work
              </span>
            </div>

            <h2 className="font-heading text-3xl font-bold leading-tight tracking-tight text-neutral-white sm:text-4xl lg:text-[50px]">
              A closer look at
              <span className="text-brand-gold"> what we create.</span>
            </h2>
          </div>

          <div className="max-w-md">
            <p className="text-sm leading-7 text-neutral-white/60 sm:text-base">
              Explore selected work across our solar energy and interior
              solutions.
            </p>

            <Link
              to="/projects"
              className="mt-5 inline-flex items-center gap-2 border-b border-brand-gold pb-2 text-sm font-semibold text-neutral-white transition-colors hover:text-brand-gold"
            >
              View all projects
              <ArrowUpRight size={17} />
            </Link>
          </div>
        </motion.div>

        {/* Asymmetrical project gallery */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.35fr_0.85fr]">

          {/* Main featured project */}
          <motion.div
            initial={{ opacity: 0, x: -25 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.65 }}
          >
            <Link
              to={projectLink(featuredProject)}
              className="group relative block min-h-[450px] overflow-hidden rounded-[24px] bg-brand-charcoal sm:min-h-[570px]"
              aria-label={`View ${featuredProject.title}`}
            >
              <img
                src={featuredProject.image}
                alt={featuredProject.alt || featuredProject.title}
                loading="lazy"
                decoding="async"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-brand-charcoal via-brand-charcoal/35 to-transparent" />

              <div className="absolute left-6 top-6 flex items-center gap-3">
                <span className="rounded-full border border-neutral-white/30 bg-brand-charcoal/20 px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.17em] text-neutral-white backdrop-blur-md">
                  Featured Project
                </span>
              </div>

              <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-9">
                <span className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-gold">
                  {featuredProject.category || "Our Project"}
                </span>

                <h3 className="mt-3 max-w-2xl font-heading text-3xl font-semibold leading-tight text-neutral-white sm:text-4xl">
                  {featuredProject.title}
                </h3>

                {featuredProject.description && (
                  <p className="mt-4 max-w-xl text-sm leading-6 text-neutral-white/70">
                    {featuredProject.description}
                  </p>
                )}

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-neutral-white/25 pt-5">
                  {featuredProject.location && (
                    <span className="inline-flex items-center gap-2 text-sm text-neutral-white/75">
                      <MapPin size={16} className="text-brand-gold" />
                      {featuredProject.location}
                    </span>
                  )}

                  <span className="ml-auto inline-flex items-center gap-3 text-sm font-semibold text-neutral-white transition-colors group-hover:text-brand-gold">
                    Explore project
                    <ArrowUpRight size={19} />
                  </span>
                </div>
              </div>
            </Link>
          </motion.div>

          {/* Secondary projects */}
          {secondaryProjects.length > 0 && (
            <div className="flex flex-col gap-5">
              {secondaryProjects.map((project, index) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, x: 25 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{
                    duration: 0.6,
                    delay: index * 0.12,
                  }}
                  className="flex-1"
                >
                  <Link
                    to={projectLink(project)}
                    aria-label={`View ${project.title}`}
                    className="group grid h-full min-h-[220px] grid-cols-[40%_1fr] overflow-hidden rounded-[20px] border border-neutral-white/10 bg-neutral-white/[0.06] transition-colors duration-300 hover:border-brand-gold/60 hover:bg-neutral-white/[0.10]"
                  >
                    <div className="relative min-h-[220px] overflow-hidden">
                      <img
                        src={project.image}
                        alt={project.alt || project.title}
                        loading="lazy"
                        decoding="async"
                        className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                    </div>

                    <div className="flex flex-col justify-center p-4 sm:p-6">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-brand-gold sm:text-xs">
                        {project.category || "Our Project"}
                      </span>

                      <h3 className="mt-3 font-heading text-lg font-semibold leading-snug text-neutral-white sm:text-xl">
                        {project.title}
                      </h3>

                      {project.description && (
                        <p className="mt-2 line-clamp-2 text-xs leading-5 text-neutral-white/55 sm:text-sm">
                          {project.description}
                        </p>
                      )}

                      {project.location && (
                        <span className="mt-4 inline-flex items-center gap-1.5 text-xs text-neutral-white/55">
                          <MapPin size={13} />
                          {project.location}
                        </span>
                      )}

                      <span className="mt-5 inline-flex items-center gap-2 text-xs font-semibold text-neutral-white transition-colors group-hover:text-brand-gold">
                        View project
                        <ArrowUpRight size={15} />
                      </span>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        {/* Bottom link */}
        <div className="mt-10 flex justify-center lg:mt-12">
          <Link
            to="/projects"
            className="inline-flex items-center gap-3 rounded-full border border-neutral-white/25 px-7 py-3.5 text-sm font-semibold text-neutral-white transition-all duration-300 hover:border-brand-gold hover:bg-brand-gold hover:text-brand-charcoal"
          >
            Discover More Projects
            <ArrowUpRight size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default FeaturedProjectsSection;