import React from "react";
import { LockKeyhole } from "lucide-react";

const AdminHeader = () => {
  return (
    <header className="sticky top-0 z-30 flex min-h-[76px] items-center justify-between border-b border-[#E8E1DA] bg-white/95 px-5 backdrop-blur-md sm:px-8">
      <div>
        <p className="font-heading text-sm font-bold text-[#1B1719]">
          OCTA8 SPACES
        </p>

        <p className="mt-0.5 text-xs text-[#71696A]">
          Website Content Management
        </p>
      </div>

      <div className="flex items-center gap-2 rounded-full bg-[#F7F6F3] px-3 py-2">
        <LockKeyhole
          size={14}
          className="text-[#CB8E35]"
        />

        <span className="hidden text-xs font-semibold text-[#71696A] sm:inline">
          Secure Admin Access
        </span>

        <span className="text-xs font-semibold text-[#71696A] sm:hidden">
          Admin
        </span>
      </div>
    </header>
  );
};

export default AdminHeader;