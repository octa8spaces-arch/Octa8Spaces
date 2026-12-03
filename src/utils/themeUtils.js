export const DEFAULT_THEME = {
  charcoal: "#1B1719",
  gold: "#CB8E35",
  red: "#E6131A",
  offwhite: "#F7F6F3",
  white: "#FFFFFF",
  muted: "#71696A",
  border: "#E8E1DA",
};

const CSS_VAR_MAP = {
  charcoal: "--brand-charcoal",
  gold: "--brand-gold",
  red: "--brand-red",
  offwhite: "--brand-offwhite",
  white: "--neutral-white",
  muted: "--neutral-muted",
  border: "--neutral-border",
};

export const isValidHex = (hex) => /^#[0-9A-Fa-f]{6}$/.test(hex);

export const hexToRgbChannels = (hex) => {
  if (!isValidHex(hex)) return null;
  const clean = hex.slice(1);
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `${r} ${g} ${b}`;
};

export const applyThemeToDocument = (theme = {}) => {
  const merged = { ...DEFAULT_THEME, ...theme };
  const root = document.documentElement;

  Object.entries(CSS_VAR_MAP).forEach(([key, cssVar]) => {
    const rgb = hexToRgbChannels(merged[key]);
    if (rgb) {
      root.style.setProperty(cssVar, rgb);
    }
  });
};