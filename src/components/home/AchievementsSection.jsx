
import React, { useEffect, useState } from "react";

import {
  Sun,
  UsersRound,
  MapPinned,
  Award,
  Building2,
  House,
  Zap,
  Leaf,
  ShieldCheck,
  Star,
} from "lucide-react";

import { doc, getDoc } from "firebase/firestore";
import { db } from "../../firebase/firebase";

// --------------------------------------------------
// DEFAULT ACHIEVEMENTS CONTENT
// --------------------------------------------------

export const DEFAULT_ACHIEVEMENTS_CONTENT = {
  eyebrow: "OUR JOURNEY IN NUMBERS",

  heading: "Our Achievements",

  description:
    "Our growing presence reflects our commitment to delivering reliable solutions, supporting customers and building lasting relationships.",

  footnote:
    "Government subsidy benefits are subject to applicable scheme eligibility and approvals.",

  isActive: true,

  stats: [
    {
      id: "solar-installations",
      value: "200+",
      label: "Solar Installations",
      description:
        "Successfully completed solar installations.",
      icon: "solar",
      sortOrder: 1,
    },
    {
      id: "subsidy-beneficiaries",
      value: "180+",
      label: "Successful Subsidy Beneficiaries",
      description:
        "Customers supported through government solar subsidy facilitation.",
      icon: "customers",
      sortOrder: 2,
    },
    {
      id: "state-presence",
      value: "3",
      label: "State Presence",
      description:
        "Telangana, Andhra Pradesh and Puducherry.",
      icon: "locations",
      sortOrder: 3,
    },
  ],
};

// --------------------------------------------------
// ICON MAPPING
// --------------------------------------------------

const achievementIcons = {
  solar: Sun,
  customers: UsersRound,
  locations: MapPinned,
  award: Award,
  commercial: Building2,
  residential: House,
  energy: Zap,
  sustainability: Leaf,
  trust: ShieldCheck,
  star: Star,
};

// --------------------------------------------------
// ACHIEVEMENTS SECTION
// --------------------------------------------------

const AchievementsSection = () => {
  const [content, setContent] = useState(
    DEFAULT_ACHIEVEMENTS_CONTENT
  );

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAchievements = async () => {
      try {
        const contentRef = doc(
          db,
          "achievementsSection",
          "content"
        );

        const snapshot = await getDoc(contentRef);

        if (snapshot.exists()) {
          setContent({
            ...DEFAULT_ACHIEVEMENTS_CONTENT,
            ...snapshot.data(),
          });
        }
      } catch (error) {
        console.error(
          "Error fetching achievements:",
          error
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAchievements();
  }, []);

  // Avoid briefly displaying default content before
  // checking whether the section is disabled.
  if (loading) return null;

  if (content.isActive === false) return null;

  const stats = Array.isArray(content.stats)
    ? [...content.stats].sort(
        (a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)
      )
    : DEFAULT_ACHIEVEMENTS_CONTENT.stats;

  return (
    <section
      id="achievements"
      aria-labelledby="achievements-heading"
      className="relative overflow-hidden bg-[#F8F6F2] py-16 sm:py-20 lg:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 xl:px-8">

        {/* SECTION HEADING */}
        <div className="mx-auto mb-12 max-w-2xl text-center sm:mb-14">

          <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#B47A24] sm:text-xs">
            {content.eyebrow}
          </p>

          <h2
            id="achievements-heading"
            className="font-heading text-3xl font-semibold tracking-tight text-[#211B1D] sm:text-4xl lg:text-[42px]"
          >
            {content.heading}
          </h2>

          <div className="mx-auto mt-5 h-[2px] w-14 rounded-full bg-[#C78B31]" />

          <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#71696A] sm:text-base">
            {content.description}
          </p>

        </div>

        {/* ACHIEVEMENT CARDS */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 sm:gap-6">

          {stats.map((stat, index) => {
            const Icon =
              achievementIcons[stat.icon] || Award;

            return (
              <div
                key={stat.id || index}
                className="group relative overflow-hidden rounded-xl border border-[#EAE5DF] bg-white p-7 text-center shadow-[0_3px_16px_rgba(33,27,29,0.035)] transition-all duration-300 hover:-translate-y-1 hover:border-[#D9B77F] hover:shadow-[0_12px_30px_rgba(33,27,29,0.07)] sm:p-8 lg:p-10"
              >

                {/* GOLD ACCENT */}
                <div className="absolute left-1/2 top-0 h-[3px] w-12 -translate-x-1/2 rounded-b-full bg-[#C78B31] transition-all duration-300 group-hover:w-20" />

                {/* ICON */}
                <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-[#F8F2E8] text-[#B47A24] transition-colors duration-300 group-hover:bg-[#C78B31] group-hover:text-[#211B1D]">
                  <Icon size={22} strokeWidth={1.8} />
                </div>

                {/* NUMBER */}
                <p className="font-heading text-4xl font-bold tracking-tight text-[#B47A24] sm:text-5xl">
                  {stat.value}
                </p>

                {/* TITLE */}
                <h3 className="mt-4 font-heading text-base font-semibold leading-snug text-[#211B1D] sm:text-lg">
                  {stat.label}
                </h3>

                {/* DESCRIPTION */}
                <p className="mx-auto mt-3 max-w-[260px] text-[13px] leading-6 text-[#81797A]">
                  {stat.description}
                </p>

              </div>
            );
          })}

        </div>

        {/* FOOTNOTE */}
        {content.footnote && (
          <p className="mx-auto mt-7 max-w-3xl text-center text-[11px] leading-6 text-[#918888]">
            {content.footnote}
          </p>
        )}

      </div>
    </section>
  );
};

export default AchievementsSection;
