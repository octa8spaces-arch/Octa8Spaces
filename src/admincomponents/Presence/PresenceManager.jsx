import React, { useCallback, useEffect, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import {
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  LoaderCircle,
  Plus,
  Trash2,
  Video,
} from "lucide-react";

import { db } from "../../firebase/firebase";

const MEDIA_COLLECTION = collection(db, "presenceMedia");

const INSTAGRAM_EXAMPLE = "https://www.instagram.com/reel/DXhXW0dtS-9/";

const EMPTY_FORM = {
  platform: "instagram",
  url: INSTAGRAM_EXAMPLE,
  title: "",
  description: "",
};

const inputClass =
  "mt-2 w-full rounded-lg border border-neutral-border bg-white px-4 py-3 text-sm text-brand-charcoal outline-none transition placeholder:text-neutral-muted/60 focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/15";

const getInstagramDetails = (value) => {
  try {
    const parsed = new URL(value.trim());
    if (parsed.protocol !== "https:") return null;
    const hostname = parsed.hostname.toLowerCase().replace(/^www\./, "");

    if (hostname !== "instagram.com" && hostname !== "m.instagram.com") {
      return null;
    }

    const match = parsed.pathname.match(/^\/(p|reel|tv)\/([\w-]+)\/?$/i);
    if (!match) return null;

    const kind = match[1].toLowerCase();
    const shortcode = match[2];
    const permalink = `https://www.instagram.com/${kind}/${shortcode}/`;

    return {
      canonicalUrl: permalink,
      embedUrl: `${permalink}embed/`,
      contentType: kind === "reel" ? "Reel" : kind === "tv" ? "Video" : "Post",
    };
  } catch {
    return null;
  }
};

const getYouTubeDetails = (value) => {
  try {
    const parsed = new URL(value.trim());
    if (parsed.protocol !== "https:") return null;
    const hostname = parsed.hostname.toLowerCase().replace(/^www\./, "");
    let videoId = "";

    if (hostname === "youtu.be") {
      videoId = parsed.pathname.split("/").filter(Boolean)[0] || "";
    } else if (["youtube.com", "m.youtube.com", "music.youtube.com"].includes(hostname)) {
      if (parsed.pathname === "/watch") {
        videoId = parsed.searchParams.get("v") || "";
      } else {
        const parts = parsed.pathname.split("/").filter(Boolean);
        if (["shorts", "embed", "live"].includes(parts[0])) {
          videoId = parts[1] || "";
        }
      }
    } else {
      return null;
    }

    if (!/^[\w-]{6,20}$/.test(videoId)) return null;

    return {
      canonicalUrl: `https://www.youtube.com/watch?v=${videoId}`,
      embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`,
      contentType: "Video",
    };
  } catch {
    return null;
  }
};

const getItemTime = (item) => {
  if (item.createdAt?.toMillis) return item.createdAt.toMillis();
  if (item.createdAt?.seconds) return item.createdAt.seconds * 1000;
  if (item.createdAt instanceof Date) return item.createdAt.getTime();
  if (item.publishedAt) {
    const dateValue = new Date(item.publishedAt).getTime();
    if (Number.isFinite(dateValue)) return dateValue;
  }
  return Number(item.sortOrder || 0);
};

const PresenceManager = () => {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");

  const showMessage = useCallback((text, type = "info") => {
    setMessage(text);
    setMessageType(type);
  }, []);

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const snapshot = await getDocs(MEDIA_COLLECTION);
      const loaded = snapshot.docs
        .map((entry) => ({ id: entry.id, ...entry.data() }))
        .sort((a, b) => getItemTime(b) - getItemTime(a));
      setItems(loaded);
    } catch (error) {
      console.error("Presence manager load error:", error);
      showMessage(
        "Unable to load the videos and posts. Please check your internet connection and admin access.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, [showMessage]);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const handlePlatformChange = (platform) => {
    setForm({
      platform,
      url: "",
      title: "",
      description: "",
    });
    setMessage("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage("");

    const trimmedUrl = form.url.trim();
    const mediaDetails =
      form.platform === "instagram"
        ? getInstagramDetails(trimmedUrl)
        : getYouTubeDetails(trimmedUrl);

    if (!mediaDetails) {
      if (form.platform === "youtube" && /youtube\.com\/@|youtube\.com\/channel\//i.test(trimmedUrl)) {
        showMessage(
          "That is a YouTube channel link. Please paste the link to one specific video or Short. The channel link is already available on the public page.",
          "error"
        );
      } else {
        showMessage(
          form.platform === "instagram"
            ? "Please paste a valid public Instagram post, Reel or video link."
            : "Please paste a specific YouTube video or Short link. Channel links cannot play as individual videos.",
          "error"
        );
      }
      return;
    }

    setSaving(true);
    try {
      const payload = {
        platform: form.platform,
        contentType: mediaDetails.contentType,
        url: mediaDetails.canonicalUrl,
        title: form.title.trim(),
        description: form.description.trim(),
        isActive: true,
        isFeatured: false,
        sortOrder: Date.now(),
        publishedAt: new Date().toISOString().slice(0, 10),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const created = await addDoc(MEDIA_COLLECTION, payload);
      setItems((current) =>
        [{ ...payload, id: created.id, createdAt: new Date() }, ...current].sort(
          (a, b) => getItemTime(b) - getItemTime(a)
        )
      );
      setForm({ platform: form.platform, url: "", title: "", description: "" });
      showMessage("Added to the Our Presence page successfully.", "success");
    } catch (error) {
      console.error("Presence media save error:", error);
      showMessage(
        "Could not add this post. Please check your Firebase admin permissions and try again.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleVisibility = async (item) => {
    setBusyId(item.id);
    try {
      const nextActive = item.isActive === false;
      await updateDoc(doc(db, "presenceMedia", item.id), {
        isActive: nextActive,
        updatedAt: serverTimestamp(),
      });
      setItems((current) =>
        current.map((entry) =>
          entry.id === item.id ? { ...entry, isActive: nextActive } : entry
        )
      );
      showMessage(nextActive ? "Post is now visible on the website." : "Post hidden from the website.", "success");
    } catch (error) {
      console.error("Presence visibility update error:", error);
      showMessage("Could not update this post. Please try again.", "error");
    } finally {
      setBusyId("");
    }
  };

  const removeItem = async (item) => {
    const label = item.title || (item.platform === "instagram" ? "Instagram post" : "YouTube video");
    if (!window.confirm(`Remove “${label}” from Our Presence?`)) return;

    setBusyId(item.id);
    try {
      await deleteDoc(doc(db, "presenceMedia", item.id));
      setItems((current) => current.filter((entry) => entry.id !== item.id));
      showMessage("Post removed from Our Presence.", "success");
    } catch (error) {
      console.error("Presence media delete error:", error);
      showMessage("Could not remove this post. Please try again.", "error");
    } finally {
      setBusyId("");
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8 pb-12">
      <header>
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-gold">
          Website content
        </p>
        <h1 className="mt-2 font-heading text-2xl font-bold text-brand-charcoal sm:text-3xl">
          Our Presence
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-neutral-muted">
          Add the Instagram posts and YouTube videos you want visitors to see. They will appear and play directly on the public Our Presence page.
        </p>
      </header>

      {message && (
        <div
          role="status"
          className={`rounded-lg border px-4 py-3 text-sm ${
            messageType === "error"
              ? "border-brand-red/30 bg-brand-red/10 text-brand-red"
              : messageType === "success"
                ? "border-green-200 bg-green-50 text-green-700"
                : "border-neutral-border bg-white text-neutral-muted"
          }`}
        >
          {message}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-neutral-border bg-white p-5 shadow-sm sm:p-7"
      >
        <div>
          <h2 className="font-heading text-lg font-bold text-brand-charcoal">
            Add a post or video
          </h2>
          <p className="mt-1 text-xs leading-5 text-neutral-muted">
            Paste a public Instagram Reel/post link or one specific YouTube video/Short link.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <label className="block text-xs font-semibold text-brand-charcoal sm:text-sm">
            Where is the video from?
            <select
              value={form.platform}
              onChange={(event) => handlePlatformChange(event.target.value)}
              className={inputClass}
            >
              <option value="instagram">Instagram</option>
              <option value="youtube">YouTube</option>
            </select>
          </label>

          <label className="block text-xs font-semibold text-brand-charcoal sm:text-sm">
            Post / video link
            <input
              type="url"
              required
              value={form.url}
              onChange={(event) => setForm((current) => ({ ...current, url: event.target.value }))}
              placeholder={
                form.platform === "instagram"
                  ? "https://www.instagram.com/reel/.../"
                  : "https://www.youtube.com/watch?v=..."
              }
              className={inputClass}
            />
          </label>
        </div>

        <label className="block text-xs font-semibold text-brand-charcoal sm:text-sm">
          Heading (optional)
          <input
            type="text"
            maxLength={100}
            value={form.title}
            onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
            placeholder="e.g. A recent project or company milestone"
            className={inputClass}
          />
        </label>

        <label className="block text-xs font-semibold text-brand-charcoal sm:text-sm">
          Short description (optional)
          <textarea
            rows={2}
            maxLength={300}
            value={form.description}
            onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
            placeholder="Add a small note about this post..."
            className={`${inputClass} resize-y`}
          />
        </label>

        <div className="flex flex-col gap-3 border-t border-neutral-border pt-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-5 text-neutral-muted">
            Once added, the post will be visible on the website. You can hide or remove it below.
          </p>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-brand-charcoal px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-gold hover:text-brand-charcoal disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? <LoaderCircle size={17} className="animate-spin" /> : <Plus size={17} />}
            {saving ? "Adding..." : "Add to website"}
          </button>
        </div>
      </form>

      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4 border-b border-neutral-border pb-4">
          <div>
            <h2 className="font-heading text-xl font-bold text-brand-charcoal">
              Posts on your website
            </h2>
            <p className="mt-1 text-xs text-neutral-muted">
              Hide a post temporarily or remove it completely.
            </p>
          </div>
          <span className="text-xs font-semibold text-neutral-muted">
            {items.length} {items.length === 1 ? "post" : "posts"}
          </span>
        </div>

        {loading ? (
          <div className="flex min-h-36 items-center justify-center gap-2 text-sm text-neutral-muted">
            <LoaderCircle size={19} className="animate-spin text-brand-gold" />
            Loading posts...
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-xl border border-dashed border-neutral-border bg-white px-5 py-12 text-center">
            <Video size={30} className="mx-auto text-brand-gold" />
            <p className="mt-3 font-semibold text-brand-charcoal">No posts added yet</p>
            <p className="mt-1 text-xs text-neutral-muted">
              Add your first Instagram post or YouTube video using the form above.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-neutral-border rounded-xl border border-neutral-border bg-white">
            {items.map((item) => {
              const label = item.platform === "instagram"
                ? "INSTAGRAM"
                : item.platform === "youtube"
                  ? "YOUTUBE"
                  : "LEGACY ITEM";
              const isActive = item.isActive !== false;
              const displayTitle = item.title || (item.platform === "instagram" ? "Instagram post" : "YouTube video");
              return (
                <article key={item.id} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
                  <div className="min-w-0">
                    <div className="mb-1 flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-brand-gold/10 px-2.5 py-1 text-[9px] font-bold tracking-[0.12em] text-brand-charcoal">
                        {label}
                      </span>
                      <span className={`inline-flex items-center gap-1 text-[10px] font-semibold ${isActive ? "text-green-700" : "text-neutral-muted"}`}>
                        <CheckCircle2 size={12} /> {isActive ? "Visible on website" : "Hidden"}
                      </span>
                    </div>
                    <h3 className="truncate text-sm font-semibold text-brand-charcoal">{displayTitle}</h3>
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex max-w-full items-center gap-1 break-all text-[11px] text-neutral-muted hover:text-brand-gold"
                    >
                      <span className="truncate">{item.url}</span>
                      <ExternalLink size={11} className="shrink-0" />
                    </a>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleVisibility(item)}
                      disabled={busyId === item.id}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-border px-3 py-2 text-xs font-semibold text-brand-charcoal transition hover:border-brand-gold disabled:opacity-50"
                    >
                      {busyId === item.id ? (
                        <LoaderCircle size={14} className="animate-spin" />
                      ) : isActive ? (
                        <EyeOff size={14} />
                      ) : (
                        <Eye size={14} />
                      )}
                      {isActive ? "Hide" : "Show"}
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item)}
                      disabled={busyId === item.id}
                      aria-label={`Remove ${displayTitle}`}
                      title="Remove post"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-brand-red/25 text-brand-red transition hover:bg-brand-red/5 disabled:opacity-50"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default PresenceManager;
