import React, { useEffect, useState } from "react";
import { db } from "../firebase/firebase";
import { uploadImage } from "../config/cloudinary";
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
} from "lucide-react";

const PROJECTS_REF = doc(db, "featuredProjectsSection", "content");

const createProject = (sortOrder) => ({
  id: `project-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  title: "",
  category: "",
  location: "",
  description: "",
  image: "",
  imagePublicId: "",
  alt: "",
  link: "/projects",
  sortOrder,
  isActive: true,
  showInPortfolio: true,
});

const FeaturedProjectsManager = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingId, setUploadingId] = useState(null);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");

  const showMessage = (text, type = "info") => {
    setMessage(text);
    setMessageType(type);
  };

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const snapshot = await getDoc(PROJECTS_REF);

        if (snapshot.exists()) {
          const data = snapshot.data();

          const savedProjects = Array.isArray(data.projects)
            ? [...data.projects].sort(
                (a, b) => (a.sortOrder || 0) - (b.sortOrder || 0)
              )
            : [];

          setProjects(savedProjects);
        }
      } catch (error) {
        console.error("Featured projects loading error:", error);
        showMessage(
          "Unable to load projects. Please check Firebase permissions.",
          "error"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  const updateProject = (id, field, value) => {
    setProjects((current) =>
      current.map((project) =>
        project.id === id
          ? { ...project, [field]: value }
          : project
      )
    );
  };

  const addProject = () => {
    setProjects((current) => [
      ...current,
      createProject(current.length + 1),
    ]);

    showMessage("New project added. Complete its details and save.");
  };

  const deleteProject = (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this project?"
    );

    if (!confirmed) return;

    setProjects((current) =>
      current
        .filter((project) => project.id !== id)
        .map((project, index) => ({
          ...project,
          sortOrder: index + 1,
        }))
    );

    showMessage("Project removed. Save your changes to confirm.");
  };

  const moveProject = (index, direction) => {
    const newIndex = index + direction;

    if (newIndex < 0 || newIndex >= projects.length) return;

    const updated = [...projects];

    [updated[index], updated[newIndex]] = [
      updated[newIndex],
      updated[index],
    ];

    setProjects(
      updated.map((project, position) => ({
        ...project,
        sortOrder: position + 1,
      }))
    );
  };

  const handleImageUpload = async (id, file) => {
    if (!file) return;

    try {
      setUploadingId(id);
      showMessage("Uploading project image...");

      // Uses the existing Cloudinary validation and upload function.
      const result = await uploadImage(file);

      setProjects((current) =>
        current.map((project) =>
          project.id === id
            ? {
                ...project,
                image: result.url,
                imagePublicId: result.publicId,
              }
            : project
        )
      );

      showMessage("Image uploaded successfully. Save your changes.");
    } catch (error) {
      console.error("Project image upload error:", error);
      showMessage(error.message || "Image upload failed.", "error");
    } finally {
      setUploadingId(null);
    }
  };

  const saveProjects = async () => {
    const invalidProject = projects.find(
      (project) =>
        !project.title?.trim() ||
        !project.category?.trim() ||
        !project.image
    );

    if (invalidProject) {
      showMessage(
        "Every project needs a title, category and image.",
        "error"
      );
      return;
    }

    try {
      setSaving(true);
      showMessage("Saving projects...");

      const sortedProjects = projects.map((project, index) => ({
        ...project,
        sortOrder: index + 1,
      }));

      await setDoc(PROJECTS_REF, {
        projects: sortedProjects,
        updatedAt: new Date().toISOString(),
      });

      setProjects(sortedProjects);
      showMessage("Featured projects saved successfully.", "success");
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
        Loading featured projects...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-10">

      {/* Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-heading text-2xl font-bold text-brand-charcoal">
            Featured Projects
          </h2>
          <p className="mt-2 text-sm text-neutral-muted">
            Add and manage the projects displayed on your homepage.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={addProject}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-brand-gold bg-neutral-white px-4 py-3 text-sm font-semibold text-brand-charcoal transition hover:bg-brand-gold/10"
          >
            <Plus size={18} />
            Add Project
          </button>

          <button
            type="button"
            onClick={saveProjects}
            disabled={saving || uploadingId !== null}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-charcoal px-5 py-3 text-sm font-semibold text-neutral-white transition hover:bg-brand-gold hover:text-brand-charcoal disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? (
              <LoaderCircle size={18} className="animate-spin" />
            ) : (
              <Save size={18} />
            )}
            Save Changes
          </button>
        </div>
      </div>

      {/* Information */}
      <div className="rounded-xl border border-neutral-border bg-neutral-white p-4">
        <p className="text-sm leading-6 text-neutral-muted">
          <strong className="text-brand-charcoal">Display order:</strong>{" "}
          Use the up and down arrows to arrange projects. The first three
          active projects will appear on the homepage. Use the separate
          portfolio option on each project to control whether it appears on
          the full Projects page.
        </p>
      </div>

      {/* Status message */}
      {message && (
        <div
          role="status"
          className={`rounded-lg border px-4 py-3 text-sm ${
            messageType === "error"
              ? "border-brand-red/30 bg-brand-red/10 text-brand-red"
              : messageType === "success"
                ? "border-green-200 bg-green-50 text-green-700"
                : "border-neutral-border bg-neutral-white text-neutral-muted"
          }`}
        >
          {message}
        </div>
      )}

      {/* Empty state */}
      {projects.length === 0 && (
        <div className="rounded-2xl border-2 border-dashed border-neutral-border bg-neutral-white px-6 py-16 text-center">
          <ImageIcon size={38} className="mx-auto text-brand-gold" />

          <h3 className="mt-4 font-heading text-lg font-semibold text-brand-charcoal">
            No projects added yet
          </h3>

          <p className="mt-2 text-sm text-neutral-muted">
            Add your first project to showcase it on the homepage.
          </p>

          <button
            type="button"
            onClick={addProject}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-brand-charcoal px-5 py-3 text-sm font-semibold text-neutral-white hover:bg-brand-gold hover:text-brand-charcoal"
          >
            <Plus size={17} />
            Add First Project
          </button>
        </div>
      )}

      {/* Project forms */}
      <div className="space-y-5">
        {projects.map((project, index) => (
          <div
            key={project.id}
            className="overflow-hidden rounded-2xl border border-neutral-border bg-neutral-white"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-border px-5 py-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-brand-gold">
                  Project {String(index + 1).padStart(2, "0")}
                </span>

                <p className="mt-1 text-sm font-semibold text-brand-charcoal">
                  {project.title || "Untitled Project"}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => moveProject(index, -1)}
                  disabled={index === 0}
                  title="Move project up"
                  className="rounded-lg border border-neutral-border p-2 text-neutral-muted hover:bg-brand-offwhite disabled:opacity-30"
                >
                  <ArrowUp size={17} />
                </button>

                <button
                  type="button"
                  onClick={() => moveProject(index, 1)}
                  disabled={index === projects.length - 1}
                  title="Move project down"
                  className="rounded-lg border border-neutral-border p-2 text-neutral-muted hover:bg-brand-offwhite disabled:opacity-30"
                >
                  <ArrowDown size={17} />
                </button>

                <button
                  type="button"
                  onClick={() => deleteProject(project.id)}
                  title="Delete project"
                  className="rounded-lg border border-brand-red/30 p-2 text-brand-red hover:bg-brand-red/10"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 p-5 lg:grid-cols-[260px_1fr]">

              {/* Image preview and upload */}
              <div className="space-y-3">
                <div className="relative h-52 overflow-hidden rounded-xl bg-brand-offwhite">
                  {project.image ? (
                    <img
                      src={project.image}
                      alt={project.alt || project.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center text-neutral-muted">
                      <ImageIcon size={34} />
                      <span className="mt-2 text-xs">No image uploaded</span>
                    </div>
                  )}

                  {uploadingId === project.id && (
                    <div className="absolute inset-0 flex items-center justify-center bg-brand-charcoal/60 text-sm font-medium text-neutral-white">
                      <LoaderCircle className="mr-2 animate-spin" size={20} />
                      Uploading...
                    </div>
                  )}
                </div>

                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-brand-gold px-4 py-3 text-sm font-semibold text-brand-charcoal transition hover:bg-brand-gold/10">
                  <Upload size={17} />
                  {project.image ? "Replace Image" : "Upload Image"}

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    className="hidden"
                    disabled={uploadingId !== null}
                    onChange={(event) => {
                      const file = event.target.files?.[0];
                      handleImageUpload(project.id, file);
                      event.target.value = "";
                    }}
                  />
                </label>

                <p className="text-center text-xs text-neutral-muted">
                  JPG, PNG, WEBP or AVIF. Maximum 5 MB.
                </p>
              </div>

              {/* Project details */}
              <div className="grid grid-cols-1 content-start gap-4 sm:grid-cols-2">

                <label className="block sm:col-span-2">
                  <span className="mb-1.5 block text-sm font-medium text-brand-charcoal">
                    Project Title *
                  </span>
                  <input
                    type="text"
                    value={project.title}
                    onChange={(event) =>
                      updateProject(project.id, "title", event.target.value)
                    }
                    placeholder="e.g. Residential Solar Installation"
                    className="w-full rounded-lg border border-neutral-border px-3 py-2.5 text-sm outline-none transition focus:border-brand-gold"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium text-brand-charcoal">
                    Project Category *
                  </span>
                  <input
                    type="text"
                    value={project.category}
                    onChange={(event) =>
                      updateProject(project.id, "category", event.target.value)
                    }
                    placeholder="e.g. Residential Solar"
                    className="w-full rounded-lg border border-neutral-border px-3 py-2.5 text-sm outline-none transition focus:border-brand-gold"
                  />
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-sm font-medium text-brand-charcoal">
                    Project Location
                  </span>
                  <input
                    type="text"
                    value={project.location || ""}
                    onChange={(event) =>
                      updateProject(project.id, "location", event.target.value)
                    }
                    placeholder="e.g. Hyderabad, Telangana"
                    className="w-full rounded-lg border border-neutral-border px-3 py-2.5 text-sm outline-none transition focus:border-brand-gold"
                  />
                </label>

                <label className="block sm:col-span-2">
                  <span className="mb-1.5 block text-sm font-medium text-brand-charcoal">
                    Short Description
                  </span>
                  <textarea
                    rows={3}
                    value={project.description || ""}
                    onChange={(event) =>
                      updateProject(project.id, "description", event.target.value)
                    }
                    placeholder="Briefly describe the project."
                    className="w-full resize-y rounded-lg border border-neutral-border px-3 py-2.5 text-sm outline-none transition focus:border-brand-gold"
                  />
                </label>

                <label className="block sm:col-span-2">
                  <span className="mb-1.5 block text-sm font-medium text-brand-charcoal">
                    Image Description (Alt Text)
                  </span>
                  <input
                    type="text"
                    value={project.alt || ""}
                    onChange={(event) =>
                      updateProject(project.id, "alt", event.target.value)
                    }
                    placeholder="Describe what is visible in the image."
                    className="w-full rounded-lg border border-neutral-border px-3 py-2.5 text-sm outline-none transition focus:border-brand-gold"
                  />
                </label>

                <label className="block sm:col-span-2">
                  <span className="mb-1.5 block text-sm font-medium text-brand-charcoal">
                    Project Page Link
                  </span>
                  <input
                    type="text"
                    value={project.link || ""}
                    onChange={(event) =>
                      updateProject(project.id, "link", event.target.value)
                    }
                    placeholder="/projects"
                    className="w-full rounded-lg border border-neutral-border px-3 py-2.5 text-sm outline-none transition focus:border-brand-gold"
                  />
                </label>

                <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-brand-charcoal sm:col-span-2">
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
                  Display this project on the homepage
                </label>

                <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-brand-charcoal sm:col-span-2">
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
                  Display this project on the full Projects page
                </label>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom save button */}
      {projects.length > 0 && (
        <div className="flex justify-end border-t border-neutral-border pt-5">
          <button
            type="button"
            onClick={saveProjects}
            disabled={saving || uploadingId !== null}
            className="inline-flex items-center gap-2 rounded-lg bg-brand-charcoal px-6 py-3 text-sm font-semibold text-neutral-white transition hover:bg-brand-gold hover:text-brand-charcoal disabled:opacity-50"
          >
            {saving ? (
              <LoaderCircle size={18} className="animate-spin" />
            ) : (
              <Save size={18} />
            )}
            Save All Projects
          </button>
        </div>
      )}
    </div>
  );
};

export default FeaturedProjectsManager;