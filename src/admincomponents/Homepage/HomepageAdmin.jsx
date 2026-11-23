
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
      ? "bg-[#1B1719] text-white shadow-sm"
      : "border border-[#E8E1DA] bg-white text-[#71696A] hover:border-[#CB8E35] hover:text-[#1B1719]"
  }`;

const HomepageAdmin = () => {
  return (
    <div className="space-y-6">

      {/* PAGE HEADING */}
      <div>
        <div className="flex items-center gap-2 text-xs text-[#71696A]">
          <NavLink
            to="/admin"
            end
            className="transition-colors hover:text-[#1B1719]"
          >
            Admin Dashboard
          </NavLink>

          <span>/</span>

          <span className="font-semibold text-[#CB8E35]">
            HomePage
          </span>
        </div>

        <h1 className="mt-3 font-heading text-3xl font-bold text-[#1B1719]">
          Homepage Management
        </h1>

        <p className="mt-2 text-sm text-[#71696A]">
          Manage the content and sections displayed on your homepage.
        </p>
      </div>

      {/* HOMEPAGE SECTION NAVIGATION */}
      <nav
        aria-label="Homepage sections"
        className="flex flex-wrap items-center gap-3 border-b border-[#E8E1DA] pb-4"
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
