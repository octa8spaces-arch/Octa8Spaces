import React, { lazy, Suspense, useEffect, useRef, useState } from "react";

import IndustrialSolarHeroSection from "../components/solar/industrial/IndustrialSolarHeroSection";
const IndustrialCapacityEstimatorSection = lazy(() =>
  import("../components/solar/industrial/IndustrialCapacityEstimatorSection")
);
const IndustrialEngineeringArchitecturesSection = lazy(() =>
  import("../components/solar/industrial/IndustrialEngineeringArchitecturesSection")
);
const IndustrialComplianceFaqSection = lazy(() =>
  import("../components/solar/industrial/IndustrialComplianceFaqSection")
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

const IndustrialSolar = () => {
  return (
    <main className="min-h-screen bg-brand-offwhite">
      {/* 01. Industrial Solar Hero */}
      <IndustrialSolarHeroSection />
      <LazySection minHeight="560px" background="bg-neutral-white">
        <IndustrialCapacityEstimatorSection />
      </LazySection>
      <LazySection minHeight="620px" background="bg-brand-offwhite">
        <IndustrialEngineeringArchitecturesSection />
      </LazySection>
            <LazySection minHeight="520px" background="bg-neutral-white">
        <IndustrialComplianceFaqSection />
      </LazySection>
    </main>
  );
};

export default IndustrialSolar;