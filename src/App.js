
import React, { useEffect } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";

// Public website
import Navbar from "./components/layout/Navbar";
import Footer from "./components/layout/Footer";
import ContactLightbox from "./components/common/ContactLightbox";
import Home from "./pages/Home";
import About from "./pages/About";
import Solar from "./pages/Solar";
import ResidentialSolar from "./pages/ResidentialSolar";
import CommercialSolar from "./pages/CommercialSolar";
import UnderConstruction from "./pages/UnderConstruction";
import IndustrialSolar from "./pages/IndustrialSolar";
import PmSuryaGhar from "./pages/PmSuryaGhar";
import Projects from "./pages/Projects";
import Interiors from "./pages/Interiors";
import Contact from "./pages/Contact";
// Admin dashboard
import AdminDashboard, {
  AdminOverview,
} from "./pages/AdminDashboard";

import ThemeManager from "./admincomponents/ThemeManager";

// Homepage managers
import HomepageAdmin from "./admincomponents/Homepage/HomepageAdmin";
import HeroSectionManager from "./admincomponents/Homepage/HeroSectionManager";
import AchievementsManager from "./admincomponents/Homepage/AchievementsManager";
import AboutSectionManager from "./admincomponents/Homepage/AboutSectionManager";
import FeaturedProjectsManager from "./admincomponents/Homepage/FeaturedProjectsManager";

// About us managers
import AboutAdmin from "./admincomponents/AboutUs/AboutAdmin";
import AboutHeroManager from "./admincomponents/AboutUs/AboutHeroManager";
import BusinessFootprintManager from "./admincomponents/AboutUs/BusinessFootprintManager";
import VisionMissionManager from "./admincomponents/AboutUs/VisionMissionManager";

// Solar page managers
import SolarAdmin from "./admincomponents/Solar/SolarAdmin";
import SolarHeroManager from "./admincomponents/Solar/SolarHeroManager";
import SolarPathwaysManager from "./admincomponents/Solar/SolarPathwaysManager";

// Residential Solar managers
import ResidentialSolarManager from "./admincomponents/Solar/ResidentialSolarHeroManager";
import ResidentialFaqManager from "./admincomponents/Solar/ResidentialFaqManager";

// Commercial Solar managers
import CommercialSolarManager from "./admincomponents/Solar/CommercialSolarHeroManager";
import CommercialFaqManager from "./admincomponents/Solar/CommercialFaqManager";

// Industrial Solar managers
import IndustrialSolarManager from "./admincomponents/Solar/IndustrialSolarHeroManager";
import IndustrialFaqManager from "./admincomponents/Solar/IndustrialFaqManager";

// PM Surya Ghar managers
import PmSuryaGharHeroManager from "./admincomponents/Solar/PmSuryaGharHeroManager";
import PmSuryaGharFaqManager from "./admincomponents/Solar/PmSuryaGharFaqManager";



//Interiors managers
import InteriorsAdmin from "./admincomponents/Interiors/InteriorsAdmin";
import InteriorsHeroManager from "./admincomponents/Interiors/InteriorsHeroManager";
import Presence from "./pages/Presence";
import PresenceManager from "./admincomponents/Presence/PresenceManager";

// --------------------------------------------------
// DYNAMIC BROWSER TAB TITLES
// --------------------------------------------------

const PAGE_TITLES = {
  // Public pages

  "/": "Solar & Interior Solutions",
  "/about": "About Us",
  "/solar": "Solar Energy Solutions",
  "/solar/residential": "Residential Solar Solutions",
  "/solar/commercial": "Commercial Solar Solutions",
  "/solar/industrial": "Industrial Solar Solutions",
  "/solar/pm-surya-ghar": "PM Surya Ghar Solutions",
  "/solar/subsidy-support": "Solar Subsidy Support",

  "/interiors": "Interior Design Solutions",
  "/projects": "Our Projects",
  "/presence": "Our Presence",
  "/contact": "Contact Us",

  // Main admin dashboard
  "/admin": "Admin Dashboard",
  "/admin/theme": "Theme Manager",

  // Homepage management
  "/admin/homepage": "Homepage Manager",
  "/admin/homepage/hero": "Homepage Hero Manager",
  "/admin/homepage/achievements": "Achievements Manager",
  "/admin/homepage/about": "Homepage About Manager",
  "/admin/homepage/featured-projects": "Featured Projects Manager",

  // About page management
  "/admin/about": "About Page Manager",
  "/admin/about/hero": "About Hero Manager",
  "/admin/about/business-footprint": "Business Footprint Manager",
  "/admin/about/mission-vision": "Vision & Mission Manager",

  // Solar page management
  "/admin/solar": "Solar Manager",
  "/admin/solar/hero": "Solar Hero Manager",
  "/admin/solar/pathways": "Solar Pathways Manager",

  // Residential Solar management
  "/admin/solar/residential-hero": "Residential Solar Manager",
  "/admin/solar/residential-faqs": "Residential Solar FAQs Manager",

  // Commercial Solar management
  "/admin/solar/commercial-hero": "Commercial Solar Manager",
  "/admin/solar/commercial-faq": "Commercial Solar FAQ Manager",

  // Industrial Solar management
  "/admin/solar/industrial-hero": "Industrial Solar Manager",
  "/admin/solar/industrial-faq": "Industrial Solar FAQ Manager",

  // PM Surya Ghar management
  "/admin/solar/pm-surya-ghar": "PM Surya Ghar Manager",
  "/admin/solar/pm-surya-ghar-faq": "PM Surya Ghar FAQ Manager",
};


// Get the correct page title
const getPageTitle = (pathname) => {
  const normalizedPath = pathname.replace(/\/+$/, "") || "/";

  return PAGE_TITLES[normalizedPath] || "Explore OCTA8 SPACES";
};


// --------------------------------------------------
// SCROLL TO TOP ON EVERY PAGE NAVIGATION
// --------------------------------------------------

const ScrollToTop = () => {
  const { pathname } = useLocation();

  React.useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};


// --------------------------------------------------
// MAIN APP CONTENT
// --------------------------------------------------

const AppContent = () => {
  const location = useLocation();

  const isAdminRoute = location.pathname.startsWith("/admin");

  // Update browser tab title whenever the page changes
  useEffect(() => {
    const pageTitle = getPageTitle(location.pathname);

    document.title = `${pageTitle} | OCTA8 SPACES`;

  }, [location.pathname]);

  return (
    <div className="flex min-h-screen flex-col bg-[#FFFFFF] font-sans text-[#1B1719]">

      {/* Hide public navigation inside admin */}
      {!isAdminRoute && <Navbar />}

      <div className="flex-grow">
        <Routes>


          {/* PUBLIC ROUTES */}
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />

          {/* SOLAR SOLUTIONS ROUTES */}
          <Route path="/solar" element={<Solar />} />
          <Route path="/solar/residential" element={<ResidentialSolar />} />
          <Route path="/solar/commercial" element={<CommercialSolar />} />
          <Route path="/solar/industrial" element={<IndustrialSolar />} />
          <Route path="/solar/pm-surya-ghar" element={<PmSuryaGhar />} />
          <Route path="/solar/subsidy-support" element={<UnderConstruction />} />

          {/* OTHER PUBLIC ROUTES */}
          <Route path="/interiors" element={<Interiors />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/presence" element={<Presence />} />
          <Route path="/contact" element={<Contact />} />

          {/* ADMIN DASHBOARD */}
          <Route path="/admin" element={<AdminDashboard />}>

            <Route index element={<AdminOverview />} />

            <Route path="theme" element={<ThemeManager />} />

            {/* HOMEPAGE MANAGEMENT */}
            <Route path="homepage" element={<HomepageAdmin />}>

              <Route
                index
                element={<Navigate to="hero" replace />}
              />

              <Route
                path="hero"
                element={<HeroSectionManager />}
              />

              <Route
                path="achievements"
                element={<AchievementsManager />}
              />

              <Route
                path="about"
                element={<AboutSectionManager />}
              />

              <Route
                path="featured-projects"
                element={<FeaturedProjectsManager />}
              />
            </Route>

            {/* ABOUT PAGE MANAGEMENT */}
            <Route path="about" element={<AboutAdmin />}>

              <Route
                index
                element={<Navigate to="hero" replace />}
              />

              <Route
                path="hero"
                element={<AboutHeroManager />}
              />

              <Route
                path="business-footprint"
                element={<BusinessFootprintManager />}
              />

              <Route
                path="mission-vision"
                element={<VisionMissionManager />}
              />

            </Route>

            {/* SOLAR PAGE MANAGEMENT */}
            <Route path="solar" element={<SolarAdmin />}>

              <Route
                index
                element={<Navigate to="hero" replace />}
              />

              <Route
                path="hero"
                element={<SolarHeroManager />}
              />

              <Route
                path="pathways"
                element={<SolarPathwaysManager />}
              />

              {/* RESIDENTIAL SOLAR */}
              <Route
                path="residential-hero"
                element={<ResidentialSolarManager />}
              />

              <Route
                path="residential-faqs"
                element={<ResidentialFaqManager />}
              />

              {/* COMMERCIAL SOLAR */}
              <Route
                path="commercial-hero"
                element={<CommercialSolarManager />}
              />

              <Route
                path="commercial-faq"
                element={<CommercialFaqManager />}
              />

              {/* INDUSTRIAL SOLAR */}
              <Route
                path="industrial-hero"
                element={<IndustrialSolarManager />}
              />

              <Route
                path="industrial-faq"
                element={<IndustrialFaqManager />}
              />

              {/* PM SURYA GHAR */}
              <Route
                path="pm-surya-ghar"
                element={<PmSuryaGharHeroManager />}
              />

              <Route
                path="pm-surya-ghar-faq"
                element={<PmSuryaGharFaqManager />}
              />

            </Route>
            {/* INTERIORS PAGE MANAGEMENT */}
            <Route path="interiors" element={<InteriorsAdmin />}>

              <Route
                index
                element={<Navigate to="hero" replace />}
              />

              <Route
                path="hero"
                element={<InteriorsHeroManager />}
              />

            </Route>
            {/* PRESENCE PAGE MANAGEMENT */}
            <Route path="presence" element={<PresenceManager />} />
            {/* UNKNOWN ADMIN URLS */}
            <Route
              path="*"
              element={<Navigate to="/admin" replace />}
            />


          </Route>

          {/* ALL UNKNOWN PUBLIC URLS */}
          <Route
            path="*"
            element={<UnderConstruction />}
          />

        </Routes>
      </div>

      {/* Public footer */}
      {!isAdminRoute && <Footer />}
<ContactLightbox />
    </div>
  );
};


// --------------------------------------------------
// APP ROOT
// --------------------------------------------------

const App = () => {

  // Logo preloader handling
  useEffect(() => {
    const preloader = document.getElementById("site-preloader");

    if (!preloader) return undefined;

    // Give the first React frame time to render
    const hideTimer = window.setTimeout(() => {
      preloader.classList.add("is-hidden");

      const removeTimer = window.setTimeout(() => {
        preloader.remove();
      }, 700);

      preloader.dataset.removeTimer = String(removeTimer);

    }, 450);

    return () => {
      window.clearTimeout(hideTimer);

      if (preloader.dataset.removeTimer) {
        window.clearTimeout(Number(preloader.dataset.removeTimer));
      }
    };

  }, []);

  return (
    <BrowserRouter>
      <ScrollToTop />
      <AppContent />
    </BrowserRouter>
  );
};

export default App;
