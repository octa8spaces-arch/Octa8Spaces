import React, { lazy, Suspense, useEffect, useRef, useState } from "react";

import AboutHeroSection from "../components/about/AboutHeroSection";
import CompanyStorySection from "../components/about/CompanyStorySection";
import BusinessPhilosophySection from "../components/about/BusinessFootprintSection";
import VisionCollaborationSection from "../components/about/VisionCollaborationSection";
// Lazy-loaded About Us sections (add upcoming sections here as we build them)


// Progressive section loading (matches Home.jsx)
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
      <CompanyStorySection />
      <BusinessPhilosophySection />
      <VisionCollaborationSection/>

      {/* 02. Mission, Vision & Core Values - ready for next section */}
      {/*
      <LazySection minHeight="450px" background="bg-[#F7F6F3]">
        <MissionVisionSection />
      </LazySection>
      */}
    </main>
  );
};

export default About;