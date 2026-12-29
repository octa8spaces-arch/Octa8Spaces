import React, { lazy, Suspense, useEffect, useRef, useState } from "react";

import Hero from "../components/home/HeroSection";

// Lazy-loaded homepage sections
const AchievementsSection = lazy(() =>
  import("../components/home/AchievementsSection")
);

const AboutSection = lazy(() =>
  import("../components/home/AboutSection")
);

const SolarSolutionsSection = lazy(() =>
  import("../components/home/SolarSolutionsSection")
);

const WhyChooseUsSection = lazy(() =>
  import("../components/home/WhyChooseUsSection")
);

const FeaturedProjectsSection = lazy(() =>
  import("../components/home/FeaturedProjectsSection")
);

const YouTubeShowcaseSection = lazy(() =>
  import("../components/home/YouTubeShowcaseSection")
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

    // Fallback for browsers without IntersectionObserver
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
        // Prepare upcoming sections before the visitor reaches them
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

const Home = () => {
  return (
    <main className="min-h-screen bg-white">
      {/* 01. Hero - loads immediately */}
      <Hero />

      {/* 02. Achievements */}
      <LazySection minHeight="400px" background="bg-white">
        <AchievementsSection />
      </LazySection>

      {/* 03. About OCTA8 SPACES */}
      <LazySection minHeight="550px" background="bg-[#F7F6F3]">
        <AboutSection />
      </LazySection>
      
      {/* 04. YouTube videos from the Our Presence manager */}
      <LazySection minHeight="850px" background="bg-[#1B1719]">
        <YouTubeShowcaseSection />
      </LazySection>
      
      {/* 05. Featured Projects */}
      <LazySection minHeight="750px" background="bg-[#1B1719]">
        <FeaturedProjectsSection />
      </LazySection>

      {/* 06. Solar Solutions */}
      <LazySection minHeight="600px" background="bg-[#F7F6F3]">
        <SolarSolutionsSection />
      </LazySection>

      {/* 07. Why Choose OCTA8 SPACES */}
      <LazySection minHeight="750px" background="bg-[#1B1719]">
        <WhyChooseUsSection />
      </LazySection>
    </main>
  );
};

export default Home;
