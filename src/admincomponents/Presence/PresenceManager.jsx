import React, { useEffect, useMemo, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  UsersRound as Facebook,
  Image as ImageIcon,
  Camera as Instagram,
  BriefcaseBusiness as Linkedin,
  LoaderCircle,
  Newspaper,
  Plus,
  Save,
  Trash2,
  Upload,
  Video as Youtube,
} from "lucide-react";

import { db } from "../../firebase/firebase";
import { uploadImage } from "../../config/cloudinary";

const MEDIA_COLLECTION = collection(db, "presenceMedia");
const SOCIAL_SETTINGS_REF = doc(db, "presenceSettings", "socialLinks");

const SOCIAL_FIELDS = [
  { key: "instagram", label: "Instagram profile URL", placeholder: "https://www.instagram.com/youraccount/", Icon: Instagram },
  { key: "youtube", label: "YouTube channel URL", placeholder: "https://www.youtube.com/@yourchannel", Icon: Youtube },
  { key: "linkedin", label: "LinkedIn company URL", placeholder: "https://www.linkedin.com/company/yourcompany/", Icon: Linkedin },
  { key: "facebook", label: "Facebook page URL", placeholder: "https://www.facebook.com/yourpage/", Icon: Facebook },
];

const CATEGORIES = [
  "Project Update",
  "Company News",
  "Event",
  "Achievement",
  "Behind the Scenes",
  "Customer Story",
  "Solar Awareness",
  "Interior Design",
  "Other",
];

const today = () => new Date().toISOString().slice(0, 10);

const EMPTY_MEDIA = {
  platform: "instagram",
  contentType: "Post",
  url: "",
  title: "",
  description: "",
  category: "Project Update",
  thumbnailUrl: "",
  thumbnailPublicId: "",
  publishedAt: today(),
  sortOrder: 1,
  isFeatured: false,
  isActive: true,
};

const inputClass = "mt-2 w-full rounded-lg border border-neutral-border bg-white px-4 py-3 text-sm text-brand-charcoal outline-none transition placeholder:text-neutral-muted/60 focus:border-brand-gold focus:ring-2 focus:ring-brand-gold/15";
const labelClass = "block text-xs font-semibold text-brand-charcoal sm:text-sm";

const safeUrl = (value) => {
  if (!value?.trim()) return "";
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "https:" ? parsed.href : "";
  } catch {
    return "";
  }
};

const validateInstagramUrl = (value) => {
  const cleaned = safeUrl(value);
  if (!cleaned) return false;
  try {
    const parsed = new URL(cleaned);
    return /(^|\.)instagram\.com$/i.test(parsed.hostname)
      && /^\/(p|reel|tv)\/[\w-]+\/?$/i.test(parsed.pathname);
  } catch {
    return false;
  }
};

const validateYouTubeUrl = (value) => {
  const cleaned = safeUrl(value);
  if (!cleaned) return false;
  try {
    const parsed = new URL(cleaned);
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
    if (host === "youtu.be") return Boolean(parsed.pathname.split("/").filter(Boolean)[0]);
    if (!["youtube.com", "m.youtube.com", "music.youtube.com"].includes(host)) return false;
    return Boolean(
      parsed.searchParams.get("v")
      || parsed.searchParams.get("list")
      || /^\/(shorts|embed|live)\/[\w-]+/.test(parsed.pathname)
    );
  } catch {
    return false;
  }
};

const PresenceManager = () => {
  const [activeTab, setActiveTab] = useState("media");
  const [items, setItems] = useState([]);
  const [socialLinks, setSocialLinks] = useState({ instagram: "", youtube: "", linkedin: "", facebook: "" });
  const [form, setForm] = useState(EMPTY_MEDIA);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingSocial, setSavingSocial] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("info");

  const sortedItems = useMemo(
    () => [...items].sort((a, b) => Number(a.sortOrder || 0) - Number(b.sortOrder || 0)),
    [items]
  );

  const showMessage = (text, type = "info") => {
    setMessage(text);
    setMessageType(type);
  };

  const loadManagerData = async () => {
    setLoading(true);
    try {
      const [mediaSnapshot, settingsSnapshot] = await Promise.all([
        getDocs(MEDIA_COLLECTION),
        getDoc(SOCIAL_SETTINGS_REF),
      ]);

      const loadedItems = mediaSnapshot.docs.map((snapshot) => ({
        id: snapshot.id,
        ...snapshot.data(),
      }));

      loadedItems.sort((a, b) => Number(a.sortOrder || 0) - Number(b.sortOrder || 0));
      setItems(loadedItems);

      if (settingsSnapshot.exists()) {
        setSocialLinks((current) => ({ ...current, ...settingsSnapshot.data() }));
      }
    } catch (error) {
      console.error("Our Presence manager loading error:", error);
      showMessage("Unable to load Presence content. Check Firebase permissions and try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadManagerData();
  }, []);

  const updateForm = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const startNewMedia = () => {
    setEditingId(null);
    setForm({ ...EMPTY_MEDIA, sortOrder: items.length + 1 });
    setMessage("");
  };

  const editMedia = (item) => {
    setEditingId(item.id);
    setForm({
      ...EMPTY_MEDIA,
      ...item,
      publishedAt: item.publishedAt || today(),
      sortOrder: Number(item.sortOrder || 1),
    });
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleThumbnailUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const allowed = ["image/jpeg", "image/png", "image/webp", "image/avif"];
    if (!allowed.includes(file.type)) {
      showMessage("Please select a JPG, PNG, WEBP or AVIF image.", "error");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showMessage("Thumbnail must be smaller than 5 MB.", "error");
      return;
    }

    setUploading(true);
    try {
      const uploaded = await uploadImage(file);
      setForm((current) => ({
        ...current,
        thumbnailUrl: uploaded.url,
        thumbnailPublicId: uploaded.publicId || "",
      }));
      showMessage("Thumbnail uploaded. Save the media item to publish it.", "success");
    } catch (error) {
      console.error("Presence thumbnail upload error:", error);
      showMessage(error.message || "Thumbnail upload failed.", "error");
    } finally {
      setUploading(false);
    }
  };

  const saveMedia = async (event) => {
    event.preventDefault();
    setMessage("");

    if (!form.title.trim()) {
      showMessage("Please add a title for this media item.", "error");
      return;
    }
    if (!form.description.trim()) {
      showMessage("Please add a short description or caption.", "error");
      return;
    }
    if (form.platform === "instagram" && !validateInstagramUrl(form.url)) {
      showMessage("Enter a valid public Instagram post, Reel or video URL.", "error");
      return;
    }
    if (form.platform === "youtube" && !validateYouTubeUrl(form.url)) {
      showMessage("Enter a valid YouTube video, Short or playlist URL.", "error");
      return;
    }
    if (form.platform === "update" && form.url.trim() && !safeUrl(form.url)) {
      showMessage("The optional update link must be a valid HTTPS URL.", "error");
      return;
    }
    if (form.platform === "update" && !form.thumbnailUrl) {
      showMessage("Please upload an image for a company update.", "error");
      return;
    }
    if (uploading) {
      showMessage("Please wait for the thumbnail upload to finish.", "error");
      return;
    }

    const payload = {
      platform: form.platform,
      contentType: form.platform === "update" ? "Announcement" : form.contentType,
      url: form.url.trim(),
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
      thumbnailUrl: form.thumbnailUrl || "",
      thumbnailPublicId: form.thumbnailPublicId || "",
      publishedAt: form.publishedAt || today(),
      sortOrder: Math.max(1, Number(form.sortOrder) || 1),
      isFeatured: Boolean(form.isFeatured),
      isActive: Boolean(form.isActive),
      updatedAt: serverTimestamp(),
    };

    setSaving(true);
    try {
      if (editingId) {
        await updateDoc(doc(db, "presenceMedia", editingId), payload);
        showMessage("Media item updated successfully.", "success");
      } else {
        await addDoc(MEDIA_COLLECTION, {
          ...payload,
          createdAt: serverTimestamp(),
        });
        showMessage("Media item added successfully.", "success");
      }

      setEditingId(null);
      setForm({ ...EMPTY_MEDIA, sortOrder: items.length + 2 });
      await loadManagerData();
    } catch (error) {
      console.error("Presence media save error:", error);
      showMessage("Could not save this item. Check your admin access and Firebase rules.", "error");
    } finally {
      setSaving(false);
    }
  };

  const saveSocialLinks = async (event) => {
    event.preventDefault();
    for (const field of SOCIAL_FIELDS) {
      if (socialLinks[field.key] && !safeUrl(socialLinks[field.key])) {
        showMessage(`${field.label} must be a valid HTTPS URL.`, "error");
        return;
      }
    }

    setSavingSocial(true);
    try {
      await setDoc(SOCIAL_SETTINGS_REF, {
        instagram: socialLinks.instagram.trim(),
        youtube: socialLinks.youtube.trim(),
        linkedin: socialLinks.linkedin.trim(),
        facebook: socialLinks.facebook.trim(),
        updatedAt: serverTimestamp(),
      }, { merge: true });
      showMessage("Social profile links saved successfully.", "success");
    } catch (error) {
      console.error("Presence social links save error:", error);
      showMessage("Could not save social links. Check your admin permissions.", "error");
    } finally {
      setSavingSocial(false);
    }
  };

  const deleteMedia = async (item) => {
    if (!window.confirm(`Delete “${item.title}” from Our Presence?`)) return;
    try {
      await deleteDoc(doc(db, "presenceMedia", item.id));
      setItems((current) => current.filter((entry) => entry.id !== item.id));
      showMessage("Media item deleted.", "success");
    } catch (error) {
      console.error("Presence media delete error:", error);
      showMessage("Unable to delete this item.", "error");
    }
  };

  const toggleActive = async (item) => {
    try {
      await updateDoc(doc(db, "presenceMedia", item.id), {
        isActive: item.isActive === false,
        updatedAt: serverTimestamp(),
      });
      setItems((current) => current.map((entry) => entry.id === item.id
        ? { ...entry, isActive: item.isActive === false }
        : entry));
      showMessage(item.isActive === false ? "Media item published." : "Media item hidden.", "success");
    } catch (error) {
      console.error("Presence visibility update error:", error);
      showMessage("Unable to change visibility.", "error");
    }
  };

  const moveItem = async (index, direction) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= sortedItems.length) return;

    const reordered = [...sortedItems];
    [reordered[index], reordered[nextIndex]] = [reordered[nextIndex], reordered[index]];
    const ordered = reordered.map((item, position) => ({ ...item, sortOrder: position + 1 }));

    setItems(ordered);
    try {
      await Promise.all(ordered.map((item) => updateDoc(doc(db, "presenceMedia", item.id), {
        sortOrder: item.sortOrder,
        updatedAt: serverTimestamp(),
      })));
      showMessage("Display order updated.", "success");
    } catch (error) {
      console.error("Presence ordering error:", error);
      showMessage("Order could not be saved. Refresh the manager and try again.", "error");
      await loadManagerData();
    }
  };

  const updateSocialField = (field, value) => {
    setSocialLinks((current) => ({ ...current, [field]: value }));
  };

  if (loading) {
    return (
      <div className="flex min-h-72 items-center justify-center gap-3 text-sm text-neutral-muted">
        <LoaderCircle size={21} className="animate-spin text-brand-gold" />
        Loading Our Presence manager...
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-10">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-gold">Website content</p>
          <h1 className="mt-2 font-heading text-2xl font-bold text-brand-charcoal sm:text-3xl">Our Presence Manager</h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-neutral-muted">Manage social links, Instagram posts, YouTube videos and company updates shown on the public Our Presence page.</p>
        </div>
        <button type="button" onClick={loadManagerData} className="inline-flex items-center justify-center gap-2 rounded-lg border border-neutral-border bg-white px-4 py-3 text-sm font-semibold text-brand-charcoal hover:border-brand-gold">
          Refresh content
        </button>
      </div>

      {message && (
        <div role="status" className={`rounded-lg border px-4 py-3 text-sm ${messageType === "error" ? "border-brand-red/30 bg-brand-red/10 text-brand-red" : messageType === "success" ? "border-green-200 bg-green-50 text-green-700" : "border-neutral-border bg-white text-neutral-muted"}`}>
          {message}
        </div>
      )}

      <div className="flex flex-wrap gap-2 border-b border-neutral-border pb-4">
        <button type="button" onClick={() => setActiveTab("media")} className={`rounded-lg px-4 py-3 text-sm font-semibold transition ${activeTab === "media" ? "bg-brand-charcoal text-white" : "border border-neutral-border bg-white text-neutral-muted hover:border-brand-gold"}`}>Media & updates</button>
        <button type="button" onClick={() => setActiveTab("social")} className={`rounded-lg px-4 py-3 text-sm font-semibold transition ${activeTab === "social" ? "bg-brand-charcoal text-white" : "border border-neutral-border bg-white text-neutral-muted hover:border-brand-gold"}`}>Social profiles</button>
      </div>

      {activeTab === "social" ? (
        <form onSubmit={saveSocialLinks} className="space-y-6 rounded-2xl border border-neutral-border bg-white p-5 sm:p-8">
          <div>
            <h2 className="font-heading text-xl font-bold text-brand-charcoal">Official social profiles</h2>
            <p className="mt-2 text-sm leading-6 text-neutral-muted">Add the official OCTA8 SPACES profile URLs. Only links you enter here will appear on the public page.</p>
          </div>
          <div className="grid gap-5 md:grid-cols-2">
            {SOCIAL_FIELDS.map(({ key, label, placeholder, Icon }) => (
              <label key={key} className={labelClass}>
                <span className="inline-flex items-center gap-2"><Icon size={16} className="text-brand-gold" />{label}</span>
                <input type="url" value={socialLinks[key] || ""} onChange={(event) => updateSocialField(key, event.target.value)} placeholder={placeholder} className={inputClass} />
              </label>
            ))}
          </div>
          <div className="flex justify-end border-t border-neutral-border pt-5">
            <button type="submit" disabled={savingSocial} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-charcoal px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-gold hover:text-brand-charcoal disabled:opacity-60">
              {savingSocial ? <LoaderCircle size={17} className="animate-spin" /> : <Save size={17} />}
              Save social links
            </button>
          </div>
        </form>
      ) : (
        <>
          <div className="rounded-xl border border-neutral-border bg-white p-4">
            <p className="text-sm leading-6 text-neutral-muted"><strong className="text-brand-charcoal">How it works:</strong> Paste a public Instagram post/Reel URL or YouTube video/Short/playlist URL. Instagram content is embedded where the post allows embedding; the original post link remains available as a fallback. Company updates use a thumbnail uploaded to Cloudinary.</p>
          </div>

          <form onSubmit={saveMedia} className="space-y-6 rounded-2xl border border-neutral-border bg-white p-5 sm:p-8">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-gold">{editingId ? "Edit content" : "Add content"}</p>
                <h2 className="mt-1 font-heading text-xl font-bold text-brand-charcoal">{editingId ? "Update media item" : "Add a media item"}</h2>
              </div>
              <span className="rounded-full bg-brand-gold/10 px-3 py-1.5 text-xs font-semibold text-brand-charcoal">{items.length} item{items.length === 1 ? "" : "s"} saved</span>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <label className={labelClass}>
                Platform / content source *
                <select value={form.platform} onChange={(event) => updateForm("platform", event.target.value)} className={inputClass}>
                  <option value="instagram">Instagram</option>
                  <option value="youtube">YouTube</option>
                  <option value="update">Company update / announcement</option>
                </select>
              </label>

              <label className={labelClass}>
                Content type
                <select value={form.contentType} onChange={(event) => updateForm("contentType", event.target.value)} disabled={form.platform === "update"} className={`${inputClass} disabled:cursor-not-allowed disabled:opacity-50`}>
                  {form.platform === "instagram" ? <><option>Post</option><option>Reel</option><option>Video</option></> : <><option>Video</option><option>Short</option><option>Playlist</option></>}
                </select>
              </label>

              <label className={`${labelClass} md:col-span-2`}>
                {form.platform === "instagram" ? "Instagram post / Reel URL *" : form.platform === "youtube" ? "YouTube video / Short / playlist URL *" : "Optional external article URL"}
                <input type="url" value={form.url} onChange={(event) => updateForm("url", event.target.value)} placeholder={form.platform === "instagram" ? "https://www.instagram.com/p/.../" : form.platform === "youtube" ? "https://www.youtube.com/watch?v=..." : "https://example.com/news (optional)"} required={form.platform !== "update"} className={inputClass} />
                <span className="mt-1 block text-[11px] font-normal leading-5 text-neutral-muted">{form.platform === "instagram" ? "The post must be public and have embedding enabled." : form.platform === "youtube" ? "Make sure the video is public or unlisted and embedding is allowed." : "Use a public HTTPS article link if this update has a related page."}</span>
              </label>

              <label className={labelClass}>
                Display title *
                <input type="text" required maxLength={120} value={form.title} onChange={(event) => updateForm("title", event.target.value)} placeholder="e.g. A new rooftop solar installation" className={inputClass} />
              </label>

              <label className={labelClass}>
                Category
                <select value={form.category} onChange={(event) => updateForm("category", event.target.value)} className={inputClass}>
                  {CATEGORIES.map((category) => <option key={category} value={category}>{category}</option>)}
                </select>
              </label>

              <label className={`${labelClass} md:col-span-2`}>
                Description / caption *
                <textarea rows={3} required maxLength={500} value={form.description} onChange={(event) => updateForm("description", event.target.value)} placeholder="Write a short description to help visitors understand this post..." className={`${inputClass} resize-y`} />
              </label>

              <div className="space-y-3">
                <span className={labelClass}>Thumbnail / fallback image {form.platform === "update" ? "*" : "(optional)"}</span>
                <div className="relative flex min-h-44 items-center justify-center overflow-hidden rounded-xl border border-dashed border-neutral-border bg-brand-offwhite">
                  {form.thumbnailUrl ? (
                    <img src={form.thumbnailUrl} alt="Media thumbnail preview" className="absolute inset-0 h-full w-full object-cover" />
                  ) : (
                    <div className="flex flex-col items-center text-neutral-muted"><ImageIcon size={30} className="text-brand-gold"/><span className="mt-2 text-xs">No thumbnail selected</span></div>
                  )}
                  {uploading && <div className="absolute inset-0 flex items-center justify-center bg-brand-charcoal/60 text-sm font-semibold text-white"><LoaderCircle size={18} className="mr-2 animate-spin"/>Uploading...</div>}
                </div>
                <label className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-brand-gold px-4 py-3 text-sm font-semibold text-brand-charcoal transition hover:bg-brand-gold/10">
                  <Upload size={16}/>{form.thumbnailUrl ? "Replace thumbnail" : "Upload thumbnail"}
                  <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" onChange={handleThumbnailUpload} disabled={uploading} className="hidden"/>
                </label>
                <p className="text-[11px] leading-5 text-neutral-muted">JPG, PNG, WEBP or AVIF · Maximum 5 MB. Stored in your existing Cloudinary account.</p>
              </div>

              <div className="grid content-start gap-4 sm:grid-cols-2">
                <label className={labelClass}>
                  Publish date
                  <input type="date" value={form.publishedAt} onChange={(event) => updateForm("publishedAt", event.target.value)} className={inputClass}/>
                </label>
                <label className={labelClass}>
                  Display order
                  <input type="number" min="1" value={form.sortOrder} onChange={(event) => updateForm("sortOrder", event.target.value)} className={inputClass}/>
                </label>
                <label className="flex items-center gap-3 rounded-lg border border-neutral-border p-3 text-xs font-semibold text-brand-charcoal">
                  <input type="checkbox" checked={form.isFeatured} onChange={(event) => updateForm("isFeatured", event.target.checked)} className="h-4 w-4 accent-brand-gold"/>
                  Feature this story
                </label>
                <label className="flex items-center gap-3 rounded-lg border border-neutral-border p-3 text-xs font-semibold text-brand-charcoal">
                  <input type="checkbox" checked={form.isActive} onChange={(event) => updateForm("isActive", event.target.checked)} className="h-4 w-4 accent-brand-gold"/>
                  Publish on website
                </label>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 border-t border-neutral-border pt-5">
              <button type="submit" disabled={saving || uploading} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-brand-charcoal px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-gold hover:text-brand-charcoal disabled:opacity-60">
                {saving ? <LoaderCircle size={17} className="animate-spin"/> : <Save size={17}/>}
                {saving ? "Saving..." : editingId ? "Update item" : "Save media item"}
              </button>
              <button type="button" onClick={startNewMedia} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-neutral-border px-5 py-3 text-sm font-semibold text-brand-charcoal hover:bg-brand-offwhite">Clear form</button>
            </div>
          </form>

          <section className="space-y-4">
            <div className="flex items-end justify-between gap-4">
              <div>
                <h2 className="font-heading text-xl font-bold text-brand-charcoal">Published and saved items</h2>
                <p className="mt-1 text-xs text-neutral-muted">Manage visibility, edit content or change its display order.</p>
              </div>
            </div>

            {sortedItems.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-neutral-border bg-white px-6 py-14 text-center">
                <Newspaper size={34} className="mx-auto text-brand-gold"/>
                <h3 className="mt-3 font-heading text-lg font-bold text-brand-charcoal">No media added yet</h3>
                <p className="mt-1 text-sm text-neutral-muted">Add your first Instagram post, YouTube video or company update above.</p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {sortedItems.map((item, index) => (
                  <article key={item.id} className="overflow-hidden rounded-xl border border-neutral-border bg-white">
                    <div className="relative flex h-44 items-center justify-center bg-brand-offwhite">
                      {item.thumbnailUrl ? <img src={item.thumbnailUrl} alt={item.title || "Media thumbnail"} className="h-full w-full object-cover"/> : <div className="text-brand-gold">{item.platform === "instagram" ? <Instagram size={36}/> : item.platform === "youtube" ? <Youtube size={38}/> : <Newspaper size={36}/>}</div>}
                      <span className={`absolute left-3 top-3 rounded-full px-3 py-1 text-[10px] font-bold uppercase ${item.isActive === false ? "bg-neutral-200 text-neutral-600" : "bg-green-100 text-green-800"}`}>{item.isActive === false ? "Hidden" : "Published"}</span>
                      {item.isFeatured && <span className="absolute right-3 top-3 rounded-full bg-brand-gold px-3 py-1 text-[10px] font-bold uppercase text-brand-charcoal">Featured</span>}
                    </div>
                    <div className="space-y-3 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-brand-gold">{item.platform} · {item.category || item.contentType}</span>
                        <span className="text-[10px] text-neutral-muted">Order {item.sortOrder || index + 1}</span>
                      </div>
                      <h3 className="font-heading text-base font-bold text-brand-charcoal">{item.title}</h3>
                      <p className="line-clamp-2 text-xs leading-5 text-neutral-muted">{item.description}</p>
                      <div className="flex flex-wrap gap-2 border-t border-neutral-border pt-3">
                        <button type="button" onClick={() => moveItem(index, -1)} disabled={index === 0} title="Move up" className="rounded-md border border-neutral-border p-2 text-neutral-muted hover:bg-brand-offwhite disabled:opacity-30"><ArrowUp size={15}/></button>
                        <button type="button" onClick={() => moveItem(index, 1)} disabled={index === sortedItems.length - 1} title="Move down" className="rounded-md border border-neutral-border p-2 text-neutral-muted hover:bg-brand-offwhite disabled:opacity-30"><ArrowDown size={15}/></button>
                        <button type="button" onClick={() => editMedia(item)} className="rounded-md border border-neutral-border px-3 py-2 text-xs font-semibold text-brand-charcoal hover:bg-brand-offwhite">Edit</button>
                        <button type="button" onClick={() => toggleActive(item)} className="rounded-md border border-neutral-border px-3 py-2 text-xs font-semibold text-brand-charcoal hover:bg-brand-offwhite">{item.isActive === false ? "Publish" : "Hide"}</button>
                        {safeUrl(item.url) && <a href={safeUrl(item.url)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 rounded-md border border-neutral-border px-3 py-2 text-xs font-semibold text-brand-charcoal hover:bg-brand-offwhite">Open <ExternalLink size={12}/></a>}
                        <button type="button" onClick={() => deleteMedia(item)} className="ml-auto rounded-md border border-brand-red/30 p-2 text-brand-red hover:bg-brand-red/10" title="Delete"><Trash2 size={15}/></button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
};

export default PresenceManager;
