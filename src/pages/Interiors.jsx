import React from "react";
import InteriorsHeroSection from "../components/interiors/InteriorsHeroSection";
import InteriorsSolutionsSection from "../components/interiors/InteriorSolutionsSection";
const Interiors = () => {
  return (
    <main className="min-h-screen bg-brand-offwhite">
      {/* 01. Interiors Hero - built first; future sections will follow below */}
      <InteriorsHeroSection />
      <InteriorsSolutionsSection />
    </main>
  );
};

export default Interiors;
