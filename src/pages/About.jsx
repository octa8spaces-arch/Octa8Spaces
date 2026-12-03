
import React, { lazy, Suspense, useEffect, useRef, useState } from "react";

// About Hero loads immediately
import AboutHeroSection from "../components/about/AboutHeroSection";

// Lazy-loaded sections
const CompanyStorySection = lazy(() =>
  import("../components/about/CompanyStorySection")
);

const BusinessPhilosophySection = lazy(() =>
  import("../components/about/BusinessFootprintSection")
);

const VisionCollaborationSection = lazy(() =>
  import("../components/about/VisionCollaborationSection")
);

// Progressive section loading
const LazySection = ({
  children,
  minHeight = "450px",
  background = "bg-[#F7F6F3]",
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

const About = () => {
  return (
    <main className="min-h-screen bg-white">
      {/* 01. About Hero - loads immediately */}
      <AboutHeroSection />

      {/* 02. Company Story - progressive loading */}
      <LazySection minHeight="450px">
        <CompanyStorySection />
      </LazySection>

      {/* 03. Business Philosophy & Footprint */}
      <LazySection minHeight="500px">
        <BusinessPhilosophySection />
      </LazySection>

      {/* 04. Vision & Collaboration */}
      <LazySection minHeight="500px">
        <VisionCollaborationSection />
      </LazySection>
    </main>
  );
};

export default About;
