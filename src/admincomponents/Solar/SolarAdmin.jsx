import React from "react";
import { NavLink, Outlet } from "react-router-dom";
import { Image, Waypoints, MessageCircleQuestionMark } from "lucide-react";

const tabClass = ({ isActive }) =>
  `inline-flex items-center gap-2.5 rounded-lg px-4 py-3 text-sm font-semibold transition-all duration-200 ${
    isActive
      ? "bg-brand-charcoal text-neutral-white shadow-sm"
      : "border border-neutral-border bg-neutral-white text-neutral-muted hover:border-brand-gold hover:text-brand-charcoal"
  }`;

const SolarAdmin = () => {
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

          <span className="font-semibold text-brand-gold">Solar Page</span>
        </div>

        <h1 className="mt-3 font-heading text-3xl font-bold text-brand-charcoal">
          Solar Page Management
        </h1>

        <p className="mt-2 text-sm text-neutral-muted">
          Manage the sections displayed on the Solar Solutions page.
        </p>
      </div>

      {/* SOLAR SECTION NAVIGATION */}
      <nav
        aria-label="Solar page sections"
        className="flex flex-wrap items-center gap-3 border-b border-neutral-border pb-4"
      >
        <NavLink to="/admin/solar/hero" className={tabClass}>
          <Image size={17} />
          Hero Section
        </NavLink>
        <NavLink to="/admin/solar/pathways" className={tabClass}>
            <Waypoints size={17} /> 
            Pathways Section
        </NavLink>
        <NavLink to="/admin/solar/residential-hero" className={tabClass}>
          <Image size={17} />
          Residential Hero
        </NavLink>
        <NavLink to="/admin/solar/residential-faqs" className={tabClass}>
          <MessageCircleQuestionMark size={17} />
          Residential FAQs
        </NavLink>
        <NavLink to="/admin/solar/commercial-hero" className={tabClass}>
          <Image size={17} />
          Commercial Hero
        </NavLink>
        <NavLink to="/admin/solar/commercial-faq" className={tabClass}>
          <MessageCircleQuestionMark size={17} />
          Commercial FAQs
        </NavLink>
        <NavLink to="/admin/solar/industrial-hero" className={tabClass}>
          <Image size={17} />
          Industrial Hero
        </NavLink>
        <NavLink to="/admin/solar/industrial-faq" className={tabClass}>
          <MessageCircleQuestionMark size={17} />
          Industrial FAQs
        </NavLink>
        <NavLink to="/admin/solar/pm-surya-ghar" className={tabClass}>
          <Image size={17} />
          PM Surya Ghar
        </NavLink>
        <NavLink to="/admin/solar/pm-surya-ghar-faq" className={tabClass}>
          <MessageCircleQuestionMark size={17} />
          PM Surya Ghar FAQs
        </NavLink>
        
      </nav>
      

      {/* SELECTED SECTION MANAGER */}
      <div>
        <Outlet />
      </div>
    </div>
  );
};

export default SolarAdmin;