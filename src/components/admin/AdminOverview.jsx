import React from "react";
import { Link } from "react-router-dom";
import {
  House,
  Image,
  Settings,
  ChevronRight,
} from "lucide-react";

export const AdminOverview = () => {
  return (
    <div className="space-y-8">

      {/* PAGE TITLE */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#CB8E35]">
          Website Administration
        </p>

        <h1 className="mt-2 font-heading text-3xl font-bold text-[#1B1719]">
          Dashboard Overview
        </h1>

        <p className="mt-2 text-sm text-[#71696A]">
          Welcome to the OCTA8 SPACES website management dashboard.
        </p>
      </div>

      {/* HOMEPAGE MANAGEMENT CARDS */}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">

        {/* HOMEPAGE CARD */}
        <Link
          to="/admin/homepage/hero"
          className="group rounded-xl border border-[#E8E1DA] bg-white p-6 transition-all duration-300 hover:-translate-y-1 hover:border-[#CB8E35] hover:shadow-lg"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#CB8E35]/15 text-[#A66B20]">
            <House size={23} />
          </div>

          <h2 className="mt-5 font-heading text-xl font-semibold text-[#1B1719]">
            Homepage Management
          </h2>

          <p className="mt-2 text-sm leading-6 text-[#71696A]">
            Manage the sections and content displayed on your website homepage.
          </p>

          <div className="mt-6 flex items-center justify-between border-t border-[#E8E1DA] pt-4">
            <span className="text-sm font-semibold text-[#A66B20]">
              Manage Homepage
            </span>

            <ChevronRight
              size={18}
              className="text-[#CB8E35] transition-transform group-hover:translate-x-1"
            />
          </div>
        </Link>


      </div>

      {/* INFORMATION PANEL */}
      <div className="rounded-xl border border-[#E8E1DA] bg-white p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#F7F6F3] text-[#CB8E35]">
            <Settings size={20} />
          </div>

          <h2 className="font-heading text-lg font-semibold text-[#1B1719]">
            Content Management
          </h2>
        </div>

        <p className="mt-4 max-w-3xl text-sm leading-7 text-[#71696A]">
          Website images are uploaded to Cloudinary. Their image URLs
          and associated content are stored in Firebase Firestore.
          The public website retrieves the active content from Firebase.
        </p>
      </div>

    </div>
  );
};

export default AdminOverview;