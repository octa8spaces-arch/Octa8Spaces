
const CLOUD_NAME =
  process.env.REACT_APP_CLOUDINARY_CLOUD_NAME?.trim();

const UPLOAD_PRESET =
  process.env.REACT_APP_CLOUDINARY_UPLOAD_PRESET?.trim();

const CLOUDINARY_UPLOAD_URL =
  `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`;

const validateImage = (file) => {
  if (!file) {
    throw new Error("Please select an image.");
  }

  const allowedTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/avif",
  ];

  if (!allowedTypes.includes(file.type)) {
    throw new Error("Only JPG, PNG, WEBP and AVIF images are allowed.");
  }

  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Image must be smaller than 5 MB.");
  }
};

const uploadToCloudinary = async (file) => {
  validateImage(file);

  if (!CLOUD_NAME || !UPLOAD_PRESET) {
    console.error("Cloudinary configuration missing:", {
      cloudName: CLOUD_NAME,
      uploadPreset: UPLOAD_PRESET,
    });

    throw new Error("Cloudinary configuration is missing.");
  }

  console.log("Cloudinary upload configuration:", {
    cloudName: CLOUD_NAME,
    uploadPreset: UPLOAD_PRESET,
  });

  const formData = new FormData();

  formData.append("file", file);
  formData.append("upload_preset", UPLOAD_PRESET);

  const response = await fetch(CLOUDINARY_UPLOAD_URL, {
    method: "POST",
    body: formData,
  });

  const data = await response.json();

  if (!response.ok) {
    console.error("Cloudinary upload error:", {
      status: response.status,
      error: data.error,
    });

    throw new Error(
      data.error?.message || "Cloudinary upload failed."
    );
  }

  return {
    url: data.secure_url,
    publicId: data.public_id,
    format: data.format,
    width: data.width,
    height: data.height,
    bytes: data.bytes,
  };
};

export const uploadImage = uploadToCloudinary;

// Both functions use exactly the same upload preset.
export const uploadHeroImage = uploadToCloudinary;

export const getOptimizedImageUrl = (url, width = 1200) => {
  if (!url || !url.includes("/upload/")) {
    return url;
  }

  return url.replace(
    "/upload/",
    `/upload/f_auto,q_auto,w_${width},c_limit/`
  );
};
