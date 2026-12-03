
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
        className="group inline-flex items-center gap-2 text-xs
          text-neutral-white/75 transition-colors duration-200
          hover:text-brand-gold sm:text-[13px]"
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

        {/* TOP CALL TO ACTION */}
        <div
          className="flex flex-col gap-4 border-b
            border-neutral-white/10 py-7
            md:flex-row md:items-center
            md:justify-between md:gap-6 md:py-12"
        >
          <div className="max-w-2xl">
            <p
              className="mb-2 text-[9px] font-bold
                uppercase tracking-[0.2em] text-brand-gold
                sm:text-[10px] sm:mb-3"
            >
              Let's Build Better Spaces
            </p>

            <h2
              className="font-heading text-xl
                font-semibold leading-tight tracking-tight
                text-neutral-white sm:text-2xl md:text-3xl"
            >
              Planning a new project?
            </h2>

            <p
              className="mt-2 max-w-xl text-xs leading-5
                text-neutral-white/70 sm:mt-3
                sm:text-sm sm:leading-6 md:leading-7"
            >
              Whether you're looking for solar energy solutions
              or thoughtfully designed interiors, let's talk
              about your requirements.
            </p>
          </div>

          <Link
            to="/contact"
            className="inline-flex h-10 w-fit shrink-0
              items-center justify-center gap-2 rounded-md
              bg-brand-gold px-5 text-xs font-bold
              text-brand-charcoal shadow-sm transition-all
              duration-200 hover:-translate-y-0.5
              hover:bg-brand-gold/90 hover:shadow-md
              sm:h-12 sm:gap-3 sm:px-6 sm:text-sm"
          >
            Get a Quote
            <ArrowUpRight size={17} />
          </Link>
        </div>

        {/* MAIN FOOTER CONTENT */}
        <div
          className="grid grid-cols-2 gap-x-5 gap-y-7 py-8
            sm:gap-10 sm:py-12
            lg:grid-cols-[1.45fr_0.9fr_1.2fr_1fr]
            lg:gap-10 lg:py-16"
        >

          {/* COMPANY INFORMATION */}
          <div
            className="col-span-2 flex items-center gap-3
              sm:items-start lg:col-span-1 lg:block"
          >
            <Link
              to="/"
              aria-label="OCTA8 SPACES Home"
              className="inline-flex shrink-0 items-center
                rounded-lg bg-brand-offwhite px-2 py-1
                lg:rounded-xl lg:px-3"
            >
              <img
                src="https://res.cloudinary.com/dddlcooy/image/upload/v1795334374/OCTA8_Spaces_Logo_Banner.png"
                alt="OCTA8 SPACES"
                width="545"
                height="457"
                loading="lazy"
                decoding="async"
                className="h-12 w-auto object-contain
                  sm:h-[60px] lg:h-[76px]"
              />
            </Link>

            <div>
              <p
                className="max-w-sm text-[11px] leading-5
                  text-neutral-white/75 sm:mt-3
                  sm:text-[13px] sm:leading-6
                  lg:mt-5 lg:leading-7"
              >
                Powering better living through reliable solar
                energy solutions and thoughtfully designed
                interior spaces.
              </p>

              {/* BRAND FEATURES */}
              <div className="mt-4 hidden items-center gap-2 lg:flex">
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
                    uppercase tracking-[0.13em]
                    text-neutral-white/60"
                >
                  Solar & Interiors
                </span>
              </div>
            </div>
          </div>

          {/* QUICK LINKS */}
          <div>
            <h3
              className="mb-3 font-heading text-xs
                font-semibold tracking-wide text-neutral-white
                sm:mb-5 sm:text-sm lg:mb-6"
            >
              Explore
            </h3>

            <ul className="space-y-2.5 sm:space-y-3 lg:space-y-4">
              {exploreLinks.map((item) => (
                <FooterLink key={item.path} to={item.path}>
                  {item.name}
                </FooterLink>
              ))}
            </ul>
          </div>

          {/* OUR SERVICES */}
          <div>
            <h3
              className="mb-3 font-heading text-xs
                font-semibold tracking-wide text-neutral-white
                sm:mb-5 sm:text-sm lg:mb-6"
            >
              Solar Solutions
            </h3>

            <ul className="space-y-2.5 sm:space-y-3 lg:space-y-4">
              {solarLinks.map((item) => (
                <FooterLink key={item.path} to={item.path}>
                  {item.name}
                </FooterLink>
              ))}
            </ul>

            <div
              className="mt-4 border-t border-neutral-white/10
                pt-3 sm:mt-6 sm:pt-5 lg:mt-7"
            >
              <h4
                className="mb-2 text-xs font-semibold
                  text-neutral-white sm:mb-3 sm:text-sm"
              >
                Interior Solutions
              </h4>

              <ul className="space-y-2.5 sm:space-y-3 lg:space-y-4">
                {interiorLinks.map((item) => (
                  <FooterLink key={item.path} to={item.path}>
                    {item.name}
                  </FooterLink>
                ))}
              </ul>
            </div>
          </div>

          {/* CONTACT AND PRESENCE */}
          <div className="col-span-2 lg:col-span-1">
            <h3
              className="mb-2 font-heading text-xs
                font-semibold tracking-wide text-neutral-white
                sm:mb-4 sm:text-sm lg:mb-6"
            >
              Get In Touch
            </h3>

            <p
              className="text-[11px] leading-5
                text-neutral-white/75 sm:text-[13px] sm:leading-7"
            >
              Have a project in mind? Our team is ready
              to understand your requirements.
            </p>

            {/* SERVICE LOCATIONS */}
            <div
              className="mt-3 rounded-lg border
                border-neutral-white/10 bg-neutral-white/[0.035]
                px-3 py-3 sm:mt-6 sm:rounded-xl sm:p-4"
            >
              <div className="flex items-center gap-2">
                <MapPin
                  size={15}
                  className="shrink-0 text-brand-gold"
                />

                <h4 className="text-xs font-semibold text-neutral-white">
                  Our Presence
                </h4>
              </div>

              <p
                className="mt-2 text-[11px] leading-5
                  text-neutral-white/70 sm:text-xs sm:leading-6"
              >
                Telangana · Andhra Pradesh · Puducherry, India
              </p>

              <Link
                to="/presence"
                className="mt-2 inline-flex items-center
                  gap-2 text-[11px] font-semibold
                  text-brand-gold transition-colors
                  hover:text-neutral-white sm:text-xs"
              >
                Explore our locations
                <ArrowRight size={13} />
              </Link>
            </div>

            {/* CONTACT BUTTON */}
            <Link
              to="/contact"
              className="mt-3 inline-flex h-9 w-fit
                items-center justify-center gap-2
                rounded-md border border-brand-gold/60
                px-4 text-xs font-semibold text-brand-gold
                transition-all duration-200
                hover:border-brand-gold
                hover:bg-brand-gold/10
                hover:text-neutral-white
                sm:mt-5 sm:h-11 sm:px-5 sm:text-[13px]"
            >
              Contact Our Team
              <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>

        {/* BOTTOM COPYRIGHT BAR */}
        <div className="border-t border-neutral-white/10">
          <div
            className="flex flex-wrap items-center
              justify-between gap-x-4 gap-y-1
              py-4 sm:gap-4 sm:py-6"
          >
            <p
              className="text-[10px] leading-5
                text-neutral-white/60 sm:text-[11px]"
            >
              © {currentYear} OCTA8 SPACES. All rights reserved.
            </p>

            <p
              className="text-[9px] font-medium
                uppercase tracking-[0.13em]
                text-neutral-white/60 sm:text-[10px]"
            >
              Crafting Spaces of Living
            </p>

            <Link
              to="/contact"
              className="hidden items-center gap-1
                text-[11px] font-semibold
                text-brand-gold transition-colors
                hover:text-neutral-white sm:inline-flex"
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
