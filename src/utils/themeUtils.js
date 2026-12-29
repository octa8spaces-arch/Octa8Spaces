export const DEFAULT_THEME = {
  charcoal: "#1B1719",
  gold: "#CB8E35",
  red: "#E6131A",
  offwhite: "#F7F6F3",
  white: "#FFFFFF",
  muted: "#71696A",
  border: "#E8E1DA",
};

export const THEME_CACHE_KEY = "octa8_site_theme";

const CSS_VAR_MAP = {
  charcoal: "--brand-charcoal",
  gold: "--brand-gold",
  red: "--brand-red",
  offwhite: "--brand-offwhite",
  white: "--neutral-white",
  muted: "--neutral-muted",
  border: "--neutral-border",
};

export const isValidHex = (value) =>
  typeof value === "string" && /^#[0-9A-Fa-f]{6}$/.test(value.trim());

export const normalizeTheme = (source = {}) => {
  return Object.keys(DEFAULT_THEME).reduce((result, key) => {
    const candidate = source?.[key];
    result[key] = isValidHex(candidate)
      ? candidate.trim().toUpperCase()
      : DEFAULT_THEME[key];
    return result;
  }, {});
};

export const hexToRgbChannels = (hex) => {
  if (!isValidHex(hex)) return null;

  const clean = hex.slice(1);
  const red = parseInt(clean.slice(0, 2), 16);
  const green = parseInt(clean.slice(2, 4), 16);
  const blue = parseInt(clean.slice(4, 6), 16);

  return `${red} ${green} ${blue}`;
};

export const readCachedTheme = () => {
  if (typeof window === "undefined") return null;

  try {
    const cached = window.localStorage.getItem(THEME_CACHE_KEY);
    if (!cached) return null;
    return normalizeTheme(JSON.parse(cached));
  } catch (error) {
    console.warn("Saved OCTA8 theme cache could not be read:", error);
    return null;
  }
};

export const writeCachedTheme = (theme) => {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(
      THEME_CACHE_KEY,
      JSON.stringify(normalizeTheme(theme))
    );
  } catch (error) {
    console.warn("Saved OCTA8 theme cache could not be updated:", error);
  }
};

export const applyThemeToDocument = (theme = DEFAULT_THEME) => {
  if (typeof document === "undefined") return;

  const merged = normalizeTheme(theme);
  const root = document.documentElement;

  Object.entries(CSS_VAR_MAP).forEach(([key, cssVariable]) => {
    const channels = hexToRgbChannels(merged[key]);
    if (channels) root.style.setProperty(cssVariable, channels);
  });

  // Keep the older global variable names working for any existing CSS.
  root.style.setProperty("--text-muted", "rgb(var(--neutral-muted))");
  root.style.setProperty("--border-color", "rgb(var(--neutral-border))");
  root.dataset.themeLoaded = "true";
};
