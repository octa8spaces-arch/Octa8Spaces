
import React, { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { ArrowUpRight } from "lucide-react";

import { db } from "../../firebase/firebase";

// --------------------------------------------------
// DEFAULT ABOUT CARDS
// --------------------------------------------------

const DEFAULT_CARDS = [
  {
    id: "solar",
    title: "Solar Energy Solutions",
    subtitle: "Powering a sustainable tomorrow",
    image:
      "https://images.unsplash.com/photo-1509391366360-2e959784a276?w=1200&q=85",
    link: "#solar-solutions",
  },
  {
    id: "interiors",
    title: "Interior Solutions",
    subtitle: "Designing spaces that inspire",
    image:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1200&q=85",
    link: "#business-verticals",
  },
];

// --------------------------------------------------
// ABOUT SECTION
// --------------------------------------------------

export default function AboutSection() {
  const [cards, setCards] = useState(DEFAULT_CARDS);

  useEffect(() => {
    let isMounted = true;

    const loadAboutCards = async () => {
      try {
        const snapshot = await getDoc(
          doc(db, "aboutSection", "content")
        );

        if (snapshot.exists() && isMounted) {
          const data = snapshot.data();

          if (Array.isArray(data.cards)) {
            setCards(data.cards);
          }
        }
      } catch (error) {
        console.error("About cards loading error:", error);
      }
    };

    loadAboutCards();

    return () => {
      isMounted = false;
    };
  }, []);

  // --------------------------------------------------
  // BRAND CARD COLORS
  // --------------------------------------------------

  const cardColors = [
    "bg-brand-gold",
    "bg-brand-charcoal",
  ];

  return (
    <section
      id="about"
      className="overflow-hidden bg-brand-offwhite py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-12">

        {/* STATIC ABOUT INTRODUCTION */}
        <div className="max-w-4xl">

          <div className="mb-5 flex items-center gap-3">
            <span className="h-[2px] w-9 bg-brand-gold" />

            <span className="font-sans text-xs font-semibold uppercase tracking-[0.22em] text-neutral-muted">
              ABOUT OCTA8 SPACES
            </span>
          </div>

          <h2 className="max-w-4xl font-heading text-4xl font-bold leading-[1.13] tracking-tight text-brand-charcoal sm:text-5xl lg:text-[3.7rem]">
            Solutions that power progress and transform spaces.
          </h2>

          <div className="mt-6 max-w-2xl space-y-3 font-sans text-sm leading-7 text-neutral-muted sm:text-base">
            <p>
              At OCTA8 SPACES, we bring together reliable solar
              energy and thoughtful interior solutions to create
              better spaces for homes, businesses and industries.
            </p>

            <p>
              From harnessing the power of the sun to designing
              inspiring interiors, we are committed to delivering
              quality, value and lasting customer relationships.
            </p>
          </div>

        </div>

        {/* DYNAMIC BUSINESS / PROJECT CARDS */}
        {cards.length > 0 && (
          <div className="mt-12 grid grid-cols-1 gap-5 md:mt-16 md:grid-cols-2 md:gap-6">

            {cards.map((card, index) => (
              <a
                key={card.id || index}
                href={card.link || "#"}
                className={`group relative flex min-h-[350px] flex-col overflow-hidden rounded-[22px] p-6 transition-all duration-300 hover:-translate-y-1 sm:min-h-[390px] sm:p-8 lg:min-h-[430px] lg:p-9 ${
                  cardColors[index % cardColors.length]
                }`}
              >

                {/* IMAGE AREA */}
                <div className="relative flex flex-1 items-center justify-center">

                  <div className="absolute h-[230px] w-[230px] rounded-full border border-neutral-white/20 sm:h-[270px] sm:w-[270px]" />

                  <div className="relative h-[205px] w-[205px] overflow-hidden rounded-full border-[7px] border-neutral-white/20 shadow-2xl transition-transform duration-500 group-hover:scale-105 sm:h-[245px] sm:w-[245px]">

                    {card.image ? (
                      <img
                        src={card.image}
                        alt={card.title}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-brand-offwhite text-center text-sm font-semibold text-neutral-muted">
                        OCTA8 SPACES
                      </div>
                    )}

                  </div>

                  {/* CARD NUMBER */}
                  <div className="absolute right-[7%] top-[12%] flex h-12 w-12 items-center justify-center rounded-xl bg-neutral-white text-sm font-bold text-brand-charcoal shadow-lg sm:right-[13%]">
                    {String(index + 1).padStart(2, "0")}
                  </div>

                  {/* DECORATIVE CIRCLE */}
                  <div className="absolute bottom-[10%] left-[9%] h-12 w-12 rounded-full border border-neutral-white/60 bg-neutral-white/15 backdrop-blur-sm sm:left-[14%]" />

                </div>

                {/* CARD FOOTER */}
                <div className="relative z-10 mt-7 flex items-end justify-between gap-3">

                  <div>
                    <p className="mb-2 font-sans text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-white/70">
                      OUR BUSINESS & PROJECTS
                    </p>

                    <h3 className="font-heading text-2xl font-semibold text-neutral-white sm:text-3xl">
                      {card.title}
                    </h3>

                    <p className="mt-2 font-sans text-sm text-neutral-white/75">
                      {card.subtitle}
                    </p>
                  </div>

                  <span className="mb-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-neutral-white/40 text-neutral-white transition-all duration-300 group-hover:border-neutral-white group-hover:bg-neutral-white group-hover:text-brand-charcoal">
                    <ArrowUpRight size={21} />
                  </span>

                </div>

              </a>
            ))}

          </div>
        )}

      </div>
    </section>
  );
}
