import React from "react";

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
import Home from "./pages/Home";
import About from "./pages/About";
import Solar from "./pages/Solar";
import ResidentialSolar from "./pages/ResidentialSolar";
import CommercialSolar from "./pages/CommercialSolar";
import UnderConstruction from "./pages/UnderConstruction";
import IndustrialSolar from "./pages/IndustrialSolar";
import PmSuryaGhar from "./pages/PmSuryaGhar";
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
//ResidentialSolarManager 
import ResidentialSolarManager from "./admincomponents/Solar/ResidentialSolarHeroManager";
import ResidentialFaqManager from "./admincomponents/Solar/ResidentialFaqManager";
//CommercialSolarManager
import CommercialSolarManager from "./admincomponents/Solar/CommercialSolarHeroManager";
import CommercialFaqManager from "./admincomponents/Solar/CommercialFaqManager";
//IndustrialSolarManager
import IndustrialSolarManager from "./admincomponents/Solar/IndustrialSolarHeroManager";
import IndustrialFaqManager from "./admincomponents/Solar/IndustrialFaqManager";
//PmSuryaGharManager
import PmSuryaGharHeroManager from "./admincomponents/Solar/PmSuryaGharHeroManager";
import PmSuryaGharFaqManager from "./admincomponents/Solar/PmSuryaGharFaqManager";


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

  return (
    <div className="flex min-h-screen flex-col bg-[#FFFFFF] font-sans text-[#1B1719]">

      {/* Hide public navigation inside admin */}
      {!isAdminRoute && <Navbar />}

      <div className="flex-grow">
        <Routes>

          {/* PUBLIC ROUTES */}
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />

          {/* SOLAR SOLUTIONS ROUTES (ready to swap for dedicated pages) */}
          <Route path="/solar" element={<Solar />} />
          <Route path="/solar/residential" element={<ResidentialSolar />} />
          <Route path="/solar/commercial" element={<CommercialSolar/>} />
          <Route path="/solar/industrial" element={<IndustrialSolar />} />
          <Route path="/solar/pm-surya-ghar" element={<PmSuryaGhar />} />
          <Route path="/solar/subsidy-support" element={<UnderConstruction />} />
          {/* OTHER PUBLIC ROUTES (ready to swap for dedicated pages) */}
          <Route path="/interiors" element={<UnderConstruction />} />
          <Route path="/projects" element={<UnderConstruction />} />
          <Route path="/presence" element={<UnderConstruction />} />
          <Route path="/contact" element={<UnderConstruction />} />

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

              {/* HERO */}
              <Route
                path="hero"
                element={<HeroSectionManager />}
              />

              {/* ACHIEVEMENTS */}
              <Route
                path="achievements"
                element={<AchievementsManager />}
              />

              {/* ABOUT */}
              <Route
                path="about"
                element={<AboutSectionManager />}
              />

              {/* FEATURED PROJECTS */}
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

              {/* ABOUT HERO */}
              <Route
                path="hero"
                element={<AboutHeroManager />}
              />
              {/*Business Footprint */}
              <Route
                path="business-footprint"
                element={<BusinessFootprintManager />}
              />
              {/* Mission & Vision */}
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

              {/* SOLAR HERO */}
              <Route
                path="hero"
                element={<SolarHeroManager />}
              />
              {/* SOLAR PATHWAYS */}
              <Route
                path="pathways"
                element={<SolarPathwaysManager />}
              />
              {/* RESIDENTIAL SOLAR HERO */}
              <Route
                path="residential-hero"
                element={<ResidentialSolarManager />}
              />
              {/*Residential Faq*/}
              <Route
                path="residential-faqs"
                element={<ResidentialFaqManager />}
              />
              {/*Commercial Solar Hero */}
              <Route
                path="commercial-hero"
                element={<CommercialSolarManager />}
              />
              {/*Commercial ROI */}
              <Route
                path="commercial-faq"
                element={<CommercialFaqManager />}
              />
              {/*Industrial Solar Hero */}
              <Route
                path="industrial-hero"
                element={<IndustrialSolarManager />}
              />
              {/*Industrial ROI */}
              <Route
                path="industrial-faq"
                element={<IndustrialFaqManager />}
              />
              {/*PM Surya Ghar */}
              <Route
                path="pm-surya-ghar"
                element={<PmSuryaGharHeroManager />}
              />
              {/*PM Surya Ghar Faq */}
              <Route
                path="pm-surya-ghar-faq"
                element={<PmSuryaGharFaqManager />}
              />
            </Route>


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

    </div>
  );
};

// --------------------------------------------------
// APP ROOT
// --------------------------------------------------

const App = () => {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <AppContent />
    </BrowserRouter>
  );
};

export default App;