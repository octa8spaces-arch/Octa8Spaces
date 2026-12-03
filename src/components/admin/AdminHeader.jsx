import React from "react";
import { LockKeyhole } from "lucide-react";

const AdminHeader = () => {
  return (
    <header className="sticky top-0 z-30 flex min-h-[76px] items-center justify-between border-b border-neutral-border bg-neutral-white/95 px-5 backdrop-blur-md sm:px-8">
      <div>
        <p className="font-heading text-sm font-bold text-brand-charcoal">
          OCTA8 SPACES
        </p>

        <p className="mt-0.5 text-xs text-neutral-muted">
          Website Content Management
        </p>
      </div>

      <div className="flex items-center gap-2 rounded-full bg-brand-offwhite px-3 py-2">
        <LockKeyhole
          size={14}
          className="text-brand-gold"
        />

        <span className="hidden text-xs font-semibold text-neutral-muted sm:inline">
          Secure Admin Access
        </span>

        <span className="text-xs font-semibold text-neutral-muted sm:hidden">
          Admin
        </span>
      </div>
    </header>
  );
};

export default AdminHeader;