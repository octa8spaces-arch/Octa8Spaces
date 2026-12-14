// src/utils/heroMedia.js

/**
 * Extracts the file ID from any Google Drive or googleusercontent URL.
 */
export const extractGoogleDriveId = (sourceUrl = "") => {
  if (!sourceUrl || typeof sourceUrl !== "string") return "";

  const trimmed = sourceUrl.trim();

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase();

    const isGoogleHost =
      host === "drive.google.com" ||
      host === "www.drive.google.com" ||
      host === "docs.google.com" ||
      host === "drive.usercontent.google.com" ||
      host.endsWith(".googleusercontent.com");

    if (!isGoogleHost) return "";

    const rawId =
      parsed.searchParams.get("id") ||
      parsed.pathname.match(/\/file\/d\/([^/]+)/)?.[1] ||
      parsed.pathname.match(/\/d\/([^/]+)/)?.[1] ||
      "";

    // Strip size/format modifiers like "=s0" or "=w1920" from lh3 URLs
    return rawId.split("=")[0].trim();
  } catch {
    return "";
  }
};

// Alias so imports using either name work cleanly
export const extractGoogleDriveFileId = extractGoogleDriveId;

export const isGoogleDriveUrl = (sourceUrl = "") =>
  Boolean(extractGoogleDriveId(sourceUrl));

/**
 * Normalizes slide media type from Firestore fields.
 */
export const getSlideMediaType = (slide = {}) => {
  const declaredType = String(slide.mediaType || slide.type || "")
    .trim()
    .toLowerCase();

  if (declaredType === "video") return "video";
  if (declaredType === "gif") return "gif";
  if (declaredType === "image") return "image";

  const source = slide.mediaUrl || slide.url || slide.imageUrl || "";
  if (/\.gif(?:$|[?#])/i.test(source)) return "gif";
  if (/\.(mp4|webm|mov|m4v)(?:$|[?#])/i.test(source)) return "video";
  return "image";
};

/**
 * Returns playable primary, fallback, and embed URLs for Google Drive,
 * Cloudinary, or any direct HTTPS media URL.
 */
export const resolveHeroMediaEndpoints = (sourceUrl, mediaType = "image") => {
  if (!sourceUrl || typeof sourceUrl !== "string") {
    return { primaryUrl: "", fallbackUrl: "", embedUrl: "", isDrive: false };
  }

  const trimmedUrl = sourceUrl.trim();

  try {
    const parsed = new URL(trimmedUrl);
    if (!["https:", "http:"].includes(parsed.protocol)) {
      return { primaryUrl: "", fallbackUrl: "", embedUrl: "", isDrive: false };
    }
  } catch {
    // Allow relative public paths like "/images/hero-solar.jpg"
    return {
      primaryUrl: trimmedUrl,
      fallbackUrl: "",
      embedUrl: "",
      isDrive: false,
    };
  }

  const driveFileId = extractGoogleDriveId(trimmedUrl);

  if (!driveFileId) {
    // Cloudinary or direct CDN URLs work as-is
    return {
      primaryUrl: trimmedUrl,
      fallbackUrl: "",
      embedUrl: "",
      isDrive: false,
    };
  }

  const encodedId = encodeURIComponent(driveFileId);

  // Google Drive GIFs -> "=s0" forces the original unresized animated GIF
  if (mediaType === "gif") {
    return {
      primaryUrl: `https://lh3.googleusercontent.com/d/${encodedId}=s0`,
      fallbackUrl: `https://drive.usercontent.google.com/download?id=${encodedId}&export=view`,
      embedUrl: "",
      isDrive: true,
    };
  }

  // Google Drive Images -> sized delivery with thumbnail fallback
  if (mediaType === "image") {
    return {
      primaryUrl: `https://lh3.googleusercontent.com/d/${encodedId}=w1920`,
      fallbackUrl: `https://drive.google.com/thumbnail?id=${encodedId}&sz=w1920`,
      embedUrl: "",
      isDrive: true,
    };
  }

  // Google Drive Videos -> direct usercontent stream first, fallback to /preview iframe
  return {
    primaryUrl: `https://drive.usercontent.google.com/download?id=${encodedId}&export=download&confirm=t`,
    fallbackUrl: `https://drive.google.com/uc?export=download&id=${encodedId}`,
    embedUrl: `https://drive.google.com/file/d/${encodedId}/preview`,
    isDrive: true,
  };
};

/**
 * Backward-compatible single-URL helper
 */
export const getPlayableMediaUrl = (sourceUrl, mediaType = "gif") =>
  resolveHeroMediaEndpoints(sourceUrl, mediaType).primaryUrl;