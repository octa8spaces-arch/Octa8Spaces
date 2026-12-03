import React from "react";
import { Link } from "react-router-dom";

import {
  ArrowUpRight,
  ArrowRight,
  MapPin,
  Sun,
  House,
} from "lucide-react";

// --------------------------------------------------
// FOOTER NAVIGATION LINKS
// --------------------------------------------------

const exploreLinks = [
  { name: "Home", path: "/" },
  { name: "About Us", path: "/about" },
  { name: "Projects", path: "/projects" },
  { name: "Our Presence", path: "/presence" },
  { name: "Contact Us", path: "/contact" },
];

const solarLinks = [
  { name: "Solar Overview", path: "/solar" },
  { name: "Residential Solar", path: "/solar/residential" },
  { name: "Commercial Solar", path: "/solar/commercial" },
  { name: "Industrial Solar", path: "/solar/industrial" },
  { name: "PM Surya Ghar", path: "/solar/pm-surya-ghar" },
];

const interiorLinks = [
  { name: "Interior Solutions", path: "/interiors" },
];

// --------------------------------------------------
// FOOTER LINK COMPONENT
// --------------------------------------------------

const FooterLink = ({ to, children }) => {
  return (
    <li>
      <Link
        to={to}
        className="group inline-flex items-center gap-2 text-[13px]
          text-neutral-white/75 transition-colors duration-200
          hover:text-brand-gold"
      >
        <span
          className="h-1 w-1 shrink-0 rounded-full
            bg-brand-gold/60 transition-all duration-200
            group-hover:bg-brand-gold"
        />

        {children}
      </Link>
    </li>
  );
};

// --------------------------------------------------
// MAIN FOOTER
// --------------------------------------------------

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-brand-charcoal text-neutral-white">

      {/* TOP ACCENT LINE */}
      <div
        className="h-[3px] w-full bg-gradient-to-r
          from-brand-charcoal via-brand-gold to-brand-charcoal"
      />

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 xl:px-8">

        {/* ==========================================
            TOP CALL TO ACTION
        ========================================== */}

        <div
          className="flex flex-col gap-6 border-b
            border-neutral-white/10 py-10 md:flex-row
            md:items-center md:justify-between md:py-12"
        >

          <div className="max-w-2xl">
            <p
              className="mb-3 text-[10px] font-bold
                uppercase tracking-[0.2em] text-brand-gold"
            >
              Let's Build Better Spaces
            </p>

            <h2
              className="font-heading text-2xl
                font-semibold leading-tight tracking-tight
                text-neutral-white sm:text-3xl"
            >
              Planning a new project?
            </h2>

            <p
              className="mt-3 max-w-xl text-sm leading-7
                text-neutral-white/70"
            >
              Whether you're looking for solar energy solutions
              or thoughtfully designed interiors, let's talk
              about your requirements.
            </p>
          </div>

          <Link
            to="/contact"
            className="inline-flex h-12 w-fit shrink-0
              items-center justify-center gap-3 rounded-md
              bg-brand-gold px-6 text-sm font-bold
              text-brand-charcoal shadow-sm transition-all
              duration-200 hover:-translate-y-0.5
              hover:bg-brand-gold/90 hover:shadow-md"
          >
            Get a Quote

            <ArrowUpRight size={18} />
          </Link>

        </div>

        {/* ==========================================
            MAIN FOOTER CONTENT
        ========================================== */}

        <div
          className="grid grid-cols-1 gap-11 py-12
            sm:grid-cols-2 lg:grid-cols-[1.45fr_0.9fr_1.2fr_1fr]
            lg:gap-10 lg:py-16"
        >

          {/* COMPANY INFORMATION */}
          <div>

            <Link
              to="/"
              aria-label="OCTA8 SPACES Home"
              className="inline-flex items-center
                rounded-xl bg-brand-offwhite px-3 py-1"
            >
              <img
                src="https://res.cloudinary.com/dddlcooy/image/upload/v1795334374/OCTA8_Spaces_Logo_Banner.png"
                alt="OCTA8 SPACES"
                width="545"
                height="457"
                loading="lazy"
                decoding="async"
                className="h-[76px] w-auto object-contain"
              />
            </Link>

            <p
              className="mt-5 max-w-sm text-[13px]
                leading-7 text-neutral-white/75"
            >
              Powering better living through reliable solar
              energy solutions and thoughtfully designed
              interior spaces.
            </p>

            <div className="mt-6 flex items-center gap-2">
              <div
                className="flex h-9 w-9 items-center
                  justify-center rounded-lg border
                  border-neutral-white/10 bg-neutral-white/5"
              >
                <Sun size={17} className="text-brand-gold" />
              </div>

              <div
                className="flex h-9 w-9 items-center
                  justify-center rounded-lg border
                  border-neutral-white/10 bg-neutral-white/5"
              >
                <House size={17} className="text-brand-gold" />
              </div>

              <span
                className="ml-1 text-[10px] font-semibold
                  uppercase tracking-[0.13em] text-neutral-white/60"
              >
                Solar & Interiors
              </span>
            </div>

          </div>

          {/* QUICK LINKS */}
          <div>

            <h3
              className="mb-6 font-heading text-sm
                font-semibold tracking-wide text-neutral-white"
            >
              Explore
            </h3>

            <ul className="space-y-4">
              {exploreLinks.map((item) => (
                <FooterLink
                  key={item.path}
                  to={item.path}
                >
                  {item.name}
                </FooterLink>
              ))}
            </ul>

          </div>

          {/* OUR SERVICES */}
          <div>

            <h3
              className="mb-6 font-heading text-sm
                font-semibold tracking-wide text-neutral-white"
            >
              Solar Solutions
            </h3>

            <ul className="space-y-4">
              {solarLinks.map((item) => (
                <FooterLink
                  key={item.path}
                  to={item.path}
                >
                  {item.name}
                </FooterLink>
              ))}
            </ul>

            <div
              className="mt-7 border-t
                border-neutral-white/10 pt-5"
            >
              <h4
                className="mb-4 text-sm font-semibold
                  text-neutral-white"
              >
                Interior Solutions
              </h4>

              <ul className="space-y-4">
                {interiorLinks.map((item) => (
                  <FooterLink
                    key={item.path}
                    to={item.path}
                  >
                    {item.name}
                  </FooterLink>
                ))}
              </ul>
            </div>

          </div>

          {/* CONTACT AND PRESENCE */}
          <div>

            <h3
              className="mb-6 font-heading text-sm
                font-semibold tracking-wide text-neutral-white"
            >
              Get In Touch
            </h3>

            <p
              className="text-[13px] leading-7
                text-neutral-white/75"
            >
              Have a project in mind? Our team is ready
              to understand your requirements.
            </p>

            {/* SERVICE LOCATIONS */}
            <div
              className="mt-6 rounded-xl border
                border-neutral-white/10 bg-neutral-white/[0.035] p-4"
            >
              <div className="flex items-center gap-2">
                <MapPin
                  size={17}
                  className="shrink-0 text-brand-gold"
                />

                <h4
                  className="text-xs font-semibold
                    text-neutral-white"
                >
                  Our Presence
                </h4>
              </div>

              <p
                className="mt-3 text-[12px]
                  leading-6 text-neutral-white/70"
              >
                Telangana
                <br />
                Andhra Pradesh
                <br />
                Puducherry, India
              </p>

              <Link
                to="/presence"
                className="mt-4 inline-flex items-center
                  gap-2 text-xs font-semibold
                  text-brand-gold transition-colors
                  hover:text-neutral-white"
              >
                Explore our locations
                <ArrowRight size={14} />
              </Link>
            </div>

            {/* CONTACT BUTTON */}
            <Link
              to="/contact"
              className="mt-5 inline-flex h-11 w-full
                items-center justify-center gap-2
                rounded-md border border-brand-gold/60
                text-[13px] font-semibold text-brand-gold
                transition-all duration-200
                hover:border-brand-gold
                hover:bg-brand-gold/10
                hover:text-neutral-white"
            >
              Contact Our Team
              <ArrowUpRight size={16} />
            </Link>

          </div>

        </div>

        {/* ==========================================
            BOTTOM COPYRIGHT BAR
        ========================================== */}

        <div className="border-t border-neutral-white/10">

          <div
            className="flex flex-col items-center
              justify-between gap-4 py-6 text-center
              sm:flex-row sm:text-left"
          >

            <p
              className="text-[11px] leading-6
                text-neutral-white/60"
            >
              © {currentYear} OCTA8 SPACES.
              All rights reserved.
            </p>

            <p
              className="text-[10px] font-medium
                uppercase tracking-[0.13em]
                text-neutral-white/60"
            >
              Crafting Spaces of Living
            </p>

            <Link
              to="/contact"
              className="inline-flex items-center gap-1
                text-[11px] font-semibold
                text-brand-gold transition-colors
                hover:text-neutral-white"
            >
              Start a conversation
              <ArrowUpRight size={13} />
            </Link>

          </div>

        </div>

      </div>

    </footer>
  );
};

export default Footer;