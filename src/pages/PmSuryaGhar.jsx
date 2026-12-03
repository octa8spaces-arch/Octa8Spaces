import React, { lazy, Suspense, useEffect, useRef, useState } from "react";

import PmSuryaGharHeroSection from "../components/solar/pmsuryaghar/PmSuryaGharHeroSection";
const PmSuryaGharSubsidySection = lazy(() =>
  import("../components/solar/pmsuryaghar/PmSuryaGharSubsidySection")
);
const PmSuryaGharProcessSection = lazy(() =>
  import("../components/solar/pmsuryaghar/PmSuryaGharProcessSection")
);
const PmSuryaGharFaqSection = lazy(() =>
  import("../components/solar/pmsuryaghar/PmSuryaGharFaqSection")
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

const PmSuryaGhar = () => {
  return (
    <main className="min-h-screen bg-brand-offwhite">
      {/* 01. PM Surya Ghar Hero */}
      <PmSuryaGharHeroSection />
      <LazySection minHeight="560px" background="bg-neutral-white">
        <PmSuryaGharSubsidySection />
      </LazySection>
      <LazySection minHeight="600px" background="bg-brand-offwhite">
        <PmSuryaGharProcessSection />
      </LazySection>
      <LazySection minHeight="520px" background="bg-neutral-white">
        <PmSuryaGharFaqSection />
      </LazySection>

    </main>
  );
};

export default PmSuryaGhar;