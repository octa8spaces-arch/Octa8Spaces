export const extractDriveFileId = (value) => {
  if (typeof value !== "string" || !value.trim()) return "";

  const raw = value.trim();
  if (/^[a-zA-Z0-9_-]{10,}$/.test(raw)) return raw;

  try {
    const url = new URL(raw);
    const host = url.hostname.toLowerCase();
    const allowedHosts = [
      "drive.google.com",
      "www.drive.google.com",
      "docs.google.com",
      "lh3.googleusercontent.com",
    ];

    if (!allowedHosts.includes(host)) return "";

    const pathMatch = url.pathname.match(/\/d\/([a-zA-Z0-9_-]+)/i);
    const fileId = pathMatch?.[1] || url.searchParams.get("id") || "";

    return /^[a-zA-Z0-9_-]{10,}$/.test(fileId) ? fileId : "";
  } catch {
    return "";
  }
};

export const getDriveImageCandidates = (value, width = 1600) => {
  const fileId = extractDriveFileId(value);
  if (!fileId) return [];

  const encodedId = encodeURIComponent(fileId);
  return [
    `https://drive.google.com/thumbnail?id=${encodedId}&sz=w${width}`,
    `https://lh3.googleusercontent.com/d/${encodedId}`,
    `https://drive.google.com/uc?export=view&id=${encodedId}`,
  ];
};