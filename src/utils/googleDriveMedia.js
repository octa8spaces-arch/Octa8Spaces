const GOOGLE_DRIVE_HOSTS = new Set([
  "drive.google.com",
  "www.drive.google.com",
  "drive.usercontent.google.com",
]);

/**
 * Accepts a Google Drive sharing link or an ordinary direct media URL.
 * For Drive URLs, returns both the /uc download candidate and /preview embed URL.
 * These are candidates for browser testing, not a guarantee that Drive will serve
 * the file as an inline media response.
 */
export const resolveGoogleDriveMedia = (value = "") => {
  const originalUrl = String(value || "").trim();

  if (!originalUrl) {
    return {
      originalUrl: "",
      isGoogleDrive: false,
      fileId: "",
      directUrl: "",
      previewUrl: "",
      error: "Paste a media URL to test it.",
    };
  }

  let parsedUrl;

  try {
    parsedUrl = new URL(originalUrl);
  } catch {
    return {
      originalUrl,
      isGoogleDrive: false,
      fileId: "",
      directUrl: "",
      previewUrl: "",
      error: "Enter a complete URL starting with https:// or http://.",
    };
  }

  if (!/^https?:$/.test(parsedUrl.protocol)) {
    return {
      originalUrl,
      isGoogleDrive: false,
      fileId: "",
      directUrl: "",
      previewUrl: "",
      error: "Only HTTP and HTTPS URLs can be tested.",
    };
  }

  const isGoogleDrive = GOOGLE_DRIVE_HOSTS.has(
    parsedUrl.hostname.toLowerCase()
  );

  if (!isGoogleDrive) {
    return {
      originalUrl,
      isGoogleDrive: false,
      fileId: "",
      directUrl: originalUrl,
      previewUrl: "",
      error: "",
    };
  }

  // Supports /file/d/FILE_ID/view, /open?id=FILE_ID and /uc?id=FILE_ID.
  const pathMatch = parsedUrl.pathname.match(/\/file\/d\/([^/]+)/i);
  const fileId =
    pathMatch?.[1] ||
    parsedUrl.searchParams.get("id") ||
    parsedUrl.searchParams.get("fileId") ||
    "";

  if (!fileId) {
    return {
      originalUrl,
      isGoogleDrive: true,
      fileId: "",
      directUrl: "",
      previewUrl: "",
      error: "Could not find a Google Drive file ID in this link.",
    };
  }

  const resourceKey =
    parsedUrl.searchParams.get("resourcekey") ||
    parsedUrl.searchParams.get("resourceKey");

  const directUrl = new URL("https://drive.google.com/uc");
  directUrl.searchParams.set("export", "download");
  directUrl.searchParams.set("id", fileId);

  if (resourceKey) {
    directUrl.searchParams.set("resourcekey", resourceKey);
  }

  const previewUrl = new URL(
    `https://drive.google.com/file/d/${encodeURIComponent(fileId)}/preview`
  );
  previewUrl.searchParams.set("rm", "minimal");

  if (resourceKey) {
    previewUrl.searchParams.set("resourcekey", resourceKey);
  }

  return {
    originalUrl,
    isGoogleDrive: true,
    fileId,
    directUrl: directUrl.toString(),
    previewUrl: previewUrl.toString(),
    error: "",
  };
};
