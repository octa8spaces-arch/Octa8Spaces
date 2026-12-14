
import React from "react";

const interiorSolutions = [
  {
    number: "01",
    title: "Residential Interiors",
    description:
      "Beautifully planned interiors for apartments, villas, and modern homes. Designed around your lifestyle, comfort, and everyday needs.",
    image:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=85",
    alt: "Modern residential living room interior",
  },
  {
    number: "02",
    title: "Modular Kitchen Solutions",
    description:
      "Functional and stylish kitchens with smart storage, efficient layouts, and finishes that bring your dream kitchen to life.",
    image:
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=85",
    alt: "Contemporary kitchen interior",
  },
  {
    number: "03",
    title: "Bedroom & Wardrobe Designs",
    description:
      "Create a personal retreat with thoughtfully designed bedrooms, customized wardrobes, and intelligent storage solutions.",
    image:
      "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1200&q=85",
    alt: "Elegant bedroom interior design",
  },
  {
    number: "04",
    title: "Living Room Interiors",
    description:
      "Make every gathering memorable with welcoming living spaces, stylish TV units, comfortable furniture, and elegant detailing.",
    image:
      "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85",
    alt: "Modern living room interior",
  },
  {
    number: "05",
    title: "Bathroom Interiors",
    description:
      "Transform everyday routines with refined bathroom designs, modern fittings, premium finishes, and practical layouts.",
    image:
      "https://images.unsplash.com/photo-1620626011761-996317b8d101?auto=format&fit=crop&w=1200&q=85",
    alt: "Contemporary bathroom design",
  },
  {
    number: "06",
    title: "Commercial Interiors",
    description:
      "Thoughtfully designed offices, retail spaces, and business environments that balance professional appeal and functionality.",
    image:
      "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1200&q=85",
    alt: "Modern commercial office interior",
  },
];

export default function InteriorSolutionsSection() {
  return (
    <section
      id="interior-solutions"
      className="bg-[#F7F6F3] py-20 md:py-28"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* Section Heading */}
        <div className="mb-12 flex flex-col gap-6 md:mb-16 md:flex-row md:items-end md:justify-between">
          <div className="max-w-3xl">
            <span className="mb-4 inline-block text-sm font-semibold uppercase tracking-[0.2em] text-[#CB8E35]">
              Interior Solutions
            </span>

            <h2 className="text-3xl font-semibold leading-tight text-[#1B1719] sm:text-4xl lg:text-5xl">
              Thoughtfully Designed Spaces
              <br className="hidden sm:block" /> for Every Lifestyle
            </h2>

            <p className="mt-5 max-w-2xl text-base leading-7 text-gray-600 md:text-lg">
              At Octa8 Spaces, we transform ordinary spaces into thoughtfully
              designed interiors that reflect your lifestyle, personality, and
              functional needs. From individual rooms to complete home
              interiors, we bring comfort, aesthetics, and functionality
              together.
            </p>
          </div>

          <a
            href="/contact"
            className="inline-flex w-fit items-center gap-3 border-b border-[#CB8E35] pb-2 text-sm font-semibold text-[#1B1719] transition-colors hover:text-[#CB8E35]"
          >
            Discuss Your Interior Project
            <span className="text-lg">↗</span>
          </a>
        </div>

        {/* Solution Cards */}
        <div className="grid grid-cols-1 gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {interiorSolutions.map((solution) => (
            <article
              key={solution.number}
              className="group flex flex-col"
            >
              {/* Image */}
              <div className="relative overflow-hidden bg-gray-200">
                <img
                  src={solution.image}
                  alt={solution.alt}
                  loading="lazy"
                  className="h-64 w-full object-cover transition-transform duration-700 group-hover:scale-105 sm:h-72 lg:h-80"
                />

                <span className="absolute left-4 top-4 bg-[#1B1719]/80 px-3 py-2 text-xs font-medium tracking-wider text-white">
                  {solution.number}
                </span>
              </div>

              {/* Content */}
              <div className="flex flex-1 flex-col pt-6">
                <h3 className="text-xl font-semibold text-[#1B1719] transition-colors group-hover:text-[#CB8E35] md:text-2xl">
                  {solution.title}
                </h3>

                <p className="mt-3 flex-1 text-sm leading-7 text-gray-600 md:text-base">
                  {solution.description}
                </p>

                <a
                  href="/contact"
                  className="mt-5 inline-flex w-fit items-center gap-2 text-sm font-semibold text-[#1B1719] transition-colors hover:text-[#CB8E35]"
                >
                  Enquire Now
                  <span className="transition-transform duration-300 group-hover:translate-x-1">
                    →
                  </span>
                </a>
              </div>
            </article>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="mt-16 flex flex-col items-start justify-between gap-6 border-t border-[#1B1719]/10 pt-8 sm:flex-row sm:items-center">
          <p className="max-w-xl text-base text-gray-600">
            Looking for a complete interior solution tailored to your home or
            business?
          </p>

          <a
            href="/contact"
            className="inline-flex items-center justify-center gap-3 bg-[#1B1719] px-7 py-4 text-sm font-semibold text-white transition-colors hover:bg-[#CB8E35]"
          >
            Get a Free Consultation
            <span className="text-lg">↗</span>
          </a>
        </div>
      </div>
    </section>
  );
}
