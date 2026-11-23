
import React, { useState } from "react";
import {
  uploadImage,
  getOptimizedImageUrl,
} from "../../config/cloudinary";

function CloudinaryUploadTest() {
  const [file, setFile] = useState(null);
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleUpload = async () => {
    if (!file) {
      setError("Please select an image first.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const result = await uploadImage(file);

      setImageUrl(result.url);

      console.log("Cloudinary Upload Result:", result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto p-8">
      <h2 className="text-2xl font-bold mb-6">
        Cloudinary Upload Test
      </h2>

      <input
        type="file"
        accept="image/*"
        onChange={(e) => {
          setFile(e.target.files[0]);
          setImageUrl("");
          setError("");
        }}
        className="block w-full mb-5"
      />

      <button
        onClick={handleUpload}
        disabled={!file || loading}
        className="bg-[#102D42] text-white px-6 py-3 rounded-lg disabled:opacity-50"
      >
        {loading ? "Uploading..." : "Upload Image"}
      </button>

      {error && (
        <p className="text-red-600 mt-4">{error}</p>
      )}

      {imageUrl && (
        <div className="mt-8">
          <p className="text-green-600 font-semibold mb-3">
            Image uploaded successfully!
          </p>

          <img
            src={getOptimizedImageUrl(imageUrl, 600)}
            alt="Uploaded OCTA8 image"
            className="w-full rounded-xl"
          />

          <p className="text-sm break-all mt-4">
            {imageUrl}
          </p>
        </div>
      )}
    </div>
  );
}

export default CloudinaryUploadTest;
