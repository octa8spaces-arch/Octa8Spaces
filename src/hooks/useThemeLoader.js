import { useEffect } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../firebase/firebase";
import {
  DEFAULT_THEME,
  applyThemeToDocument,
} from "../utils/themeUtils";

const CACHE_KEY = "octa8_site_theme";

export const useThemeLoader = () => {
  useEffect(() => {
    let mounted = true;

    // 1. Apply cached theme immediately to prevent color flash
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) {
        applyThemeToDocument(JSON.parse(cached));
      } else {
        applyThemeToDocument(DEFAULT_THEME);
      }
    } catch {
      applyThemeToDocument(DEFAULT_THEME);
    }

    // 2. Fetch latest theme from Firestore
    const fetchTheme = async () => {
      try {
        const snap = await getDoc(doc(db, "siteSettings", "theme"));
        if (!mounted || !snap.exists()) return;

        const data = snap.data();
        const theme = {
          charcoal: data.charcoal || DEFAULT_THEME.charcoal,
          gold: data.gold || DEFAULT_THEME.gold,
          red: data.red || DEFAULT_THEME.red,
          offwhite: data.offwhite || DEFAULT_THEME.offwhite,
          white: data.white || DEFAULT_THEME.white,
          muted: data.muted || DEFAULT_THEME.muted,
          border: data.border || DEFAULT_THEME.border,
        };

        applyThemeToDocument(theme);
        localStorage.setItem(CACHE_KEY, JSON.stringify(theme));
      } catch (err) {
        console.error("Failed to load site theme:", err);
      }
    };

    fetchTheme();

    return () => {
      mounted = false;
    };
  }, []);
};