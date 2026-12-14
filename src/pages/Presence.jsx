import React, { useEffect, useMemo, useState } from "react";
import { collection, doc, getDoc, getDocs } from "firebase/firestore";
import {
  ArrowUpRight,
  CalendarDays,
  ExternalLink,
  UsersRound as Facebook,
  Camera as Instagram,
  BriefcaseBusiness as Linkedin,
  LoaderCircle,
  MapPin,
  Newspaper,
  Play,
  Radio,
  Sparkles,
  Video as Youtube,
} from "lucide-react";

import { db } from "../firebase/firebase";

const FILTERS = [
  { id: "all", label: "All updates" },
  { id: "instagram", label: "Instagram" },
  { id: "youtube", label: "YouTube" },
  { id: "update", label: "Company updates" },
];

const SOCIAL_PLATFORMS = [
  { key: "instagram", label: "Instagram", Icon: Instagram },
  { key: "youtube", label: "YouTube", Icon: Youtube },
  { key: "linkedin", label: "LinkedIn", Icon: Linkedin },
  { key: "facebook", label: "Facebook", Icon: Facebook },
];

const safeExternalUrl = (value) => {
  if (!value || typeof value !== "string") return "";
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "https:" ? parsed.href : "";
  } catch {
    return "";
  }
};

const getInstagramPermalink = (value) => {
  const safeUrl = safeExternalUrl(value);
  if (!safeUrl) return "";

  try {
    const parsed = new URL(safeUrl);
    if (!/(^|\.)instagram\.com$/i.test(parsed.hostname)) return "";
    const match = parsed.pathname.match(/^\/(p|reel|tv)\/([\w-]+)/i);
    if (!match) return "";
    return `https://www.instagram.com/${match[1].toLowerCase()}/${match[2]}/`;
  } catch {
    return "";
  }
};

const getYouTubeEmbedUrl = (value) => {
  const safeUrl = safeExternalUrl(value);
  if (!safeUrl) return "";

  try {
    const parsed = new URL(safeUrl);
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();
    let videoId = "";

    if (host === "youtu.be") {
      videoId = parsed.pathname.split("/").filter(Boolean)[0] || "";
    } else if (["youtube.com", "m.youtube.com", "music.youtube.com"].includes(host)) {
      if (parsed.pathname === "/watch") videoId = parsed.searchParams.get("v") || "";
      else {
        const parts = parsed.pathname.split("/").filter(Boolean);
        if (["shorts", "embed", "live"].includes(parts[0])) videoId = parts[1] || "";
      }
    } else {
      return "";
    }

    if (videoId && /^[\w-]{6,20}$/.test(videoId)) {
      return `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`;
    }

    const playlistId = parsed.searchParams.get("list");
    if (playlistId && /^[\w-]+$/.test(playlistId)) {
      return `https://www.youtube-nocookie.com/embed/videoseries?list=${playlistId}`;
    }

    return "";
  } catch {
    return "";
  }
};

const formatDate = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
};

function InstagramEmbed({ permalink }) {
  useEffect(() => {
    if (!permalink) return undefined;

    const processEmbeds = () => {
      if (window.instgrm?.Embeds?.process) {
        window.instgrm.Embeds.process();
      }
    };

    let script = document.querySelector('script[src="https://www.instagram.com/embed.js"]');

    if (!script) {
      script = document.createElement("script");
      script.src = "https://www.instagram.com/embed.js";
      script.async = true;
      script.defer = true;
      script.onload = processEmbeds;
      document.body.appendChild(script);
    } else if (window.instgrm?.Embeds?.process) {
      processEmbeds();
    } else {
      script.addEventListener("load", processEmbeds, { once: true });
    }

    return () => {
      if (script) script.removeEventListener("load", processEmbeds);
    };
  }, [permalink]);

  return (
    <div className="flex min-h-[420px] items-start justify-center overflow-hidden bg-white p-2 sm:min-h-[500px]">
      <blockquote
        className="instagram-media"
        data-instgrm-permalink={permalink}
        data-instgrm-version="14"
        style={{
          background: "#fff",
          border: 0,
          borderRadius: "12px",
          boxShadow: "none",
          margin: "0 auto",
          maxWidth: "540px",
          minWidth: "260px",
          padding: 0,
          width: "calc(100% - 4px)",
        }}
      />
    </div>
  );
}

function MediaCard({ item }) {
  const instagramUrl = item.platform === "instagram" ? getInstagramPermalink(item.url) : "";
  const youtubeUrl = item.platform === "youtube" ? getYouTubeEmbedUrl(item.url) : "";
  const externalUrl = safeExternalUrl(item.url);
  const isEmbeddable = Boolean(instagramUrl || youtubeUrl);
  const cover = item.thumbnailUrl || (youtubeUrl ? "" : "");

  return (
    <article className="overflow-hidden rounded-2xl border border-neutral-border bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg">
      {instagramUrl ? (
        <InstagramEmbed permalink={instagramUrl} />
      ) : youtubeUrl ? (
        <div className="aspect-video bg-brand-charcoal">
          <iframe
            src={youtubeUrl}
            title={item.title || "OCTA8 SPACES YouTube video"}
            className="h-full w-full border-0"
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
          />
        </div>
      ) : cover ? (
        <img
          src={cover}
          alt={item.title || "OCTA8 SPACES update"}
          loading="lazy"
          className="aspect-[4/3] w-full object-cover"
        />
      ) : (
        <div className="flex aspect-[4/3] items-center justify-center bg-gradient-to-br from-brand-charcoal to-[#3a3032] text-brand-gold">
          <Newspaper size={42} strokeWidth={1.2} />
        </div>
      )}

      <div className="p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-brand-gold/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-brand-charcoal">
            {item.category || (item.platform === "update" ? "Company update" : item.platform)}
          </span>
          {item.publishedAt && (
            <span className="inline-flex items-center gap-1.5 text-[11px] text-neutral-muted">
              <CalendarDays size={13} />
              {formatDate(item.publishedAt)}
            </span>
          )}
        </div>

        <h3 className="font-heading text-lg font-bold leading-snug text-brand-charcoal">
          {item.title}
        </h3>
        {item.description && (
          <p className="mt-2 line-clamp-3 text-sm leading-6 text-neutral-muted">
            {item.description}
          </p>
        )}

        {externalUrl && (
          <a
            href={externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 flex items-center gap-3 rounded-lg border border-neutral-border p-2.5 text-xs font-bold text-brand-charcoal transition hover:border-brand-gold hover:bg-brand-gold/5 hover:text-brand-gold"
          >
            {instagramUrl && cover && (
              <img src={cover} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-md object-cover" />
            )}
            <span className="min-w-0 flex-1">
              <span className="block">{instagramUrl ? "View on Instagram" : youtubeUrl ? "Watch on YouTube" : "Read more"}</span>
              {instagramUrl && <span className="mt-1 block font-normal text-neutral-muted">Use this preview if the embedded post is unavailable.</span>}
            </span>
            <ArrowUpRight size={15} />
          </a>
        )}

        {item.platform === "instagram" && !instagramUrl && (
          <p className="mt-3 text-xs text-amber-700">This Instagram URL could not be embedded. Please check the link in the admin manager.</p>
        )}
        {item.platform === "youtube" && !youtubeUrl && (
          <p className="mt-3 text-xs text-amber-700">This YouTube URL could not be embedded. Please check the link in the admin manager.</p>
        )}
      </div>
    </article>
  );
}

const Presence = () => {
  const [items, setItems] = useState([]);
  const [socialLinks, setSocialLinks] = useState({});
  const [activeFilter, setActiveFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const loadPresenceContent = async () => {
      try {
        const [mediaSnapshot, settingsSnapshot] = await Promise.all([
          getDocs(collection(db, "presenceMedia")),
          getDoc(doc(db, "presenceSettings", "socialLinks")),
        ]);

        const media = mediaSnapshot.docs
          .map((document) => ({ id: document.id, ...document.data() }))
          .filter((item) => item.isActive !== false)
          .sort((a, b) => {
            if (Boolean(a.isFeatured) !== Boolean(b.isFeatured)) {
              return a.isFeatured ? -1 : 1;
            }
            const orderDifference = Number(a.sortOrder || 0) - Number(b.sortOrder || 0);
            if (orderDifference !== 0) return orderDifference;
            return new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0);
          });

        if (!cancelled) {
          setItems(media);
          setSocialLinks(settingsSnapshot.exists() ? settingsSnapshot.data() : {});
          setLoadError("");
        }
      } catch (error) {
        console.error("Our Presence content loading error:", error);
        if (!cancelled) setLoadError("We couldn't load the latest updates right now. Please try again shortly.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadPresenceContent();
    return () => {
      cancelled = true;
    };
  }, []);

  const featuredItem = items.find((item) => item.isFeatured) || items[0];

  const filteredItems = useMemo(() => {
    const matches = activeFilter === "all"
      ? items
      : items.filter((item) => item.platform === activeFilter);

    // The featured story is already shown above the feed when "All updates" is selected.
    return activeFilter === "all" && featuredItem
      ? matches.filter((item) => item.id !== featuredItem.id)
      : matches;
  }, [activeFilter, featuredItem, items]);

  return (
    <main className="min-h-screen bg-brand-offwhite">
      {/* EDITORIAL HERO */}
      <section className="relative isolate overflow-hidden bg-brand-charcoal text-neutral-white">
        <div className="pointer-events-none absolute -right-24 -top-28 -z-10 h-96 w-96 rounded-full bg-brand-gold/15 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-44 left-0 -z-10 h-96 w-96 rounded-full bg-brand-red/10 blur-3xl" />
        <div className="mx-auto grid max-w-[1440px] gap-12 px-5 py-20 sm:px-8 sm:py-24 lg:grid-cols-[1.1fr_0.9fr] lg:items-end lg:px-12 lg:py-28">
          <div className="max-w-3xl">
            <p className="mb-6 inline-flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.22em] text-brand-gold sm:text-xs">
              <span className="h-px w-9 bg-brand-gold" />
              OCTA8 SPACES · Our Presence
            </p>
            <h1 className="font-heading text-5xl font-bold leading-[1.02] tracking-[-0.045em] text-neutral-white sm:text-6xl lg:text-7xl">
              Beyond spaces.
              <span className="mt-2 block text-brand-gold">Into stories.</span>
            </h1>
            <p className="mt-7 max-w-2xl text-sm leading-7 text-neutral-white/70 sm:text-base sm:leading-8">
              Explore the projects, people, ideas and moments that shape our journey. Follow our latest work and updates from across OCTA8 SPACES.
            </p>
            <a
              href="#latest-updates"
              className="mt-9 inline-flex min-h-12 items-center gap-3 rounded-md bg-brand-gold px-6 py-3 text-sm font-bold text-brand-charcoal transition hover:-translate-y-0.5 hover:bg-[#D9A34F]"
            >
              Explore our updates <ArrowUpRight size={17} />
            </a>
          </div>

          <div className="relative grid grid-cols-2 gap-3 lg:pb-2">
            <div className="rounded-2xl border border-neutral-white/10 bg-neutral-white/[0.06] p-5 backdrop-blur-sm sm:p-6">
              <Instagram size={25} className="text-brand-gold" />
              <p className="mt-5 font-heading text-lg font-bold">Social moments</p>
              <p className="mt-2 text-xs leading-5 text-neutral-white/55">Posts, Reels and the everyday work behind every project.</p>
            </div>
            <div className="mt-8 rounded-2xl border border-neutral-white/10 bg-neutral-white/[0.06] p-5 backdrop-blur-sm sm:p-6">
              <Youtube size={25} className="text-brand-gold" />
              <p className="mt-5 font-heading text-lg font-bold">Video stories</p>
              <p className="mt-2 text-xs leading-5 text-neutral-white/55">Walkthroughs, installations and useful ideas.</p>
            </div>
            <div className="col-span-2 flex items-center gap-4 rounded-2xl border border-brand-gold/20 bg-brand-gold/10 p-5 sm:p-6">
              <Sparkles size={25} className="shrink-0 text-brand-gold" />
              <div>
                <p className="font-heading text-lg font-bold">Projects. Progress. Possibilities.</p>
                <p className="mt-1 text-xs leading-5 text-neutral-white/65">A closer look at what we're creating and where we're going.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SOCIAL CHANNELS */}
      <section className="mx-auto max-w-[1440px] px-5 py-10 sm:px-8 lg:px-12 lg:py-14">
        <div className="flex flex-col justify-between gap-4 border-b border-neutral-border pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-gold sm:text-xs">Stay connected</p>
            <h2 className="mt-2 font-heading text-2xl font-bold text-brand-charcoal sm:text-3xl">Follow our journey</h2>
          </div>
          <p className="max-w-lg text-sm leading-6 text-neutral-muted">Find OCTA8 SPACES on your preferred platform and stay close to our latest work.</p>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {SOCIAL_PLATFORMS.map(({ key, label, Icon }) => {
            const href = safeExternalUrl(socialLinks[key]);
            return (
              <a
                key={key}
                href={href || undefined}
                target={href ? "_blank" : undefined}
                rel={href ? "noopener noreferrer" : undefined}
                aria-disabled={!href}
                className={`flex items-center justify-between rounded-xl border border-neutral-border bg-white p-4 transition ${href ? "hover:-translate-y-0.5 hover:border-brand-gold hover:shadow-sm" : "cursor-default opacity-60"}`}
              >
                <span className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-gold/10 text-brand-charcoal"><Icon size={20}/></span>
                  <span className="text-sm font-bold text-brand-charcoal">{label}</span>
                </span>
                {href ? <ArrowUpRight size={17} className="text-brand-gold"/> : <span className="text-[10px] text-neutral-muted">Coming soon</span>}
              </a>
            );
          })}
        </div>
      </section>

      {/* FEATURED STORY */}
      {!loading && featuredItem && (
        <section className="mx-auto max-w-[1440px] px-5 pb-12 sm:px-8 lg:px-12">
          <div className="mb-5 flex items-center gap-3">
            <span className="h-px w-8 bg-brand-gold" />
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-gold">Featured story</p>
          </div>
          <div className="grid overflow-hidden rounded-2xl border border-neutral-border bg-white shadow-sm lg:grid-cols-[1.1fr_0.9fr]">
            <div className="relative min-h-[250px] bg-brand-charcoal sm:min-h-[360px]">
              {featuredItem.thumbnailUrl ? (
                <img src={featuredItem.thumbnailUrl} alt={featuredItem.title || "Featured OCTA8 SPACES story"} className="absolute inset-0 h-full w-full object-cover" loading="lazy"/>
              ) : (
                <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-brand-charcoal to-[#413638] text-brand-gold"><Radio size={58} strokeWidth={1}/></div>
              )}
              <span className="absolute left-5 top-5 rounded-full bg-brand-charcoal/80 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-neutral-white">Featured</span>
            </div>
            <div className="flex flex-col justify-center p-6 sm:p-10 lg:p-12">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-gold">{featuredItem.category || "OCTA8 SPACES"}</p>
              <h2 className="mt-3 font-heading text-2xl font-bold leading-tight text-brand-charcoal sm:text-3xl">{featuredItem.title}</h2>
              <p className="mt-4 text-sm leading-7 text-neutral-muted">{featuredItem.description || "Explore this update from OCTA8 SPACES."}</p>
              <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-neutral-muted">
                {featuredItem.publishedAt && <span className="inline-flex items-center gap-1.5"><CalendarDays size={14}/>{formatDate(featuredItem.publishedAt)}</span>}
                <span className="capitalize">{featuredItem.platform === "update" ? "Company update" : featuredItem.platform}</span>
              </div>
              {safeExternalUrl(featuredItem.url) && (
                <a href={safeExternalUrl(featuredItem.url)} target="_blank" rel="noopener noreferrer" className="mt-7 inline-flex w-fit items-center gap-2 rounded-md bg-brand-charcoal px-5 py-3 text-xs font-bold text-neutral-white transition hover:bg-brand-gold hover:text-brand-charcoal">
                  View story <ArrowUpRight size={15}/>
                </a>
              )}
            </div>
          </div>
        </section>
      )}

      {/* COMBINED MEDIA FEED */}
      <section id="latest-updates" className="mx-auto max-w-[1440px] px-5 pb-20 sm:px-8 lg:px-12 lg:pb-24">
        <div className="flex flex-col justify-between gap-5 border-b border-neutral-border pb-6 md:flex-row md:items-end">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-gold sm:text-xs">The latest from us</p>
            <h2 className="mt-2 font-heading text-2xl font-bold text-brand-charcoal sm:text-3xl">Updates & media</h2>
            <p className="mt-2 text-sm text-neutral-muted">One place for our social posts, videos and company news.</p>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filter media feed">
            {FILTERS.map((filter) => (
              <button
                key={filter.id}
                type="button"
                onClick={() => setActiveFilter(filter.id)}
                aria-pressed={activeFilter === filter.id}
                className={`rounded-full px-4 py-2 text-xs font-semibold transition ${activeFilter === filter.id ? "bg-brand-charcoal text-neutral-white" : "border border-neutral-border bg-white text-neutral-muted hover:border-brand-gold hover:text-brand-charcoal"}`}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-neutral-muted"><LoaderCircle size={21} className="animate-spin text-brand-gold"/> Loading our latest updates...</div>
        ) : loadError ? (
          <div role="alert" className="mt-8 rounded-xl border border-brand-red/20 bg-white p-8 text-center text-sm text-neutral-muted">{loadError}</div>
        ) : filteredItems.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-neutral-border bg-white px-6 py-16 text-center">
            <Newspaper size={38} className="mx-auto text-brand-gold"/>
            <h3 className="mt-4 font-heading text-xl font-bold text-brand-charcoal">New stories are on the way</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-neutral-muted">We're preparing our latest projects, videos and updates. Follow our social channels to stay connected.</p>
          </div>
        ) : (
          <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {filteredItems.map((item) => <MediaCard key={item.id} item={item}/>) }
          </div>
        )}
      </section>

      {/* SERVICE PRESENCE STRIP */}
      <section className="bg-brand-charcoal text-neutral-white">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-4 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-12">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-gold/15 text-brand-gold"><MapPin size={21}/></span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-gold">Our service presence</p>
              <p className="mt-1 text-sm font-semibold text-neutral-white">Telangana · Andhra Pradesh · Puducherry</p>
            </div>
          </div>
          <p className="max-w-xl text-xs leading-6 text-neutral-white/55">Wherever your next project takes shape, we'd be happy to hear from you.</p>
        </div>
      </section>
    </main>
  );
};

export default Presence;
