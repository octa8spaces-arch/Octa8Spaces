import React, { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { LoaderCircle } from "lucide-react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import {
  doc,
  getDoc,
} from "firebase/firestore";
import { auth, db } from "../firebase/firebase";
import AdminLogin from "../components/admin/AdminLogin";
import AdminSidebar from "../components/admin/AdminSidebar";
import AdminHeader from "../components/admin/AdminHeader";

export { AdminOverview } from "../components/admin/AdminOverview";

const AdminDashboard = () => {
  const [adminUser, setAdminUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [loginLoading, setLoginLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  useEffect(() => {
    let mounted = true;

    const unsubscribe = onAuthStateChanged(
      auth,
      async (user) => {
        if (!mounted) return;

        if (!user) {
          setAdminUser(null);
          setAuthLoading(false);
          return;
        }

        setAuthLoading(true);

        try {
          const adminRef = doc(
            db,
            "adminUsers",
            user.uid
          );

          const adminSnapshot = await getDoc(adminRef);

          if (!mounted) return;

          const adminData = adminSnapshot.exists()
            ? adminSnapshot.data()
            : null;

          // Both Main Admin and normal Admin are allowed.
          const isAuthorised =
            adminData &&
            ["admin", "superadmin"].includes(adminData.role);

          if (!isAuthorised) {
            setAdminUser(null);

            setAuthError(
              "This account does not have administrator access."
            );

            await signOut(auth);
            return;
          }

          // Store authenticated user and their role.
          setAdminUser({
            ...user,
            role: adminData.role,
          });

          setAuthError("");
        } catch (error) {
          console.error(
            "Administrator verification failed:",
            error
          );

          if (!mounted) return;

          setAdminUser(null);

          setAuthError(
            "Unable to verify administrator access. Please check Firebase permissions."
          );

          await signOut(auth);
        } finally {
          if (mounted) {
            setAuthLoading(false);
          }
        }
      }
    );

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  // --------------------------------------------------
  // ADMIN LOGIN
  // --------------------------------------------------

  const handleLogin = async (email, password) => {
    setLoginLoading(true);
    setAuthError("");

    try {
      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );
    } catch (error) {
      console.error("Admin login failed:", error);

      const errorMessage =
        error.code === "auth/invalid-credential"
          ? "Incorrect email or password."
          : error.code === "auth/too-many-requests"
            ? "Too many login attempts. Please try again later."
            : "Login failed. Please check your credentials.";

      setAuthError(errorMessage);
    } finally {
      setLoginLoading(false);
    }
  };

  // --------------------------------------------------
  // ADMIN LOGOUT
  // --------------------------------------------------

  const handleLogout = async () => {
    try {
      await signOut(auth);

      setAdminUser(null);
      setAuthError("");
    } catch (error) {
      console.error("Logout failed:", error);

      setAuthError("Unable to sign out. Please try again.");
    }
  };

  // --------------------------------------------------
  // AUTHENTICATION LOADING SCREEN
  // --------------------------------------------------

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand-offwhite">
        <div className="flex items-center gap-3 text-brand-charcoal">
          <LoaderCircle
            size={22}
            className="animate-spin text-brand-gold"
          />

          <span className="text-sm font-medium">
            Verifying administrator access...
          </span>
        </div>
      </div>
    );
  }

  // --------------------------------------------------
  // SHOW LOGIN IF USER IS NOT AN ADMIN
  // --------------------------------------------------

  if (!adminUser) {
    return (
      <AdminLogin
        error={authError}
        onLogin={handleLogin}
        loading={loginLoading}
      />
    );
  }

  // --------------------------------------------------
  // ADMIN DASHBOARD LAYOUT
  // --------------------------------------------------

  const isMainAdmin = adminUser.role === "superadmin";

  return (
    <div className="min-h-screen bg-brand-offwhite lg:flex">

      {/* SIDEBAR */}
      <AdminSidebar
        adminUser={adminUser}
        isMainAdmin={isMainAdmin}
        onLogout={handleLogout}
      />

      {/* MAIN CONTENT */}
      <div className="min-w-0 flex-1">

        {/* TOP HEADER */}
        <AdminHeader />

        {/* ROUTED PAGE CONTENT */}
        <main className="p-5 sm:p-8 lg:p-10">
          <div className="mx-auto max-w-[1500px]">
            <Outlet />
          </div>
        </main>

      </div>
    </div>
  );
};

export default AdminDashboard;