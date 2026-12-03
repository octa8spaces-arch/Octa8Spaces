import React, { lazy, Suspense, useEffect, useRef, useState } from "react";

const SolarPathwaysSection = lazy(() =>
  import("../components/solar/SolarPathwaysSection")
);
const SolarHeroSection = lazy(() =>
  import("../components/solar/SolarOverviewHero")
);
const SolarProcessSection = lazy(() =>
    import("../components/solar/SolarProcessSection")
);


// Progressive section loading (matches Home.jsx and About.jsx)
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

const Solar = () => {
  return (
    <main className="min-h-screen bg-brand-offwhite">
      {/* 01. Solar Hero - loads immediately */}
      <LazySection minHeight="480px" background="bg-brand-charcoal">
      <SolarHeroSection />
      </LazySection>

      {/* 02. Solar Pathways (Residential, Commercial, Industrial) */}
      
      <LazySection minHeight="560px" background="bg-neutral-white">
        <SolarPathwaysSection />
      </LazySection>

      {/* 03. Solar Process Section */}

      <LazySection minHeight="560px" background="bg-neutral-white">
        <SolarProcessSection />
      </LazySection> 
    </main>
  );
};

export default Solar;