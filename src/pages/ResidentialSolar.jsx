import React, { lazy, Suspense, useEffect, useRef, useState } from "react";

import ResidentialSolarHeroSection from "../components/solar/residential/ResidentialSolarHeroSection";
const ResidentialSolarCalculatorSection = lazy(() =>
  import("../components/solar/residential/ResidentialSolarCalculatorSection")
);
const ResidentialSystemTypesSection = lazy(() =>
  import("../components/solar/residential/ResidentialSystemTypesSection")
);
const ResidentialJourneyFaqSection = lazy(() =>
  import("../components/solar/residential/ResidentialJourneyFaqSection")
);


const LazySection = ({
  children,
  minHeight = "450px",
  background = "bg-brand-offwhite",
}) => {
  const [shouldLoad, setShouldLoad] = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    const element = sectionRef.current;

    if (!element || shouldLoad) return;

    if (!("IntersectionObserver" in window)) {
      setShouldLoad(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShouldLoad(true);
          observer.disconnect();
        }
      },
      {
        rootMargin: "600px 0px",
        threshold: 0,
      }
    );

    observer.observe(element);

    return () => observer.disconnect();
  }, [shouldLoad]);

  return (
    <div
      ref={sectionRef}
      style={!shouldLoad ? { minHeight } : undefined}
      className="w-full"
    >
      {shouldLoad ? (
        <Suspense
          fallback={
            <div
              className={`w-full ${background}`}
              style={{ minHeight }}
              aria-hidden="true"
            />
          }
        >
          {children}
        </Suspense>
      ) : (
        <div
          className={`w-full ${background}`}
          style={{ minHeight }}
          aria-hidden="true"
        />
      )}
    </div>
  );
};

const ResidentialSolar = () => {
  return (
    <main className="min-h-screen bg-brand-offwhite">
      {/* 01. Residential Solar Hero */}
      <ResidentialSolarHeroSection />
      <LazySection minHeight="560px" background="bg-neutral-white">
        <ResidentialSolarCalculatorSection />
      </LazySection>
      <LazySection minHeight="560px" background="bg-brand-offwhite">
        <ResidentialSystemTypesSection />
      </LazySection>
      <LazySection minHeight="520px" background="bg-neutral-white">
        <ResidentialJourneyFaqSection />
      </LazySection>
    </main>
  );
};

export default ResidentialSolar;