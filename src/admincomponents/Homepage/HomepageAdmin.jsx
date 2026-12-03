import React from "react";
import { NavLink, Outlet } from "react-router-dom";
import {
  Image,
  Award,
  Info,
  BriefcaseBusiness,
} from "lucide-react";

const tabClass = ({ isActive }) =>
  `inline-flex items-center gap-2.5 rounded-lg px-4 py-3 text-sm font-semibold transition-all duration-200 ${
    isActive
      ? "bg-brand-charcoal text-neutral-white shadow-sm"
      : "border border-neutral-border bg-neutral-white text-neutral-muted hover:border-brand-gold hover:text-brand-charcoal"
  }`;

const HomepageAdmin = () => {
  return (
    <div className="space-y-6">

      {/* PAGE HEADING */}
      <div>
        <div className="flex items-center gap-2 text-xs text-neutral-muted">
          <NavLink
            to="/admin"
            end
            className="transition-colors hover:text-brand-charcoal"
          >
            Admin Dashboard
          </NavLink>

          <span>/</span>

          <span className="font-semibold text-brand-gold">
            HomePage
          </span>
        </div>

        <h1 className="mt-3 font-heading text-3xl font-bold text-brand-charcoal">
          Homepage Management
        </h1>

        <p className="mt-2 text-sm text-neutral-muted">
          Manage the content and sections displayed on your homepage.
        </p>
      </div>

      {/* HOMEPAGE SECTION NAVIGATION */}
      <nav
        aria-label="Homepage sections"
        className="flex flex-wrap items-center gap-3 border-b border-neutral-border pb-4"
      >
        <NavLink to="/admin/homepage/hero" className={tabClass}>
          <Image size={17} />
          Hero Section
        </NavLink>

        <NavLink to="/admin/homepage/achievements" className={tabClass}>
          <Award size={17} />
          Achievements
        </NavLink>

        <NavLink to="/admin/homepage/about" className={tabClass}>
          <Info size={17} />
          About Section
        </NavLink>

        <NavLink to="/admin/homepage/featured-projects" className={tabClass}>
          <BriefcaseBusiness size={17} />
          Featured Projects
        </NavLink>
      </nav>

      {/* SELECTED SECTION MANAGER */}
      <div>
        <Outlet />
      </div>

    </div>
  );
};

export default HomepageAdmin;