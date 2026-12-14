
import React, { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";

import {
  LayoutDashboard,
  House,
  Image,
  LogOut,
  ShieldCheck,
  Award,
  ChevronDown,
  Info,
  Target,
  Sun,
  Waypoints,
  Footprints,
  Briefcase,
  MessageCircleQuestionMark,
  Radio,
  Palette,
} from "lucide-react";

// --------------------------------------------------
// NAVIGATION STYLES
// --------------------------------------------------

const navClass = ({ isActive }) =>
  `flex items-center gap-3 rounded-lg px-3 py-3 text-sm
   font-medium transition-all duration-200 ${
     isActive
       ? "bg-brand-gold/15 text-brand-gold"
       : "text-neutral-white/65 hover:bg-neutral-white/5 hover:text-neutral-white"
   }`;

const subNavClass = ({ isActive }) =>
  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-200 ${
    isActive
      ? "bg-brand-gold/15 font-semibold text-brand-gold"
      : "text-neutral-white/55 hover:bg-neutral-white/5 hover:text-neutral-white"
  }`;

// --------------------------------------------------
// ADMIN SIDEBAR
// --------------------------------------------------

const AdminSidebar = ({ adminUser, isMainAdmin, onLogout }) => {
  const { pathname } = useLocation();

  const isHomepageRoute = pathname.startsWith("/admin/homepage");
  const isProjectsRoute = pathname.startsWith("/admin/projects");
  const isAboutRoute = pathname.startsWith("/admin/about");
  const isSolarRoute = pathname.startsWith("/admin/solar");

  const [homeOpen, setHomeOpen] = useState(isHomepageRoute);
  const [projectsOpen, setProjectsOpen] = useState(isProjectsRoute);
  const [aboutOpen, setAboutOpen] = useState(isAboutRoute);
  const [solarOpen, setSolarOpen] = useState(isSolarRoute);

  useEffect(() => {
    if (isHomepageRoute) setHomeOpen(true);
  }, [isHomepageRoute]);

  useEffect(() => {
    if (isProjectsRoute) setProjectsOpen(true);
  }, [isProjectsRoute]);

  useEffect(() => {
    if (isAboutRoute) setAboutOpen(true);
  }, [isAboutRoute]);

  useEffect(() => {
    if (isSolarRoute) setSolarOpen(true);
  }, [isSolarRoute]);

  return (
    <aside className="flex w-full shrink-0 flex-col bg-brand-charcoal text-neutral-white lg:sticky lg:top-0 lg:h-screen lg:w-[265px]">

      {/* BRAND */}
      <div className="border-b border-neutral-white/10 px-6 py-7">
        <p className="font-heading text-xl font-bold tracking-wide">
          OCTA8 <span className="text-brand-gold">SPACES</span>
        </p>

        <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.2em] text-neutral-white/40">
          Administration Panel
        </p>
      </div>

      {/* NAVIGATION */}
      <nav className="flex-1 space-y-3 overflow-y-auto px-4 py-6">

        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-neutral-white/35">
          Main Menu
        </p>

        {/* DASHBOARD */}
        <NavLink to="/admin" end className={navClass}>
          <LayoutDashboard size={18} />
          Dashboard Overview
        </NavLink>

        {/* ==========================================
            HOME SECTION
        ========================================== */}
        <div className="space-y-1">
          <div className="flex items-center justify-between rounded-lg pr-1 transition-colors hover:bg-neutral-white/5">

            <NavLink
              to="/admin/homepage"
              end
              className={() =>
                `flex flex-1 items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-all duration-200 ${
                  isHomepageRoute
                    ? "text-brand-gold"
                    : "text-neutral-white/65 hover:text-neutral-white"
                }`
              }
            >
              <House size={18} />
              Home
            </NavLink>

            <button
              type="button"
              onClick={() => setHomeOpen((prev) => !prev)}
              aria-expanded={homeOpen}
              aria-label="Toggle Home sections"
              className="rounded-md p-2 text-neutral-white/65 transition hover:bg-neutral-white/10 hover:text-neutral-white"
            >
              <ChevronDown
                size={16}
                className={`transition-transform duration-200 ${
                  homeOpen ? "rotate-180 text-brand-gold" : ""
                }`}
              />
            </button>
          </div>

          {homeOpen && (
            <div className="ml-5 space-y-1 border-l border-neutral-white/15 py-1 pl-3">

              <NavLink to="/admin/homepage/hero" className={subNavClass}>
                <Image size={16} />
                Hero
              </NavLink>

              <NavLink
                to="/admin/homepage/achievements"
                className={subNavClass}
              >
                <Award size={16} />
                Achievements
              </NavLink>

              <NavLink
                to="/admin/homepage/about"
                className={subNavClass}
              >
                <Info size={17} />
                About
              </NavLink>

            </div>
          )}
        </div>

        {/* ==========================================
            PROJECTS SECTION - NEW
        ========================================== */}
        <div className="space-y-1">

          <div className="flex items-center justify-between rounded-lg pr-1 transition-colors hover:bg-neutral-white/5">

            <NavLink
              to="/admin/homepage/featured-projects"
              end
              className={() =>
                `flex flex-1 items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-all duration-200 ${
                  isProjectsRoute
                    ? "text-brand-gold"
                    : "text-neutral-white/65 hover:text-neutral-white"
                }`
              }
            >
              <Briefcase size={18} />
              Projects
            </NavLink>

            <button
              type="button"
              onClick={() => setProjectsOpen((prev) => !prev)}
              aria-expanded={projectsOpen}
              aria-label="Toggle Projects sections"
              className="rounded-md p-2 text-neutral-white/65 transition hover:bg-neutral-white/10 hover:text-neutral-white"
            >
              <ChevronDown
                size={16}
                className={`transition-transform duration-200 ${
                  projectsOpen ? "rotate-180 text-brand-gold" : ""
                }`}
              />
            </button>

          </div>

          {projectsOpen && (
            <div className="ml-5 space-y-1 border-l border-neutral-white/15 py-1 pl-3">

              <NavLink
                to="/admin/homepage/featured-projects"
                className={subNavClass}
              >
                <Image size={16} />
                Project Gallery
              </NavLink>

            </div>
          )}

        </div>

        {/* ==========================================
            ABOUT SECTION
        ========================================== */}
        <div className="space-y-1">

          <div className="flex items-center justify-between rounded-lg pr-1 transition-colors hover:bg-neutral-white/5">

            <NavLink
              to="/admin/about"
              end
              className={() =>
                `flex flex-1 items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-all duration-200 ${
                  isAboutRoute
                    ? "text-brand-gold"
                    : "text-neutral-white/65 hover:text-neutral-white"
                }`
              }
            >
              <Info size={18} />
              About Page
            </NavLink>

            <button
              type="button"
              onClick={() => setAboutOpen((prev) => !prev)}
              aria-expanded={aboutOpen}
              aria-label="Toggle About page sections"
              className="rounded-md p-2 text-neutral-white/65 transition hover:bg-neutral-white/10 hover:text-neutral-white"
            >
              <ChevronDown
                size={16}
                className={`transition-transform duration-200 ${
                  aboutOpen ? "rotate-180 text-brand-gold" : ""
                }`}
              />
            </button>

          </div>

          {aboutOpen && (
            <div className="ml-5 space-y-1 border-l border-neutral-white/15 py-1 pl-3">

              <NavLink to="/admin/about/hero" className={subNavClass}>
                <Image size={16} />
                Hero
              </NavLink>

              <NavLink
                to="/admin/about/business-footprint"
                className={subNavClass}
              >
                <Footprints size={16} />
                Business Footprint
              </NavLink>

              <NavLink
                to="/admin/about/mission-vision"
                className={subNavClass}
              >
                <Target size={16} />
                Mission &amp; Vision
              </NavLink>

            </div>
          )}

        </div>

        {/* ==========================================
            SOLAR SECTION
        ========================================== */}
        <div className="space-y-1">

          <div className="flex items-center justify-between rounded-lg pr-1 transition-colors hover:bg-neutral-white/5">

            <NavLink
              to="/admin/solar"
              end
              className={() =>
                `flex flex-1 items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-all duration-200 ${
                  isSolarRoute
                    ? "text-brand-gold"
                    : "text-neutral-white/65 hover:text-neutral-white"
                }`
              }
            >
              <Sun size={18} />
              Solar Page
            </NavLink>

            <button
              type="button"
              onClick={() => setSolarOpen((prev) => !prev)}
              aria-expanded={solarOpen}
              aria-label="Toggle Solar page sections"
              className="rounded-md p-2 text-neutral-white/65 transition hover:bg-neutral-white/10 hover:text-neutral-white"
            >
              <ChevronDown
                size={16}
                className={`transition-transform duration-200 ${
                  solarOpen ? "rotate-180 text-brand-gold" : ""
                }`}
              />
            </button>

          </div>

          {solarOpen && (
            <div className="ml-5 space-y-1 border-l border-neutral-white/15 py-1 pl-3">

              <NavLink to="/admin/solar/hero" className={subNavClass}>
                <Image size={16} />
                Hero
              </NavLink>

              <NavLink
                to="/admin/solar/pathways"
                className={subNavClass}
              >
                <Waypoints size={16} />
                Pathways
              </NavLink>

              <NavLink
                to="/admin/solar/residential-hero"
                className={subNavClass}
              >
                <Image size={16} />
                Residential Hero
              </NavLink>

              <NavLink
                to="/admin/solar/residential-faqs"
                className={subNavClass}
              >
                <MessageCircleQuestionMark size={16} />
                Residential FAQs
              </NavLink>

              <NavLink
                to="/admin/solar/commercial-hero"
                className={subNavClass}
              >
                <Image size={16} />
                Commercial
              </NavLink>

              <NavLink
                to="/admin/solar/commercial-faq"
                className={subNavClass}
              >
                <MessageCircleQuestionMark size={16} />
                Commercial FAQs
              </NavLink>

              <NavLink
                to="/admin/solar/industrial-hero"
                className={subNavClass}
              >
                <Image size={16} />
                Industrial Hero
              </NavLink>

              <NavLink
                to="/admin/solar/industrial-faq"
                className={subNavClass}
              >
                <MessageCircleQuestionMark size={16} />
                Industrial FAQs
              </NavLink>

              <NavLink
                to="/admin/solar/pm-surya-ghar"
                className={subNavClass}
              >
                <Image size={16} />
                PM Surya Ghar
              </NavLink>

              <NavLink
                to="/admin/solar/pm-surya-ghar-faq"
                className={subNavClass}
              >
                <MessageCircleQuestionMark size={16} />
                PM Surya Ghar FAQs
              </NavLink>

            </div>
          )}
        
        </div>
<NavLink to="/admin/presence" className={navClass}>
  <Radio size={18} />
  Our Presence
</NavLink>
        {/* ==========================================
            SITE SETTINGS
        ========================================== */}
        <div className="border-t border-neutral-white/10 pt-4">

          <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-neutral-white/35">
            Site Settings
          </p>

          <NavLink to="/admin/theme" className={navClass}>
            <Palette size={18} />
            Theme &amp; Colors
          </NavLink>

        </div>

      </nav>

      {/* LOGGED-IN ADMIN ACCOUNT */}
      <div className="border-t border-neutral-white/10 p-4">

        <div className="mb-4 flex items-center gap-3 px-2">

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-gold/15 text-brand-gold">
            <ShieldCheck size={19} />
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-neutral-white">
              {adminUser.email}
            </p>

            <p className="mt-1 text-[10px] text-neutral-white/40">
              {isMainAdmin ? "Main Administrator" : "Administrator"}
            </p>
          </div>

        </div>

        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-neutral-white/65 transition hover:bg-neutral-white/5 hover:text-neutral-white"
        >
          <LogOut size={17} />
          Sign Out
        </button>

      </div>

    </aside>
  );
};

export default AdminSidebar;
