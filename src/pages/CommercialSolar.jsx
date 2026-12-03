import React, { lazy, Suspense, useEffect, useRef, useState } from "react";

import CommercialSolarHeroSection from "../components/solar/commercial/CommercialSolarHeroSection";

const CommercialRoiCalculatorSection = lazy(() =>
  import("../components/solar/commercial/CommercialRoiCalculatorSection")
);

const CommercialModelsSectorsSection = lazy(() =>
  import("../components/solar/commercial/CommercialModelsSectorsSection")
);

const CommercialExecutionFaqSection = lazy(() =>
  import("../components/solar/commercial/CommercialExecutionFaqSection")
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

const CommercialSolar = () => {
  return (
    <main className="min-h-screen bg-brand-offwhite">
      {/* 01. Commercial Solar Hero */}
      <CommercialSolarHeroSection />

      {/* 02. Commercial ROI, Accelerated Depreciation & Payback Estimator */}
      <LazySection minHeight="560px" background="bg-neutral-white">
        <CommercialRoiCalculatorSection />
      </LazySection>

      {/* 03. Auto-Cycling CAPEX vs OPEX & Commercial Sectors */}
      <LazySection minHeight="620px" background="bg-brand-offwhite">
        <CommercialModelsSectorsSection />
      </LazySection>

      {/* 04. Zero-Disruption Execution, Compliance & Commercial FAQs */}
      <LazySection minHeight="520px" background="bg-neutral-white">
        <CommercialExecutionFaqSection />
      </LazySection>
    </main>
  );
};

export default CommercialSolar;