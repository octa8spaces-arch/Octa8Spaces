
import React from "react";
import { Link } from "react-router-dom";

import {
  House,
  Info,
  Settings,
  ChevronRight,
  BriefcaseBusiness,
} from "lucide-react";

// --------------------------------------------------
// MANAGEMENT CARD COMPONENT
// --------------------------------------------------

const ManagementCard = ({
  to,
  icon: Icon,
  title,
  description,
  action,
}) => {
  return (
    <Link
      to={to}
      className="group flex h-full flex-col rounded-xl
        border border-neutral-border bg-neutral-white p-6
        transition-all duration-300
        hover:-translate-y-1
        hover:border-brand-gold
        hover:shadow-lg"
    >
      {/* ICON */}
      <div
        className="flex h-12 w-12 items-center
          justify-center rounded-xl
          bg-brand-gold/15 text-brand-gold
          transition-colors duration-300
          group-hover:bg-brand-gold
          group-hover:text-brand-charcoal"
      >
        <Icon size={23} />
      </div>

      {/* TITLE */}
      <h2
        className="mt-5 font-heading text-xl
          font-semibold text-brand-charcoal"
      >
        {title}
      </h2>

      {/* DESCRIPTION */}
      <p
        className="mt-2 flex-grow text-sm
          leading-6 text-neutral-muted"
      >
        {description}
      </p>

      {/* ACTION */}
      <div
        className="mt-6 flex items-center
          justify-between border-t
          border-neutral-border pt-4"
      >
        <span className="text-sm font-semibold text-brand-gold">
          {action}
        </span>

        <ChevronRight
          size={18}
          className="text-brand-gold transition-transform
            duration-300 group-hover:translate-x-1"
        />
      </div>
    </Link>
  );
};

// --------------------------------------------------
// ADMIN DASHBOARD OVERVIEW
// --------------------------------------------------

export const AdminOverview = () => {
  return (
    <div className="space-y-8">

      {/* PAGE HEADER */}
      <div>
        <p
          className="text-xs font-semibold uppercase
            tracking-[0.18em] text-brand-gold"
        >
          Website Administration
        </p>

        <h1
          className="mt-2 font-heading text-3xl
            font-bold text-brand-charcoal"
        >
          Dashboard Overview
        </h1>

        <p className="mt-2 text-sm text-neutral-muted">
          Welcome to the OCTA8 SPACES website management dashboard.
        </p>
      </div>

      {/* MANAGEMENT CARDS */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">

        {/* HOMEPAGE MANAGEMENT */}
        <ManagementCard
          to="/admin/homepage/hero"
          icon={House}
          title="Homepage Management"
          description="Manage the sections, images, achievements and content displayed on your website homepage."
          action="Manage Homepage"
        />

        {/* ABOUT MANAGEMENT */}
        <ManagementCard
          to="/admin/about/hero"
          icon={Info}
          title="About Page Management"
          description="Manage your company information, business footprint, vision, mission and About page content."
          action="Manage About Page"
        />

        {/* SOLAR MANAGEMENT */}
        <ManagementCard
          to="/admin/solar/hero"
          icon={Settings}
          title="Solar Solutions Management"
          description="Manage residential, commercial and industrial solar pages, their content and related sections."
          action="Manage Solar Solutions"
        />

        {/* PROJECTS MANAGEMENT */}
        <ManagementCard
          to="/admin/homepage/featured-projects"
          icon={BriefcaseBusiness}
          title="Projects Management"
          description="Manage project images, descriptions, categories and featured projects displayed across your website."
          action="Manage Projects"
        />

      </div>

      {/* INFORMATION PANEL */}
      <div
        className="rounded-xl border border-neutral-border
          bg-neutral-white p-6"
      >
        <div className="flex items-center gap-3">

          <div
            className="flex h-10 w-10 items-center
              justify-center rounded-lg
              bg-brand-offwhite text-brand-gold"
          >
            <Settings size={20} />
          </div>

          <h2
            className="font-heading text-lg
              font-semibold text-brand-charcoal"
          >
            Content Management
          </h2>

        </div>

        <p
          className="mt-4 max-w-3xl text-sm
            leading-7 text-neutral-muted"
        >
          Website images are uploaded to Cloudinary.
          Their image URLs and associated content are
          stored in Firebase Firestore. The public website
          retrieves the active content from Firebase.
        </p>
      </div>

    </div>
  );
};

export default AdminOverview;
