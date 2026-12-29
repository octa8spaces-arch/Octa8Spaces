import React, { useCallback, useEffect, useState } from "react";
import { db } from "../../firebase/firebase";
import { uploadImage } from "../../config/cloudinary";
import {
  extractDriveFileId,
  getDriveImageCandidates,
} from "../../utils/driveMedia";
import { doc, getDoc, setDoc } from "firebase/firestore";
import {
  Plus,
  Trash2,
  Upload,
  Save,
  Image as ImageIcon,
  LoaderCircle,
  ArrowUp,
  ArrowDown,
  Link2,
} from "lucide-react";

const PROJECTS_REF = doc(db, "featuredProjectsSection", "content");

const PROJECT_CATEGORIES = [
  "Residential Solar",
  "Commercial Solar",
  "Industrial Solar",
  "PM Surya Ghar",
];

const inputClass =
  "mt-2 w-full rounded-xl border border-neutral-border bg-white px-4 py-3 text-sm text-brand-charcoal outline-none transition placeholder:text-neutral-muted/60 focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/15";

const isDriveImage = (project) =>
  project?.imageSource === "googleDrive" ||
  Boolean(extractDriveFileId(project?.imageOriginalUrl)) ||
  Boolean(extractDriveFileId(project?.image));

const makeImageId = () =>
  `image-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

// Convert older one-image projects into the new gallery format automatically.
const normalizeProjectImages = (project) => {
  if (Array.isArray(project?.images)) {
    return project.images
      .filter((image) => image && (image.url || image.originalUrl))
      .map((image) => ({
        id: image.id || makeImageId(),
        url: image.url || image.originalUrl || "",
        source:
          image.source ||
          (extractDriveFileId(image.originalUrl || image.url)
            ? "googleDrive"
            : "cloudinary"),
        originalUrl: image.originalUrl || "",
        publicId: image.publicId || "",
      }));
  }

  if (!project?.image) return [];

  const drive = isDriveImage(project);
  return [
    {
      id: makeImageId(),
      url: project.image,
      source: drive ? "googleDrive" : "cloudinary",
      originalUrl: drive ? project.imageOriginalUrl || project.image : "",
      publicId: project.imagePublicId || "",
    },
  ];
};

const createProject = (sortOrder) => ({
  id: `project-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  title: "",
  category: "",
  location: "",
  description: "",
  // `images` is the project gallery. Legacy `image` fields are kept in sync
  // with the first photo for the existing homepage featured-project section.
  images: [],
  image: "",
  imageSource: "cloudinary",
  imageOriginalUrl: "",
  imagePublicId: "",
  driveLinkDraft: "",
  alt: "",
  link: "/projects",
  sortOrder,
  isActive: true,
  showInPortfolio: true,
});

const FeaturedProjectsManager = () => {
  const [projects, setProjects] = useState([]);
  const [heroSlides, setHeroSlides] = useState([]);
  const [heroSource, setHeroSource] = useState("cloudinary");
  const [heroDriveDraft, setHeroDriveDraft] = useState("");
  const [uploadingHero, setUploadingHero] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingId, setUploadingId] = useState(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");
  const [previewErrors, setPreviewErrors] = useState({});

  const showMessage = useCallback((text, type = "info") => {
    setMessage(text);
    setMessageType(type);
  }, []);

  useEffect(() => {
    let mounted = true;

    const fetchProjects = async () => {
      try {
        const snapshot = await getDoc(PROJECTS_REF);

        if (!mounted) return;

        if (snapshot.exists()) {
          const data = snapshot.data();
          const savedProjects = Array.isArray(data.projects)
            ? [...data.projects]
                .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
                .map((project) => {
                  const drive = isDriveImage(project);
                  return {
                    ...createProject(project.sortOrder || 1),
                    ...project,
                    id: project.id || createProject(project.sortOrder || 1).id,
                    images: normalizeProjectImages(project),
                    imageSource: drive
                      ? "googleDrive"
                      : project.imageSource || "cloudinary",
                    imageOriginalUrl:
                      project.imageOriginalUrl || (drive ? project.image : ""),
                    driveLinkDraft: "",
                  };
                })
            : [];

          const savedHeroSlides = Array.isArray(data.heroSlides)
            ? data.heroSlides
                .filter((slide) => slide && (slide.url || slide.originalUrl))
                .map((slide) => ({
                  id: slide.id || makeImageId(),
                  url: slide.url || slide.originalUrl || "",
                  source:
                    slide.source ||
                    (extractDriveFileId(slide.originalUrl || slide.url)
                      ? "googleDrive"
                      : "cloudinary"),
                  originalUrl: slide.originalUrl || "",
                  publicId: slide.publicId || "",
                  caption: slide.caption || "",
                }))
            : [];

          setProjects(savedProjects);
          setHeroSlides(savedHeroSlides);
        }
      } catch (error) {
        console.error("Featured projects loading error:", error);
        if (mounted) {
          showMessage(
            "Unable to load projects. Please check Firebase permissions.",
            "error"
          );
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    fetchProjects();

    return () => {
      mounted = false;
    };
  }, [showMessage]);

  const updateProject = (id, field, value) => {
    setProjects((current) =>
      current.map((project) =>
        project.id === id ? { ...project, [field]: value } : project
      )
    );
  };

  const updateProjectFields = (id, fields) => {
    setProjects((current) =>
      current.map((project) =>
        project.id === id ? { ...project, ...fields } : project
      )
    );
  };

  const addProject = () => {
    setProjects((current) => [
      { ...createProject(current.length + 1), isNew: true },
      ...current,
    ]);
    showMessage(
      "New project added at the top. Add its image and project details."
    );
  };

  const deleteProject = (id) => {
    if (!window.confirm("Are you sure you want to delete this project?")) return;

    setProjects((current) =>
      current
        .filter((project) => project.id !== id)
        .map((project, index) => ({ ...project, sortOrder: index + 1 }))
    );

    showMessage("Project removed. Save your changes to confirm.");
  };

  const moveProject = (index, direction) => {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= projects.length) return;

    const updated = [...projects];
    [updated[index], updated[newIndex]] = [updated[newIndex], updated[index]];

    setProjects(
      updated.map((project, position) => ({
        ...project,
        sortOrder: position + 1,
      }))
    );
  };

  const changeImageSource = (project, source) => {
    // This controls how the NEXT image is added. Existing gallery photos stay intact.
    updateProjectFields(project.id, { imageSource: source });
  };

  // Dedicated Hero Slides handlers
  const handleHeroUpload = async (fileList) => {
    const files = Array.from(fileList || []).filter(Boolean);
    if (!files.length) return;

    const allowed = files.slice(0, Math.max(0, 8 - heroSlides.length));
    if (!allowed.length) {
      showMessage("You can add up to 8 hero banner slides.", "error");
      return;
    }

    try {
      setUploadingHero(true);
      let completed = 0;

      for (const file of allowed) {
        showMessage(
          `Uploading hero slide ${completed + 1} of ${allowed.length} to Cloudinary...`
        );
        const result = await uploadImage(file);
        setHeroSlides((current) => [
          ...current,
          {
            id: makeImageId(),
            url: result.url,
            source: "cloudinary",
            originalUrl: "",
            publicId: result.publicId || "",
            caption: "",
          },
        ]);
        completed += 1;
      }

      showMessage(
        `${completed} hero slide${completed === 1 ? "" : "s"} added. Click Save changes.`,
        "success"
      );
    } catch (error) {
      console.error("Hero slide upload error:", error);
      showMessage(error.message || "Hero slide upload failed.", "error");
    } finally {
      setUploadingHero(false);
    }
  };

  const addHeroDriveSlide = () => {
    const value = heroDriveDraft.trim();
    const fileId = extractDriveFileId(value);

    if (!fileId) {
      showMessage(
        "Paste a valid Google Drive file-sharing link, not a folder link.",
        "error"
      );
      return;
    }

    const duplicate = heroSlides.some(
      (slide) => extractDriveFileId(slide.originalUrl || slide.url) === fileId
    );

    if (duplicate) {
      showMessage("This Google Drive image is already in hero slides.", "error");
      return;
    }

    if (heroSlides.length >= 8) {
      showMessage("You can add up to 8 hero banner slides.", "error");
      return;
    }

    setHeroSlides((current) => [
      ...current,
      {
        id: makeImageId(),
        url: getDriveImageCandidates(value, 1920)[0],
        source: "googleDrive",
        originalUrl: value,
        publicId: "",
        caption: "",
      },
    ]);
    setHeroDriveDraft("");
    showMessage(
      "Google Drive hero slide added. Check the preview, then click Save changes.",
      "success"
    );
  };

  const removeHeroSlide = (slideId) => {
    setHeroSlides((current) => current.filter((slide) => slide.id !== slideId));
  };

  const moveHeroSlide = (index, direction) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= heroSlides.length) return;
    setHeroSlides((current) => {
      const updated = [...current];
      [updated[index], updated[nextIndex]] = [
        updated[nextIndex],
        updated[index],
      ];
      return updated;
    });
  };

  const updateHeroSlideCaption = (slideId, caption) => {
    setHeroSlides((current) =>
      current.map((slide) =>
        slide.id === slideId ? { ...slide, caption } : slide
      )
    );
  };

  // Project Gallery handlers
  const handleImageUpload = async (id, fileList) => {
    const files = Array.from(fileList || []).filter(Boolean);
    if (!files.length) return;

    const project = projects.find((item) => item.id === id);
    const existingCount = project?.images?.length || 0;
    const allowedFiles = files.slice(0, Math.max(0, 20 - existingCount));

    if (!allowedFiles.length) {
      showMessage("A project can contain up to 20 photos.", "error");
      return;
    }

    try {
      setUploadingId(id);
      let completed = 0;

      for (const file of allowedFiles) {
        showMessage(
          `Uploading photo ${completed + 1} of ${allowedFiles.length} to Cloudinary...`
        );
        const result = await uploadImage(file);
        const newImage = {
          id: makeImageId(),
          url: result.url,
          source: "cloudinary",
          originalUrl: "",
          publicId: result.publicId || "",
        };

        setProjects((current) =>
          current.map((item) => {
            if (item.id !== id) return item;
            const images = [...(item.images || []), newImage];
            return { ...item, images };
          })
        );
        completed += 1;
      }

      showMessage(
        `${completed} photo${completed === 1 ? "" : "s"} added. Save your project changes.`,
        "success"
      );
    } catch (error) {
      console.error("Project image upload error:", error);
      showMessage(
        error.message ||
          "Image upload failed. Any successfully uploaded photos have been kept in the form; save your changes.",
        "error"
      );
    } finally {
      setUploadingId(null);
    }
  };

  const handleDriveLinkChange = (id, value) => {
    updateProjectFields(id, { driveLinkDraft: value });
  };

  const addDriveImage = (project) => {
    const value = (project.driveLinkDraft || "").trim();
    const fileId = extractDriveFileId(value);

    if (!fileId) {
      showMessage(
        "Paste a valid Google Drive file-sharing link, not a folder link.",
        "error"
      );
      return;
    }

    const duplicate = (project.images || []).some(
      (image) => extractDriveFileId(image.originalUrl || image.url) === fileId
    );

    if (duplicate) {
      showMessage("This Google Drive image is already in this project.", "error");
      return;
    }

    if ((project.images || []).length >= 20) {
      showMessage("A project can contain up to 20 photos.", "error");
      return;
    }

    const newImage = {
      id: makeImageId(),
      url: getDriveImageCandidates(value)[0],
      source: "googleDrive",
      originalUrl: value,
      publicId: "",
    };

    updateProjectFields(project.id, {
      images: [...(project.images || []), newImage],
      driveLinkDraft: "",
    });
    showMessage(
      "Google Drive photo added. Check the preview, then save your changes.",
      "success"
    );
  };

  const removeProjectImage = (projectId, imageId) => {
    setProjects((current) =>
      current.map((project) =>
        project.id === projectId
          ? {
              ...project,
              images: (project.images || []).filter(
                (image) => image.id !== imageId
              ),
            }
          : project
      )
    );
  };

  const moveProjectImage = (projectId, index, direction) => {
    setProjects((current) =>
      current.map((project) => {
        if (project.id !== projectId) return project;
        const images = [...(project.images || [])];
        const nextIndex = index + direction;
        if (nextIndex < 0 || nextIndex >= images.length) return project;
        [images[index], images[nextIndex]] = [images[nextIndex], images[index]];
        return { ...project, images };
      })
    );
  };

  const getProjectPreviewCandidates = (image, width = 1600) => {
    if (!image) return [];
    if (image.source === "googleDrive" || extractDriveFileId(image.originalUrl)) {
      return getDriveImageCandidates(image.originalUrl || image.url, width);
    }
    return image.url ? [image.url] : [];
  };

  const saveProjects = async () => {
    if (uploadingId !== null || uploadingHero) {
      showMessage("Please wait until the image upload finishes.", "error");
      return;
    }

    const invalidProject = projects.find((project) => {
      const images = normalizeProjectImages(project);
      const hasValidImage =
        images.length > 0 &&
        images.every((image) => {
          if (image.source === "googleDrive") {
            return Boolean(extractDriveFileId(image.originalUrl || image.url));
          }
          return typeof image.url === "string" && image.url.startsWith("https://");
        });

      return !project.title?.trim() || !project.category?.trim() || !hasValidImage;
    });

    if (invalidProject) {
      showMessage(
        `Please check "${invalidProject.title || "Untitled Project"}". Each project needs a title, category and valid image.`,
        "error"
      );
      return;
    }

    try {
      setSaving(true);
      showMessage("Saving projects and hero slides...");

      // Place unsaved new projects at the bottom once saved.
      const orderedProjects = [
        ...projects.filter((project) => !project.isNew),
        ...projects.filter((project) => project.isNew),
      ];

      const sortedProjects = orderedProjects.map((project, index) => {
        const images = normalizeProjectImages(project).map((image) => ({
          id: image.id || makeImageId(),
          url:
            image.source === "googleDrive"
              ? getDriveImageCandidates(image.originalUrl || image.url)[0] ||
                image.url
              : image.url,
          source: image.source === "googleDrive" ? "googleDrive" : "cloudinary",
          originalUrl:
            image.source === "googleDrive" ? image.originalUrl || image.url : "",
          publicId: image.source === "googleDrive" ? "" : image.publicId || "",
        }));
        const primaryImage = images[0];
        const { driveLinkDraft, isNew, ...projectFields } = project;

        return {
          ...projectFields,
          images,
          // Keep the original single-image fields in sync for the homepage section
          // and any older components that still read `project.image`.
          image: primaryImage?.url || "",
          imageSource: primaryImage?.source || "cloudinary",
          imageOriginalUrl: primaryImage?.originalUrl || "",
          imagePublicId: primaryImage?.publicId || "",
          sortOrder: index + 1,
        };
      });

      const cleanedHeroSlides = heroSlides.map((slide) => ({
        id: slide.id || makeImageId(),
        url:
          slide.source === "googleDrive"
            ? getDriveImageCandidates(slide.originalUrl || slide.url, 1920)[0] ||
              slide.url
            : slide.url,
        source: slide.source === "googleDrive" ? "googleDrive" : "cloudinary",
        originalUrl:
          slide.source === "googleDrive" ? slide.originalUrl || slide.url : "",
        publicId: slide.source === "googleDrive" ? "" : slide.publicId || "",
        caption: slide.caption || "",
      }));

      await setDoc(PROJECTS_REF, {
        projects: sortedProjects,
        heroSlides: cleanedHeroSlides,
        updatedAt: new Date().toISOString(),
      });

      setProjects(sortedProjects);
      setHeroSlides(cleanedHeroSlides);
      showMessage("Projects and hero slides saved successfully.", "success");
    } catch (error) {
      console.error("Featured projects save error:", error);
      showMessage(
        "Unable to save projects. Please check Firebase permissions.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-60 items-center justify-center gap-3 text-sm text-neutral-muted">
        <LoaderCircle className="animate-spin text-brand-gold" size={20} />
        Loading projects...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-7 pb-12">
      <header className="flex flex-col justify-between gap-5 rounded-2xl bg-brand-charcoal px-6 py-7 text-neutral-white sm:flex-row sm:items-center sm:px-8">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-brand-gold">
            Portfolio management
          </p>
          <h1 className="mt-2 font-heading text-2xl font-semibold sm:text-3xl">
            Our Projects
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-neutral-white/60">
            Manage dedicated landscape hero slides and your project portfolio
            using Cloudinary upload or public Google Drive links.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2">
          <button
            type="button"
            onClick={addProject}
            className="inline-flex items-center gap-2 rounded-full border border-neutral-white/25 px-5 py-3 text-sm font-semibold text-neutral-white transition hover:border-brand-gold hover:text-brand-gold"
          >
            <Plus size={17} /> Add project
          </button>
          <button
            type="button"
            onClick={saveProjects}
            disabled={saving || uploadingId !== null || uploadingHero}
            className="inline-flex items-center gap-2 rounded-full bg-brand-gold px-5 py-3 text-sm font-bold text-brand-charcoal transition hover:bg-[#D9A34D] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}
            {saving ? "Saving..." : "Save changes"}
          </button>
        </div>
      </header>

      {message && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-3 text-sm ${
            messageType === "error"
              ? "border-brand-red/30 bg-brand-red/5 text-brand-red"
              : messageType === "success"
                ? "border-green-200 bg-green-50 text-green-700"
                : "border-neutral-border bg-white text-neutral-muted"
          }`}
        >
          {message}
        </div>
      )}

      {/* Dedicated Hero Background Slides */}
      <section className="rounded-2xl border border-neutral-border bg-white p-5 shadow-[0_8px_28px_rgba(27,23,25,0.035)] sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-neutral-border pb-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A8742A]">
              Projects page hero
            </p>
            <h2 className="mt-1 font-heading text-lg font-semibold text-brand-charcoal">
              Hero Background Slides
            </h2>
            <p className="mt-1 text-xs text-neutral-muted">
              Use wide landscape photos (16:9, e.g. 1920×1080) so nothing gets
              cropped in the auto-moving hero banner.
            </p>
          </div>
          <span className="rounded-full bg-brand-gold/10 px-3 py-1.5 text-xs font-semibold text-brand-charcoal">
            {heroSlides.length}/8 slides
          </span>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-[320px_1fr]">
          {/* Source picker & add controls */}
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-2 rounded-xl border border-neutral-border bg-brand-offwhite p-1">
              <button
                type="button"
                aria-pressed={heroSource === "cloudinary"}
                onClick={() => setHeroSource("cloudinary")}
                className={`rounded-lg px-3 py-2.5 text-xs font-semibold transition ${
                  heroSource === "cloudinary"
                    ? "bg-white text-brand-charcoal shadow-sm ring-1 ring-brand-gold/30"
                    : "text-neutral-muted hover:text-brand-charcoal"
                }`}
              >
                <Upload size={14} className="mr-1.5 inline" />
                Cloudinary
              </button>
              <button
                type="button"
                aria-pressed={heroSource === "googleDrive"}
                onClick={() => setHeroSource("googleDrive")}
                className={`rounded-lg px-3 py-2.5 text-xs font-semibold transition ${
                  heroSource === "googleDrive"
                    ? "bg-white text-brand-charcoal shadow-sm ring-1 ring-brand-gold/30"
                    : "text-neutral-muted hover:text-brand-charcoal"
                }`}
              >
                <Link2 size={14} className="mr-1.5 inline" />
                Google Drive
              </button>
            </div>

            {heroSource === "googleDrive" ? (
              <div className="space-y-2">
                <input
                  type="url"
                  value={heroDriveDraft}
                  onChange={(e) => setHeroDriveDraft(e.target.value)}
                  placeholder="https://drive.google.com/file/d/.../view"
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={addHeroDriveSlide}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-brand-gold px-4 py-2.5 text-xs font-semibold text-brand-charcoal transition hover:bg-brand-gold/10"
                >
                  <Plus size={15} /> Add Drive hero slide
                </button>
                <p className="text-[11px] leading-5 text-neutral-muted">
                  Set file access to Anyone with the link → Viewer.
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-brand-gold px-4 py-3 text-xs font-semibold text-brand-charcoal transition hover:bg-brand-gold/10">
                  <Upload size={15} />
                  {uploadingHero ? "Uploading..." : "Upload landscape slides"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    multiple
                    className="hidden"
                    disabled={uploadingHero || heroSlides.length >= 8}
                    onChange={(e) => {
                      if (e.target.files?.length) handleHeroUpload(e.target.files);
                      e.target.value = "";
                    }}
                  />
                </label>
                <p className="text-center text-[11px] text-neutral-muted">
                  Best size: 1920×1080 (16:9) · JPG, PNG, WEBP or AVIF
                </p>
              </div>
            )}
          </div>

          {/* 16:9 Slide previews */}
          {heroSlides.length === 0 ? (
            <div className="flex min-h-[140px] flex-col items-center justify-center rounded-xl border border-dashed border-neutral-border bg-brand-offwhite/60 px-6 text-center text-xs text-neutral-muted">
              <ImageIcon size={26} className="text-brand-gold" />
              <p className="mt-2">
                No hero slides yet. Add wide 16:9 images for the best look.
              </p>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {heroSlides.map((slide, idx) => {
                const previewCandidates = getProjectPreviewCandidates(
                  slide,
                  1920
                );
                const slideKey = `hero-${slide.id}`;
                const previewSrc =
                  previewCandidates[previewErrors[slideKey] || 0];

                return (
                  <div
                    key={slide.id}
                    className="overflow-hidden rounded-xl border border-neutral-border bg-[#EEEAE4]"
                  >
                    <div className="relative aspect-[16/9]">
                      {previewSrc ? (
                        <img
                          key={`${slideKey}-${previewSrc}`}
                          src={previewSrc}
                          alt={slide.caption || `Hero slide ${idx + 1}`}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover"
                          onError={() =>
                            setPreviewErrors((current) => ({
                              ...current,
                              [slideKey]: (current[slideKey] || 0) + 1,
                            }))
                          }
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-neutral-muted">
                          Preview unavailable
                        </div>
                      )}
                      <span className="absolute left-2 top-2 rounded-full bg-brand-charcoal/80 px-2 py-0.5 text-[10px] font-bold text-white">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <div className="absolute right-2 top-2 flex gap-1">
                        <button
                          type="button"
                          onClick={() => moveHeroSlide(idx, -1)}
                          disabled={idx === 0}
                          aria-label="Move slide up"
                          className="rounded bg-white/95 p-1 text-brand-charcoal shadow disabled:opacity-30"
                        >
                          <ArrowUp size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveHeroSlide(idx, 1)}
                          disabled={idx === heroSlides.length - 1}
                          aria-label="Move slide down"
                          className="rounded bg-white/95 p-1 text-brand-charcoal shadow disabled:opacity-30"
                        >
                          <ArrowDown size={12} />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeHeroSlide(slide.id)}
                          aria-label="Remove slide"
                          className="rounded bg-white/95 p-1 text-brand-red shadow"
                        >
                          <Trash2 size={12} />
                        </button>
                      </div>
                    </div>
                    <div className="bg-white p-2.5">
                      <input
                        type="text"
                        value={slide.caption || ""}
                        onChange={(e) =>
                          updateHeroSlideCaption(slide.id, e.target.value)
                        }
                        placeholder="Optional caption (e.g. 5kW Rooftop · Hyderabad)"
                        className="w-full rounded-lg border border-neutral-border px-3 py-1.5 text-xs outline-none focus:border-brand-gold"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-heading text-lg font-semibold text-brand-charcoal">
            Project collection
          </h2>
          <p className="mt-1 text-xs text-neutral-muted">
            Arrange the order using the arrows. The first three active projects
            are featured on the homepage.
          </p>
        </div>
        <span className="rounded-full bg-brand-gold/10 px-4 py-2 text-xs font-semibold text-brand-charcoal">
          {projects.length} {projects.length === 1 ? "project" : "projects"}
        </span>
      </div>

      {projects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-neutral-border bg-white px-6 py-16 text-center">
          <ImageIcon size={38} className="mx-auto text-brand-gold" />
          <h3 className="mt-4 font-heading text-xl font-semibold text-brand-charcoal">
            Your portfolio starts here
          </h3>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-neutral-muted">
            Add your first project with a photo, title and a short description.
          </p>
          <button
            type="button"
            onClick={addProject}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-charcoal px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-gold hover:text-brand-charcoal"
          >
            <Plus size={17} /> Add your first project
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {projects.map((project, index) => {
            const galleryImages = normalizeProjectImages(project);
            const primaryImage = galleryImages[0];
            const previewKey = primaryImage
              ? `${project.id}-${primaryImage.id}`
              : "";
            const candidates = getProjectPreviewCandidates(primaryImage);
            const previewIndex = previewErrors[previewKey] || 0;
            const previewUrl = candidates[previewIndex];

            return (
              <article
                key={project.id}
                className="overflow-hidden rounded-2xl border border-neutral-border bg-white shadow-[0_8px_28px_rgba(27,23,25,0.035)]"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-border px-5 py-4 sm:px-6">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-gold/12 text-xs font-bold text-brand-charcoal">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-brand-charcoal">
                        {project.title || "Untitled project"}
                        {project.isNew && (
                          <span className="ml-2 rounded-full bg-brand-gold/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-brand-charcoal">
                            New · Unsaved
                          </span>
                        )}
                      </p>
                      <p className="mt-0.5 text-[11px] text-neutral-muted">
                        {project.category || "Add a category"}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => moveProject(index, -1)}
                      disabled={index === 0}
                      title="Move up"
                      className="rounded-lg border border-neutral-border p-2 text-neutral-muted transition hover:border-brand-gold hover:text-brand-charcoal disabled:opacity-30"
                    >
                      <ArrowUp size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveProject(index, 1)}
                      disabled={index === projects.length - 1}
                      title="Move down"
                      className="rounded-lg border border-neutral-border p-2 text-neutral-muted transition hover:border-brand-gold hover:text-brand-charcoal disabled:opacity-30"
                    >
                      <ArrowDown size={16} />
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteProject(project.id)}
                      title="Delete project"
                      className="rounded-lg border border-brand-red/25 p-2 text-brand-red transition hover:bg-brand-red/5"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <div className="grid gap-6 p-5 lg:grid-cols-[300px_1fr] lg:p-6">
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-charcoal">
                          Project photo gallery
                        </p>
                        <span className="rounded-full bg-brand-gold/10 px-2.5 py-1 text-[10px] font-semibold text-brand-charcoal">
                          {galleryImages.length}/20 photos
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 rounded-xl border border-neutral-border bg-brand-offwhite p-1">
                        <button
                          type="button"
                          aria-pressed={project.imageSource !== "googleDrive"}
                          onClick={() =>
                            changeImageSource(project, "cloudinary")
                          }
                          className={`rounded-lg px-3 py-3 text-xs font-semibold transition ${
                            project.imageSource !== "googleDrive"
                              ? "bg-white text-brand-charcoal shadow-sm ring-1 ring-brand-gold/30"
                              : "text-neutral-muted hover:text-brand-charcoal"
                          }`}
                        >
                          <Upload size={15} className="mr-1.5 inline" />
                          Cloudinary
                        </button>
                        <button
                          type="button"
                          aria-pressed={project.imageSource === "googleDrive"}
                          onClick={() =>
                            changeImageSource(project, "googleDrive")
                          }
                          className={`rounded-lg px-3 py-3 text-xs font-semibold transition ${
                            project.imageSource === "googleDrive"
                              ? "bg-white text-brand-charcoal shadow-sm ring-1 ring-brand-gold/30"
                              : "text-neutral-muted hover:text-brand-charcoal"
                          }`}
                        >
                          <Link2 size={15} className="mr-1.5 inline" />
                          Google Drive
                        </button>
                      </div>
                      <p className="text-[11px] leading-5 text-neutral-muted">
                        Add portrait, geo-tagged or landscape photos. You can
                        mix Cloudinary and Drive photos in the same project.
                      </p>
                    </div>

                    {project.imageSource === "googleDrive" ? (
                      <div className="space-y-2">
                        <label className="text-xs font-semibold text-brand-charcoal">
                          Paste a public Google Drive image link
                        </label>
                        <input
                          type="url"
                          value={project.driveLinkDraft || ""}
                          onChange={(event) =>
                            handleDriveLinkChange(
                              project.id,
                              event.target.value
                            )
                          }
                          placeholder="https://drive.google.com/file/d/.../view"
                          className={inputClass}
                        />
                        <button
                          type="button"
                          onClick={() => addDriveImage(project)}
                          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-brand-gold px-4 py-3 text-sm font-semibold text-brand-charcoal transition hover:bg-brand-gold/10"
                        >
                          <Plus size={16} /> Add Drive photo to gallery
                        </button>
                        <p className="text-[11px] leading-5 text-neutral-muted">
                          Set the file to Anyone with the link → Viewer. Paste
                          an individual image link, not a folder link.
                        </p>
                        {project.driveLinkDraft &&
                          !extractDriveFileId(project.driveLinkDraft) && (
                            <p className="text-xs text-brand-red">
                              This does not look like a valid Google Drive file
                              link.
                            </p>
                          )}
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-brand-gold px-4 py-3 text-sm font-semibold text-brand-charcoal transition hover:bg-brand-gold/10">
                          <Upload size={16} />
                          {uploadingId === project.id
                            ? "Uploading photos..."
                            : "Choose photos from device"}
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/avif"
                            multiple
                            className="hidden"
                            disabled={
                              uploadingId !== null || galleryImages.length >= 20
                            }
                            onChange={(event) => {
                              const files = event.target.files;
                              if (files?.length)
                                handleImageUpload(project.id, files);
                              event.target.value = "";
                            }}
                          />
                        </label>
                        <p className="text-center text-[11px] text-neutral-muted">
                          Select multiple images at once · JPG, PNG, WEBP or
                          AVIF · Max 5 MB each
                        </p>
                      </div>
                    )}

                    <div className="overflow-hidden rounded-xl border border-neutral-border bg-[#EEEAE4]">
                      <div className="relative aspect-[4/5] max-h-[420px]">
                        {previewUrl ? (
                          <img
                            key={`${previewKey}-${previewUrl}`}
                            src={previewUrl}
                            alt={
                              project.alt || project.title || "Project preview"
                            }
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-contain"
                            onError={() => {
                              setPreviewErrors((current) => ({
                                ...current,
                                [previewKey]: (current[previewKey] || 0) + 1,
                              }));
                            }}
                          />
                        ) : (
                          <div className="flex h-full flex-col items-center justify-center px-5 text-center text-neutral-muted">
                            <ImageIcon size={34} className="text-brand-gold" />
                            <span className="mt-2 text-xs">
                              {galleryImages.length > 0
                                ? "This photo could not be previewed. Check its sharing access."
                                : "Your first project photo will appear here."}
                            </span>
                          </div>
                        )}
                        {uploadingId === project.id && (
                          <div className="absolute inset-0 flex items-center justify-center bg-brand-charcoal/65 text-sm font-semibold text-white">
                            <LoaderCircle
                              size={19}
                              className="mr-2 animate-spin"
                            />{" "}
                            Uploading photos...
                          </div>
                        )}
                        {galleryImages.length > 0 && (
                          <span className="absolute bottom-3 left-3 rounded-full bg-brand-charcoal/75 px-3 py-1.5 text-[10px] font-semibold text-white backdrop-blur">
                            Cover photo · 01/
                            {String(galleryImages.length).padStart(2, "0")}
                          </span>
                        )}
                      </div>
                    </div>

                    {galleryImages.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-[11px] font-semibold text-brand-charcoal">
                          Gallery order · first photo is used as the cover
                        </p>
                        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                          {galleryImages.map((image, imageIndex) => {
                            const imageCandidates =
                              getProjectPreviewCandidates(image);
                            const imageKey = `${project.id}-${image.id}`;
                            const imageCandidateIndex =
                              previewErrors[imageKey] || 0;
                            const imagePreview =
                              imageCandidates[imageCandidateIndex];

                            return (
                              <div
                                key={image.id}
                                className="group relative overflow-hidden rounded-lg border border-neutral-border bg-[#EEEAE4]"
                              >
                                <div className="aspect-[3/4]">
                                  {imagePreview ? (
                                    <img
                                      key={`${imageKey}-${imagePreview}`}
                                      src={imagePreview}
                                      alt={`${project.title || "Project"} ${imageIndex + 1}`}
                                      referrerPolicy="no-referrer"
                                      className="h-full w-full object-contain"
                                      onError={() =>
                                        setPreviewErrors((current) => ({
                                          ...current,
                                          [imageKey]:
                                            (current[imageKey] || 0) + 1,
                                        }))
                                      }
                                    />
                                  ) : (
                                    <div className="flex h-full items-center justify-center text-[10px] text-neutral-muted">
                                      No preview
                                    </div>
                                  )}
                                </div>
                                <span className="absolute left-1.5 top-1.5 rounded-full bg-brand-charcoal/80 px-1.5 py-0.5 text-[9px] font-bold text-white">
                                  {String(imageIndex + 1).padStart(2, "0")}
                                </span>
                                <div className="absolute inset-x-1 bottom-1 flex items-center justify-between gap-1 opacity-100 sm:opacity-0 sm:transition sm:group-hover:opacity-100">
                                  <div className="flex gap-1">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        moveProjectImage(
                                          project.id,
                                          imageIndex,
                                          -1
                                        )
                                      }
                                      disabled={imageIndex === 0}
                                      aria-label="Move photo left"
                                      className="rounded bg-white/95 p-1 text-brand-charcoal shadow disabled:opacity-30"
                                    >
                                      <ArrowUp size={11} />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        moveProjectImage(
                                          project.id,
                                          imageIndex,
                                          1
                                        )
                                      }
                                      disabled={
                                        imageIndex === galleryImages.length - 1
                                      }
                                      aria-label="Move photo right"
                                      className="rounded bg-white/95 p-1 text-brand-charcoal shadow disabled:opacity-30"
                                    >
                                      <ArrowDown size={11} />
                                    </button>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      removeProjectImage(project.id, image.id)
                                    }
                                    aria-label="Remove photo"
                                    className="rounded bg-white/95 p-1 text-brand-red shadow"
                                  >
                                    <Trash2 size={11} />
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="grid content-start gap-4 sm:grid-cols-2">
                    <label className="sm:col-span-2">
                      <span className="text-xs font-semibold text-brand-charcoal">
                        Project title *
                      </span>
                      <input
                        type="text"
                        value={project.title || ""}
                        onChange={(event) =>
                          updateProject(project.id, "title", event.target.value)
                        }
                        placeholder="e.g. Rooftop solar installation"
                        className={inputClass}
                      />
                    </label>

                    <label>
                      <span className="text-xs font-semibold text-brand-charcoal">
                        Category *
                      </span>
                      <select
                        value={project.category || ""}
                        onChange={(event) =>
                          updateProject(
                            project.id,
                            "category",
                            event.target.value
                          )
                        }
                        className={inputClass}
                      >
                        <option value="" disabled>
                          Select a category
                        </option>
                        {PROJECT_CATEGORIES.map((category) => (
                          <option key={category} value={category}>
                            {category}
                          </option>
                        ))}
                        {project.category &&
                          !PROJECT_CATEGORIES.includes(project.category) && (
                            <option value={project.category}>
                              {project.category}
                            </option>
                          )}
                      </select>
                    </label>

                    <label>
                      <span className="text-xs font-semibold text-brand-charcoal">
                        Location
                      </span>
                      <input
                        type="text"
                        value={project.location || ""}
                        onChange={(event) =>
                          updateProject(
                            project.id,
                            "location",
                            event.target.value
                          )
                        }
                        placeholder="e.g. Hyderabad, Telangana"
                        className={inputClass}
                      />
                    </label>

                    <label className="sm:col-span-2">
                      <span className="text-xs font-semibold text-brand-charcoal">
                        Short description
                      </span>
                      <textarea
                        rows={3}
                        value={project.description || ""}
                        onChange={(event) =>
                          updateProject(
                            project.id,
                            "description",
                            event.target.value
                          )
                        }
                        placeholder="Briefly describe the work and what makes this project special."
                        className={`${inputClass} resize-y`}
                      />
                    </label>

                    <label className="sm:col-span-2">
                      <span className="text-xs font-semibold text-brand-charcoal">
                        Image description (alt text)
                      </span>
                      <input
                        type="text"
                        value={project.alt || ""}
                        onChange={(event) =>
                          updateProject(project.id, "alt", event.target.value)
                        }
                        placeholder="Describe the image for accessibility"
                        className={inputClass}
                      />
                    </label>

                    <label className="sm:col-span-2">
                      <span className="text-xs font-semibold text-brand-charcoal">
                        Project link
                      </span>
                      <input
                        type="text"
                        value={project.link || ""}
                        onChange={(event) =>
                          updateProject(project.id, "link", event.target.value)
                        }
                        placeholder="/projects or https://..."
                        className={inputClass}
                      />
                    </label>

                    <label className="inline-flex items-center gap-2 text-xs font-medium text-brand-charcoal">
                      <input
                        type="checkbox"
                        checked={project.isActive !== false}
                        onChange={(event) =>
                          updateProject(
                            project.id,
                            "isActive",
                            event.target.checked
                          )
                        }
                        className="h-4 w-4 accent-brand-gold"
                      />
                      Show on homepage
                    </label>

                    <label className="inline-flex items-center gap-2 text-xs font-medium text-brand-charcoal">
                      <input
                        type="checkbox"
                        checked={project.showInPortfolio !== false}
                        onChange={(event) =>
                          updateProject(
                            project.id,
                            "showInPortfolio",
                            event.target.checked
                          )
                        }
                        className="h-4 w-4 accent-brand-gold"
                      />
                      Show on Projects page
                    </label>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {projects.length > 0 && (
        <div className="flex flex-col justify-between gap-4 rounded-2xl border border-neutral-border bg-white p-5 sm:flex-row sm:items-center sm:px-6">
          <p className="text-xs leading-5 text-neutral-muted">
            Your changes are not public until you save them.
          </p>
          <button
            type="button"
            onClick={saveProjects}
            disabled={saving || uploadingId !== null || uploadingHero}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-charcoal px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-gold hover:text-brand-charcoal disabled:opacity-50"
          >
            {saving ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}
            {saving ? "Saving..." : "Save all changes"}
          </button>
        </div>
      )}
    </div>
  );
};

export default FeaturedProjectsManager;