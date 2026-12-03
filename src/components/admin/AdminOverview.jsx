import React from "react";
import { Link } from "react-router-dom";
import {
  House,
  Info,
  Settings,
  ChevronRight,
} from "lucide-react";

export const AdminOverview = () => {
  return (
    <div className="space-y-8">

      {/* PAGE TITLE */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-gold">
          Website Administration
        </p>

        <h1 className="mt-2 font-heading text-3xl font-bold text-brand-charcoal">
          Dashboard Overview
        </h1>

        <p className="mt-2 text-sm text-neutral-muted">
          Welcome to the OCTA8 SPACES website management dashboard.
        </p>
      </div>

      {/* MANAGEMENT CARDS */}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">

        {/* HOMEPAGE CARD */}
        <Link
          to="/admin/homepage/hero"
          className="group rounded-xl border border-neutral-border bg-neutral-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand-gold hover:shadow-lg"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-gold/15 text-brand-gold">
            <House size={23} />
          </div>

          <h2 className="mt-5 font-heading text-xl font-semibold text-brand-charcoal">
            Homepage Management
          </h2>

          <p className="mt-2 text-sm leading-6 text-neutral-muted">
            Manage the sections and content displayed on your website homepage.
          </p>

          <div className="mt-6 flex items-center justify-between border-t border-neutral-border pt-4">
            <span className="text-sm font-semibold text-brand-gold">
              Manage Homepage
            </span>

            <ChevronRight
              size={18}
              className="text-brand-gold transition-transform group-hover:translate-x-1"
            />
          </div>
        </Link>

        {/* ABOUT PAGE CARD */}
        <Link
          to="/admin/about/hero"
          className="group rounded-xl border border-neutral-border bg-neutral-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand-gold hover:shadow-lg"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-gold/15 text-brand-gold">
            <Info size={23} />
          </div>

          <h2 className="mt-5 font-heading text-xl font-semibold text-brand-charcoal">
            About Page Management
          </h2>

          <p className="mt-2 text-sm leading-6 text-neutral-muted">
            Manage the sections and content displayed on the About Us page.
          </p>

          <div className="mt-6 flex items-center justify-between border-t border-neutral-border pt-4">
            <span className="text-sm font-semibold text-brand-gold">
              Manage About Page
            </span>

            <ChevronRight
              size={18}
              className="text-brand-gold transition-transform group-hover:translate-x-1"
            />
          </div>
        </Link>
        {/* SOLAR CARD */}
        <Link
          to="/admin/solar/hero"
          className="group rounded-xl border border-neutral-border bg-neutral-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-brand-gold hover:shadow-lg"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-gold/15 text-brand-gold">
            <Settings size={23} />
          </div>
          <h2 className="mt-5 font-heading text-xl font-semibold text-brand-charcoal">
            Solar Solutions Management
          </h2>
          <p className="mt-2 text-sm leading-6 text-neutral-muted">
            Manage the sections and content displayed on the Solar Solutions page.
          </p>
          <div className="mt-6 flex items-center justify-between border-t border-neutral-border pt-4">
            <span className="text-sm font-semibold text-brand-gold">
              Manage Solar Solutions
            </span>
            <ChevronRight
              size={18}
              className="text-brand-gold transition-transform group-hover:translate-x-1"
            />
          </div>
        </Link>
        
        

      </div>

      {/* INFORMATION PANEL */}
      <div className="rounded-xl border border-neutral-border bg-neutral-white p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-offwhite text-brand-gold">
            <Settings size={20} />
          </div>

          <h2 className="font-heading text-lg font-semibold text-brand-charcoal">
            Content Management
          </h2>
        </div>

        <p className="mt-4 max-w-3xl text-sm leading-7 text-neutral-muted">
          Website images are uploaded to Cloudinary. Their image URLs
          and associated content are stored in Firebase Firestore.
          The public website retrieves the active content from Firebase.
        </p>
      </div>

    </div>
  );
};

export default AdminOverview;