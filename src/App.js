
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
import UnderConstruction from "./pages/UnderConstruction";

// Admin dashboard
import AdminDashboard, {
  AdminOverview,
} from "./pages/AdminDashboard";

// Homepage managers
import HomepageAdmin from "./admincomponents/Homepage/HomepageAdmin";
import HeroSectionManager from "./admincomponents/Homepage/HeroSectionManager";
import AchievementsManager from "./admincomponents/Homepage/AchievementsManager";
import AboutSectionManager from "./admincomponents/Homepage/AboutSectionManager";
import FeaturedProjectsManager from "./admincomponents/Homepage/FeaturedProjectsManager";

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
    <div className="flex min-h-screen flex-col">

      {/* Hide public navigation inside admin */}
      {!isAdminRoute && <Navbar />}

      <main className="flex-grow">
        <Routes>

          {/* PUBLIC HOMEPAGE */}
          <Route path="/" element={<Home />} />

          {/* ADMIN DASHBOARD */}
          <Route path="/admin" element={<AdminDashboard />}>

            <Route index element={<AdminOverview />} />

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
      </main>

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
