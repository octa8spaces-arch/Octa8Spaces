import React from "react";
import { NavLink, Outlet } from "react-router-dom";
import { Image } from "lucide-react";

const tabClass = ({ isActive }) =>
  `inline-flex items-center gap-2.5 rounded-lg px-4 py-3 text-sm font-semibold transition-all duration-200 ${
    isActive
      ? "bg-brand-charcoal text-neutral-white shadow-sm"
      : "border border-neutral-border bg-neutral-white text-neutral-muted hover:border-brand-gold hover:text-brand-charcoal"
  }`;

const InteriorsAdmin = () => {
  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 text-xs text-neutral-muted">
          <NavLink to="/admin" end className="transition-colors hover:text-brand-charcoal">
            Admin Dashboard
          </NavLink>
          <span>/</span>
          <span className="font-semibold text-brand-gold">Interiors Page</span>
        </div>

        <h1 className="mt-3 font-heading text-3xl font-bold text-brand-charcoal">
          Interiors Page Management
        </h1>
        <p className="mt-2 text-sm text-neutral-muted">
          Manage the sections displayed on the Interiors page. We are starting with the hero section.
        </p>
      </div>

      <nav
        aria-label="Interiors page sections"
        className="flex flex-wrap items-center gap-3 border-b border-neutral-border pb-4"
      >
        <NavLink to="/admin/interiors/hero" className={tabClass}>
          <Image size={17} />
          Hero Section
        </NavLink>
      </nav>

      <div>
        <Outlet />
      </div>
    </div>
  );
};

export default InteriorsAdmin;
