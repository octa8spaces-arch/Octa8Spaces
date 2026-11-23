
import React from "react";
import { Link } from "react-router-dom";

import {
  ArrowUpRight,
  ArrowRight,
  MapPin,
  Sun,
  House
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
          text-[#C7BDBD] transition-colors duration-200
          hover:text-[#C78B31]"
      >
        <span
          className="h-1 w-1 shrink-0 rounded-full
            bg-[#C78B31]/60 transition-all duration-200
            group-hover:bg-[#C78B31]"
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
    <footer className="relative overflow-hidden bg-[#211B1D] text-white">

      {/* TOP ACCENT LINE */}
      <div className="h-[3px] w-full bg-gradient-to-r
        from-[#211B1D] via-[#C78B31] to-[#211B1D]"
      />

      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 xl:px-8">

        {/* ==========================================
            TOP CALL TO ACTION
        ========================================== */}

        <div className="flex flex-col gap-6 border-b
          border-white/10 py-10 md:flex-row
          md:items-center md:justify-between md:py-12"
        >

          <div className="max-w-2xl">
            <p className="mb-3 text-[10px] font-bold
              uppercase tracking-[0.2em] text-[#C78B31]"
            >
              Let's Build Better Spaces
            </p>

            <h2 className="font-heading text-2xl
              font-semibold leading-tight tracking-tight
              text-white sm:text-3xl"
            >
              Planning a new project?
            </h2>

            <p className="mt-3 max-w-xl text-sm leading-7
              text-[#BDB4B3]"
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
              bg-[#C78B31] px-6 text-sm font-bold
              text-[#211B1D] shadow-sm transition-all
              duration-200 hover:-translate-y-0.5
              hover:bg-[#B77D27] hover:shadow-md"
          >
            Get a Quote

            <ArrowUpRight size={18} />
          </Link>

        </div>

        {/* ==========================================
            MAIN FOOTER CONTENT
        ========================================== */}

        <div className="grid grid-cols-1 gap-11 py-12
          sm:grid-cols-2 lg:grid-cols-[1.45fr_0.9fr_1.2fr_1fr]
          lg:gap-10 lg:py-16"
        >

          {/* COMPANY INFORMATION */}
          <div>

            <Link
              to="/"
              aria-label="OCTA8 SPACES Home"
              className="inline-flex items-center
                rounded-xl bg-[#F8F6F2] px-3 py-1"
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

            <p className="mt-5 max-w-sm text-[13px]
              leading-7 text-[#C7BDBD]"
            >
              Powering better living through reliable solar
              energy solutions and thoughtfully designed
              interior spaces.
            </p>

            <div className="mt-6 flex items-center gap-2">
              <div className="flex h-9 w-9 items-center
                justify-center rounded-lg border
                border-white/10 bg-white/5"
              >
                <Sun size={17} className="text-[#C78B31]" />
              </div>

              <div className="flex h-9 w-9 items-center
                justify-center rounded-lg border
                border-white/10 bg-white/5"
              >
                <House size={17} className="text-[#C78B31]" />
              </div>

              <span className="ml-1 text-[10px] font-semibold
                uppercase tracking-[0.13em] text-[#A99E9E]"
              >
                Solar & Interiors
              </span>
            </div>

          </div>

          {/* QUICK LINKS */}
          <div>

            <h3 className="mb-6 font-heading text-sm
              font-semibold tracking-wide text-white"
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

            <h3 className="mb-6 font-heading text-sm
              font-semibold tracking-wide text-white"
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

            <div className="mt-7 border-t
              border-white/10 pt-5"
            >
              <h4 className="mb-4 text-sm font-semibold
                text-white"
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

            <h3 className="mb-6 font-heading text-sm
              font-semibold tracking-wide text-white"
            >
              Get In Touch
            </h3>

            <p className="text-[13px] leading-7
              text-[#C7BDBD]"
            >
              Have a project in mind? Our team is ready
              to understand your requirements.
            </p>

            {/* SERVICE LOCATIONS */}
            <div className="mt-6 rounded-xl border
              border-white/10 bg-white/[0.035] p-4"
            >
              <div className="flex items-center gap-2">
                <MapPin
                  size={17}
                  className="shrink-0 text-[#C78B31]"
                />

                <h4 className="text-xs font-semibold
                  text-white"
                >
                  Our Presence
                </h4>
              </div>

              <p className="mt-3 text-[12px]
                leading-6 text-[#BDB4B3]"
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
                  text-[#C78B31] transition-colors
                  hover:text-[#E2B56F]"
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
                rounded-md border border-[#C78B31]/60
                text-[13px] font-semibold text-[#E2B56F]
                transition-all duration-200
                hover:border-[#C78B31]
                hover:bg-[#C78B31]/10
                hover:text-[#F2D39F]"
            >
              Contact Our Team
              <ArrowUpRight size={16} />
            </Link>

          </div>

        </div>

        {/* ==========================================
            BOTTOM COPYRIGHT BAR
        ========================================== */}

        <div className="border-t border-white/10">

          <div className="flex flex-col items-center
            justify-between gap-4 py-6 text-center
            sm:flex-row sm:text-left"
          >

            <p className="text-[11px] leading-6
              text-[#A99E9E]"
            >
              © {currentYear} OCTA8 SPACES.
              All rights reserved.
            </p>

            <p className="text-[10px] font-medium
              uppercase tracking-[0.13em]
              text-[#A99E9E]"
            >
              Crafting Spaces of Living
            </p>

            <Link
              to="/contact"
              className="inline-flex items-center gap-1
                text-[11px] font-semibold
                text-[#C78B31] transition-colors
                hover:text-[#E2B56F]"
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
