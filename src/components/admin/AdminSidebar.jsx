import React, { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  House,
  Image,
  LogOut,
  ShieldCheck,
  Award,
  ChevronDown,
  Info,
} from "lucide-react";

const navClass = ({ isActive }) =>
  `flex items-center gap-3 rounded-lg px-3 py-3 text-sm
   font-medium transition-all duration-200 ${
     isActive
       ? "bg-[#CB8E35]/15 text-[#CB8E35]"
       : "text-white/65 hover:bg-white/5 hover:text-white"
   }`;

const subNavClass = ({ isActive }) =>
  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-200 ${
    isActive
      ? "bg-[#CB8E35]/15 font-semibold text-[#CB8E35]"
      : "text-white/55 hover:bg-white/5 hover:text-white"
  }`;

const AdminSidebar = ({ adminUser, isMainAdmin, onLogout }) => {
  const { pathname } = useLocation();
  const isHomepageRoute = pathname.startsWith("/admin/homepage");
  const [homeOpen, setHomeOpen] = useState(isHomepageRoute);

  useEffect(() => {
    if (isHomepageRoute) {
      setHomeOpen(true);
    }
  }, [isHomepageRoute]);

  return (
    <aside className="flex w-full shrink-0 flex-col bg-[#1B1719] text-white lg:sticky lg:top-0 lg:h-screen lg:w-[265px]">

      {/* BRAND */}
      <div className="border-b border-white/10 px-6 py-7">
        <p className="font-heading text-xl font-bold tracking-wide">
          OCTA8 <span className="text-[#CB8E35]">SPACES</span>
        </p>

        <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.2em] text-white/40">
          Administration Panel
        </p>
      </div>

      {/* NAVIGATION */}
      <nav className="flex-1 space-y-3 overflow-y-auto px-4 py-6">

        <p className="px-3 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/35">
          Main Menu
        </p>

        {/* DASHBOARD OVERVIEW */}
        <NavLink
          to="/admin"
          end
          className={navClass}
        >
          <LayoutDashboard size={18} />
          Dashboard Overview
        </NavLink>

        {/* HOME DROPDOWN */}
        <div className="space-y-1">
          <div className="flex items-center justify-between rounded-lg pr-1 transition-colors hover:bg-white/5">
            <NavLink
              to="/admin/homepage"
              end
              className={({ isActive }) =>
                `flex flex-1 items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-all duration-200 ${
                  isActive || isHomepageRoute
                    ? "text-[#CB8E35]"
                    : "text-white/65 hover:text-white"
                }`
              }
            >
              <House size={18} />
              Home
            </NavLink>

            <button
              type="button"
              onClick={() => setHomeOpen((prev) => !prev)}
              aria-expanded={homeOpen}
              aria-label="Toggle Home sections"
              className="rounded-md p-2 text-white/65 transition hover:bg-white/10 hover:text-white"
            >
              <ChevronDown
                size={16}
                className={`transition-transform duration-200 ${
                  homeOpen ? "rotate-180 text-[#CB8E35]" : ""
                }`}
              />
            </button>
          </div>

          {/* HOMEPAGE SECTIONS */}
          {homeOpen && (
            <div className="ml-5 space-y-1 border-l border-white/15 py-1 pl-3">
              <NavLink
                to="/admin/homepage/hero"
                className={subNavClass}
              >
                <Image size={16} />
                Hero
              </NavLink>
              <NavLink
                to="/admin/homepage/achievements"
                className={subNavClass}
              >
                
                <Award size={16} />
                Achievements
              </NavLink>
              <NavLink
                to="/admin/homepage/about"
                className={subNavClass}
              > 
              <Info size={17} className="shrink-0" />
                About
              </NavLink>
               <NavLink
                to="/admin/homepage/featured-projects"
                className={subNavClass}
              > 
              <Image size={17} className="shrink-0" />
                Featured Projects
              </NavLink> 
            </div>
          )}
        </div>

      </nav>

      {/* LOGGED-IN ADMIN ACCOUNT */}
      <div className="border-t border-white/10 p-4">
        <div className="mb-4 flex items-center gap-3 px-2">

          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#CB8E35]/15 text-[#CB8E35]">
            <ShieldCheck size={19} />
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-white">
              {adminUser.email}
            </p>

            <p className="mt-1 text-[10px] text-white/40">
              {isMainAdmin
                ? "Main Administrator"
                : "Administrator"}
            </p>
          </div>

        </div>

        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-white/65 transition hover:bg-white/5 hover:text-white"
        >
          <LogOut size={17} />
          Sign Out
        </button>
      </div>

    </aside>
  );
};

export default AdminSidebar;