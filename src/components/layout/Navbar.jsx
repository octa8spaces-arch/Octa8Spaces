import React, { useEffect, useRef, useState } from "react";
import {
  Link,
  NavLink,
  useLocation,
} from "react-router-dom";

import {
  Menu,
  X,
  ChevronDown,
  ArrowUpRight,
} from "lucide-react";

const solarLinks = [
  {
    name: "Solar Overview",
    path: "/solar",
    description: "Explore our solar solutions",
  },
  {
    name: "Residential Solar",
    path: "/solar/residential",
    description: "Solar solutions for homes",
  },
  {
    name: "Commercial Solar",
    path: "/solar/commercial",
    description: "Solar for businesses",
  },
  {
    name: "Industrial Solar",
    path: "/solar/industrial",
    description: "Large-scale solar solutions",
  },
  {
    name: "PM Surya Ghar",
    path: "/solar/pm-surya-ghar",
    description: "Government subsidy support",
  },
];

const mainLinks = [
  { name: "Home", path: "/" },
  { name: "About Us", path: "/about" },
  { name: "Interior Solutions", path: "/interiors" },
  { name: "Projects", path: "/projects" },
  { name: "Our Presence", path: "/presence" },
  { name: "Contact", path: "/contact" },
];

const desktopLinkClass = ({ isActive }) =>
  `relative flex h-11 items-center whitespace-nowrap
   text-[13px] font-semibold tracking-[0.01em]
   transition-colors duration-200
   after:absolute after:bottom-1 after:left-0 after:h-[2px]
   after:rounded-full after:bg-[#C78B31]
   after:transition-all after:duration-200 after:content-['']
   ${
     isActive
       ? "text-[#B47A24] after:w-full"
       : "text-[#393435] after:w-0 hover:text-[#B47A24] hover:after:w-full"
   }`;

const mobileLinkClass = ({ isActive }) =>
  `flex w-full items-center justify-between rounded-lg
   px-4 py-3 text-sm font-medium transition-colors
   ${
     isActive
       ? "bg-[#F8F2E8] text-[#A86E1F]"
       : "text-[#393435] hover:bg-[#F8F6F2]"
   }`;

const Navbar = () => {
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [solarOpen, setSolarOpen] = useState(false);
  const [mobileSolarOpen, setMobileSolarOpen] = useState(false);

  const solarDropdownRef = useRef(null);

  const isSolarActive = location.pathname.startsWith("/solar");

  // Close menus whenever the user changes pages.
  useEffect(() => {
    setMobileOpen(false);
    setSolarOpen(false);
    setMobileSolarOpen(false);
  }, [location.pathname]);

  // Close desktop dropdown when clicking outside or pressing Escape.
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        solarDropdownRef.current &&
        !solarDropdownRef.current.contains(event.target)
      ) {
        setSolarOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setSolarOpen(false);
        setMobileOpen(false);
        setMobileSolarOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const closeMobileMenu = () => {
    setMobileOpen(false);
    setMobileSolarOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[#EAE5DF] bg-white/95 backdrop-blur-md">

      {/* MAIN HEADER */}
      <div className="mx-auto flex h-[86px] max-w-[1440px] items-center justify-between px-4 sm:px-6 xl:h-[108px] xl:px-8">

        {/* COMPANY LOGO */}
        <Link
          to="/"
          className="flex shrink-0 items-center"
          aria-label="OCTA8 SPACES Home"
          onClick={closeMobileMenu}
        >
          <img
            src="https://res.cloudinary.com/dddlcooy/image/upload/v1795334374/OCTA8_Spaces_Logo_Banner.png"
            alt="OCTA8 SPACES - Crafting Spaces of Living"
            width="545"
            height="457"
            loading="eager"
            decoding="async"
            className="h-[76px] w-auto object-contain sm:h-[82px] xl:h-[98px]"
          />
        </Link>

        {/* DESKTOP NAVIGATION */}
        <nav
          className="hidden items-center gap-4 xl:flex 2xl:gap-5"
          aria-label="Main navigation"
        >

          {/* HOME */}
          <NavLink to="/" end className={desktopLinkClass}>
            Home
          </NavLink>

          {/* ABOUT */}
          <NavLink to="/about" className={desktopLinkClass}>
            About Us
          </NavLink>

          {/* SOLAR DROPDOWN */}
          <div className="relative" ref={solarDropdownRef}>
            <button
              type="button"
              onClick={() => setSolarOpen((prev) => !prev)}
              aria-expanded={solarOpen}
              aria-haspopup="true"
              aria-controls="solar-dropdown"
              className={`flex h-11 items-center gap-1 whitespace-nowrap
                text-[13px] font-semibold tracking-[0.01em]
                transition-colors duration-200
                ${
                  isSolarActive || solarOpen
                    ? "text-[#B47A24]"
                    : "text-[#393435] hover:text-[#B47A24]"
                }`}
            >
              Solar Solutions

              <ChevronDown
                size={15}
                strokeWidth={2}
                className={`transition-transform duration-200 ${
                  solarOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {solarOpen && (
              <div
                id="solar-dropdown"
                className="absolute left-0 top-full z-50 mt-1 w-[270px]
                  rounded-xl border border-[#EAE5DF] bg-white p-2
                  shadow-[0_14px_40px_rgba(32,26,27,0.12)]"
              >
                <div className="px-3 pb-2 pt-2">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#B47A24]">
                    Our Solar Solutions
                  </p>
                </div>

                {solarLinks.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    onClick={() => setSolarOpen(false)}
                    className={({ isActive }) =>
                      `block rounded-lg px-3 py-3 transition-colors
                      ${
                        isActive
                          ? "bg-[#F8F2E8]"
                          : "hover:bg-[#F8F6F2]"
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <span
                          className={`block text-sm font-semibold ${
                            isActive
                              ? "text-[#A86E1F]"
                              : "text-[#302A2B]"
                          }`}
                        >
                          {item.name}
                        </span>

                        <span className="mt-1 block text-xs text-[#81797A]">
                          {item.description}
                        </span>
                      </>
                    )}
                  </NavLink>
                ))}
              </div>
            )}
          </div>

          {/* REMAINING LINKS */}
          {mainLinks.slice(2).map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={desktopLinkClass}
            >
              {item.name}
            </NavLink>
          ))}

          {/* GET A QUOTE */}
          <Link
            to="/contact"
            className="ml-1 inline-flex h-11 items-center gap-2
              whitespace-nowrap rounded-md bg-[#C78B31] px-5
              text-[13px] font-bold text-[#211B1D]
              shadow-sm transition-all duration-200
              hover:-translate-y-0.5 hover:bg-[#B77D27]
              hover:shadow-md"
          >
            Get a Quote
            <ArrowUpRight size={16} />
          </Link>
        </nav>

        {/* MOBILE MENU BUTTON */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="flex h-11 w-11 items-center justify-center
            rounded-lg border border-[#EAE5DF] text-[#292324]
            transition-colors hover:bg-[#F8F6F2] xl:hidden"
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
        >
          {mobileOpen ? <X size={23} /> : <Menu size={23} />}
        </button>
      </div>

      {/* MOBILE NAVIGATION */}
      {mobileOpen && (
        <div
          id="mobile-navigation"
          className="absolute left-0 right-0 top-full
            max-h-[calc(100vh-86px)] overflow-y-auto
            border-t border-[#EAE5DF] bg-white shadow-xl xl:hidden"
        >
          <nav
            className="mx-auto max-w-[1440px] space-y-1 px-4 py-4 sm:px-6"
            aria-label="Mobile navigation"
          >

            {/* HOME */}
            <NavLink
              to="/"
              end
              className={mobileLinkClass}
              onClick={closeMobileMenu}
            >
              Home
            </NavLink>

            {/* ABOUT */}
            <NavLink
              to="/about"
              className={mobileLinkClass}
              onClick={closeMobileMenu}
            >
              About Us
            </NavLink>

            {/* MOBILE SOLAR ACCORDION */}
            <div className="overflow-hidden rounded-lg">
              <button
                type="button"
                onClick={() =>
                  setMobileSolarOpen((prev) => !prev)
                }
                className={`flex w-full items-center justify-between
                  rounded-lg px-4 py-3 text-sm font-medium
                  transition-colors
                  ${
                    isSolarActive
                      ? "bg-[#F8F2E8] text-[#A86E1F]"
                      : "text-[#393435] hover:bg-[#F8F6F2]"
                  }`}
                aria-expanded={mobileSolarOpen}
              >
                Solar Solutions

                <ChevronDown
                  size={17}
                  className={`transition-transform duration-200 ${
                    mobileSolarOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {mobileSolarOpen && (
                <div className="ml-4 mt-1 space-y-1 border-l-2 border-[#D9B77F] pl-3">
                  {solarLinks.map((item) => (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={closeMobileMenu}
                      className={({ isActive }) =>
                        `block rounded-md px-3 py-2.5 text-sm
                        ${
                          isActive
                            ? "bg-[#F8F2E8] font-semibold text-[#A86E1F]"
                            : "text-[#5D5556] hover:bg-[#F8F6F2]"
                        }`
                      }
                    >
                      {item.name}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>

            {/* OTHER LINKS */}
            {mainLinks.slice(2).map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={mobileLinkClass}
                onClick={closeMobileMenu}
              >
                {item.name}
              </NavLink>
            ))}

            {/* MOBILE QUOTE BUTTON */}
            <div className="pt-3">
              <Link
                to="/contact"
                onClick={closeMobileMenu}
                className="flex h-12 w-full items-center justify-center
                  gap-2 rounded-md bg-[#C78B31] text-sm font-bold
                  text-[#211B1D] transition-colors hover:bg-[#B77D27]"
              >
                Get a Quote
                <ArrowUpRight size={17} />
              </Link>
            </div>

            <p className="pt-3 text-center text-[11px] text-[#918888]">
              OCTA8 SPACES · Crafting Spaces of Living
            </p>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Navbar;