import React from "react";
import ReactDOM from "react-dom/client";
import { doc, getDoc } from "firebase/firestore";
import "./index.css";
import App from "./App";
import reportWebVitals from "./reportWebVitals";
import { db } from "./firebase/firebase";
import {
  DEFAULT_THEME,
  applyThemeToDocument,
  normalizeTheme,
  readCachedTheme,
  writeCachedTheme,
} from "./utils/themeUtils";

// Apply the last saved palette immediately, then refresh it from Firestore.
// This makes the selected theme available on every public and admin page.
const cachedTheme = readCachedTheme();
if (cachedTheme) applyThemeToDocument(cachedTheme);

getDoc(doc(db, "siteSettings", "theme"))
  .then((snapshot) => {
    const savedTheme = snapshot.exists()
      ? normalizeTheme(snapshot.data())
      : DEFAULT_THEME;

    applyThemeToDocument(savedTheme);
    writeCachedTheme(savedTheme);
  })
  .catch((error) => {
    console.warn(
      "OCTA8 theme could not be refreshed from Firestore. Using the locally saved palette when available.",
      error
    );

    if (!cachedTheme) applyThemeToDocument(DEFAULT_THEME);
  });

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

reportWebVitals();
