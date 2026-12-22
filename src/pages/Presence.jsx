import React, { useEffect, useMemo, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import {
  ArrowDownRight,
  ArrowUpRight,
  Camera,
  Clapperboard,
  ExternalLink,
  LoaderCircle,
  Play,
  Sparkles,
  Video,
} from "lucide-react";

import { db } from "../firebase/firebase";

const INSTAGRAM_REEL_URL = "https://www.instagram.com/reel/DXhXW0dtS-9/";
const YOUTUBE_CHANNEL_URL = "https://www.youtube.com/@octa8Spaces";
const INSTAGRAM_EMBED_SCRIPT = "https://www.instagram.com/embed.js";

let instagramScriptPromise = null;

const safeHttpsUrl = (value) => {
  if (typeof value !== "string" || !value.trim()) return "";

  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "https:" ? parsed.href : "";
  } catch {
    return "";
  }
};

const getInstagramPermalink = (value) => {
  const safeUrl = safeHttpsUrl(value);
  if (!safeUrl) return "";

  try {
    const parsed = new URL(safeUrl);
    const hostname = parsed.hostname.toLowerCase().replace(/^www\./, "");
    if (!["instagram.com", "m.instagram.com"].includes(hostname)) return "";

    const match = parsed.pathname.match(/^\/(p|reel|tv)\/([\w-]+)\/?$/i);
    if (!match) return "";

    return `https://www.instagram.com/${match[1].toLowerCase()}/${match[2]}/`;
  } catch {
    return "";
  }
};

const getYouTubeDetails = (value) => {
  const safeUrl = safeHttpsUrl(value);
  if (!safeUrl) return null;

  try {
    const parsed = new URL(safeUrl);
    const hostname = parsed.hostname.toLowerCase().replace(/^www\./, "");
    const pathParts = parsed.pathname.split("/").filter(Boolean);
    let videoId = "";
    let isShort = false;

    if (hostname === "youtu.be") {
      videoId = pathParts[0] || "";
    } else if (["youtube.com", "m.youtube.com", "music.youtube.com"].includes(hostname)) {
      if (parsed.pathname === "/watch") {
        videoId = parsed.searchParams.get("v") || "";
      } else if (["shorts", "embed", "live"].includes(pathParts[0])) {
        videoId = pathParts[1] || "";
        isShort = pathParts[0] === "shorts";
      }
    } else {
      return null;
    }

    if (!/^[\w-]{6,20}$/.test(videoId)) return null;

    return {
      videoId,
      isShort,
      embedUrl: `https://www.youtube-nocookie.com/embed/${videoId}?rel=0&playsinline=1`,
    };
  } catch {
    return null;
  }
};

const loadInstagramEmbedScript = () => {
  if (typeof window === "undefined") return Promise.reject(new Error("Instagram embeds require a browser."));
  if (window.instgrm?.Embeds?.process) return Promise.resolve();

  if (!instagramScriptPromise) {
    instagramScriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = INSTAGRAM_EMBED_SCRIPT;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => {
        instagramScriptPromise = null;
        reject(new Error("Instagram embed script could not be loaded."));
      };
      document.body.appendChild(script);
    });
  }

  return instagramScriptPromise;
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

const formatDate = (item) => {
  const value = item.createdAt?.toDate
    ? item.createdAt.toDate()
    : item.publishedAt
      ? new Date(item.publishedAt)
      : null;

  if (!value || Number.isNaN(value.getTime())) return "";

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(value);
};

const InstagramEmbed = ({ url, title }) => {
  const permalink = getInstagramPermalink(url);
  const [scriptError, setScriptError] = useState(false);

  useEffect(() => {
    let active = true;
    setScriptError(false);

    if (!permalink) return undefined;

    loadInstagramEmbedScript()
      .then(() => {
        if (!active) return;
        window.instgrm?.Embeds?.process();
      })
      .catch((error) => {
        console.error("Instagram embed loading error:", error);
        if (active) setScriptError(true);
      });

    return () => {
      active = false;
    };
  }, [permalink]);

  if (!permalink) return null;

  return (
    <div className="instagram-embed-shell relative mx-auto w-full max-w-[540px] rounded-[22px] bg-white p-2 shadow-[0_18px_55px_rgba(27,23,25,0.12)] sm:p-3">
      <blockquote
        className="instagram-media !mx-auto !w-full !max-w-[540px] !min-w-0 !border-0 !bg-white"
        data-instgrm-permalink={permalink}
        data-instgrm-version="14"
      >
        <div className="flex min-h-[440px] flex-col items-center justify-center gap-4 rounded-xl bg-[#F7F6F3] px-6 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-brand-gold shadow-sm">
            <Camera size={24} />
          </span>
          <span className="text-sm font-semibold text-brand-charcoal">
            Loading Instagram post...
          </span>
          <a
            href={permalink}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-bold text-brand-gold underline underline-offset-4"
          >
            Open on Instagram
          </a>
        </div>
      </blockquote>

      {scriptError && (
        <p className="px-3 pb-3 text-center text-xs leading-5 text-neutral-muted">
          Instagram could not load inside this page. Use the button below to view the original post.
        </p>
      )}

      <a
        href={permalink}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-neutral-border px-4 py-3 text-xs font-bold text-brand-charcoal transition hover:border-brand-gold hover:text-brand-gold"
      >
        {title || "View on Instagram"} <ExternalLink size={14} />
      </a>
    </div>
  );
};

const YouTubeEmbed = ({ url, title, contentType }) => {
  const details = getYouTubeDetails(url);
  if (!details) return null;

  const isShort = contentType === "Short" || details.isShort;

  return (
    <div className={`mx-auto w-full ${isShort ? "max-w-[340px]" : "max-w-[820px]"}`}>
      <div className={`overflow-hidden rounded-[22px] bg-black shadow-[0_18px_55px_rgba(27,23,25,0.16)] ${isShort ? "aspect-[9/16]" : "aspect-video"}`}>
        <iframe
          src={details.embedUrl}
          title={title || "OCTA8 SPACES video"}
          className="h-full w-full border-0"
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
    </div>
  );
};

const PresenceStory = ({ item, index, reduceMotion }) => {
  const isInstagram = item.platform === "instagram";
  const externalUrl = isInstagram
    ? getInstagramPermalink(item.url)
    : safeHttpsUrl(item.url);
  const title = item.title?.trim() || (isInstagram ? "A moment from our Instagram" : "From our YouTube channel");
  const dateLabel = formatDate(item);

  return (
    <motion.article
      layout
      initial={reduceMotion ? false : { opacity: 0, y: 38 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: reduceMotion ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
      className="group relative overflow-hidden rounded-[28px] border border-[#E8E1DA] bg-white shadow-[0_14px_48px_rgba(27,23,25,0.06)] transition-shadow duration-500 hover:shadow-[0_24px_70px_rgba(27,23,25,0.12)]"
    >
      <div className="grid items-center lg:grid-cols-12">
        <div className={`relative bg-[#F0EDE7] p-3 sm:p-5 lg:col-span-7 ${index % 2 === 1 ? "lg:order-2" : ""}`}>
          <div className="pointer-events-none absolute left-7 top-7 z-10 flex items-center gap-2 rounded-full border border-white/70 bg-white/90 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-brand-charcoal shadow-sm backdrop-blur">
            {isInstagram ? <Camera size={13} /> : <Play size={13} />}
            {isInstagram ? "Instagram story" : item.contentType === "Short" ? "YouTube short" : "YouTube video"}
          </div>

          <div className="flex min-h-[360px] items-center justify-center py-10 sm:min-h-[430px] lg:min-h-[520px]">
            {isInstagram ? (
              <InstagramEmbed url={item.url} title={title} />
            ) : (
              <YouTubeEmbed url={item.url} title={title} contentType={item.contentType} />
            )}
          </div>
        </div>

        <div className={`relative px-7 py-9 sm:px-10 sm:py-12 lg:col-span-5 lg:px-11 ${index % 2 === 1 ? "lg:order-1" : ""}`}>
          <div className="mb-8 flex items-center justify-between gap-4">
            <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-brand-gold">
              OCTA8 SPACES / {String(index + 1).padStart(2, "0")}
            </span>
            {dateLabel && <span className="text-[10px] font-medium text-neutral-muted">{dateLabel}</span>}
          </div>

          <h3 className="max-w-xl font-heading text-2xl font-bold leading-[1.12] tracking-tight text-brand-charcoal sm:text-3xl lg:text-[2.5rem]">
            {title}
          </h3>

          {item.description && (
            <p className="mt-5 max-w-lg text-sm leading-7 text-neutral-muted sm:text-[15px]">
              {item.description}
            </p>
          )}

          <div className="mt-9 flex items-center gap-3 border-t border-neutral-border pt-6">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-offwhite text-brand-gold transition duration-300 group-hover:rotate-[-8deg] group-hover:bg-brand-gold group-hover:text-brand-charcoal">
              {isInstagram ? <Camera size={17} /> : <Video size={17} />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-charcoal">
                {isInstagram ? "Shared on Instagram" : "Published on YouTube"}
              </p>
              <p className="mt-1 text-[11px] text-neutral-muted">A story from our ongoing journey</p>
            </div>
            {externalUrl && (
              <a
                href={externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${title} on ${isInstagram ? "Instagram" : "YouTube"}`}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-neutral-border text-brand-charcoal transition duration-300 hover:border-brand-gold hover:bg-brand-gold hover:text-brand-charcoal"
              >
                <ArrowUpRight size={17} />
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
};

const Presence = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [activeFilter, setActiveFilter] = useState("all");
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    let cancelled = false;

    const loadItems = async () => {
      setLoading(true);
      try {
        const snapshot = await getDocs(collection(db, "presenceMedia"));
        const loadedItems = snapshot.docs
          .map((entry) => ({ id: entry.id, ...entry.data() }))
          .filter(
            (item) =>
              item.isActive !== false &&
              ["instagram", "youtube"].includes(item.platform) &&
              (item.platform === "instagram"
                ? Boolean(getInstagramPermalink(item.url))
                : Boolean(getYouTubeDetails(item.url)))
          )
          .sort((a, b) => getItemTime(b) - getItemTime(a));

        if (!cancelled) {
          setItems(loadedItems);
          setLoadError(false);
        }
      } catch (error) {
        console.error("Our Presence page load error:", error);
        if (!cancelled) setLoadError(true);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadItems();
    return () => {
      cancelled = true;
    };
  }, []);

  const visibleItems = useMemo(() => {
    if (activeFilter === "all") return items;
    return items.filter((item) => item.platform === activeFilter);
  }, [activeFilter, items]);

  const filters = [
    { value: "all", label: "All stories", count: items.length },
    { value: "instagram", label: "Instagram", count: items.filter((item) => item.platform === "instagram").length },
    { value: "youtube", label: "YouTube", count: items.filter((item) => item.platform === "youtube").length },
  ];

  return (
    <main className="overflow-hidden bg-brand-offwhite text-brand-charcoal">
      <section className="relative isolate overflow-hidden bg-brand-charcoal text-white">
        <div className="pointer-events-none absolute inset-0 opacity-[0.12]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.16) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.16) 1px, transparent 1px)", backgroundSize: "70px 70px" }} />
        <div className="pointer-events-none absolute -right-40 -top-48 h-[520px] w-[520px] rounded-full border border-brand-gold/25" />
        <div className="pointer-events-none absolute -right-20 -top-28 h-[360px] w-[360px] rounded-full border border-brand-gold/20" />
        <div className="pointer-events-none absolute -bottom-44 left-[32%] h-[480px] w-[480px] rounded-full bg-brand-gold/10 blur-[100px]" />

        <div className="relative mx-auto grid min-h-[510px] max-w-7xl items-end gap-12 px-5 pb-16 pt-28 sm:px-8 sm:pb-20 lg:grid-cols-[1.2fr_.8fr] lg:px-12 lg:pb-24">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/75 backdrop-blur">
              <Sparkles size={13} className="text-brand-gold" /> Life at OCTA8 SPACES
            </div>
            <h1 className="mt-7 font-heading text-[2.8rem] font-bold leading-[1.02] tracking-[-0.045em] sm:text-6xl lg:text-[5.2rem] text-white/75">
              The work.
              <br />
              <span className="text-brand-gold">The people.</span>
              <br />
              The stories.
            </h1>
            <p className="mt-7 max-w-xl text-sm leading-7 text-white/65 sm:text-base sm:leading-8">
              A collection of projects, progress and moments that bring our work to life. Watch the stories selected by our team.
            </p>
            <a
              href="#presence-stories"
              className="mt-9 inline-flex items-center gap-3 rounded-full bg-brand-gold px-6 py-3.5 text-xs font-bold text-brand-charcoal transition duration-300 hover:-translate-y-1 hover:bg-[#D9A34F]"
            >
              Explore our stories <ArrowDownRight size={16} />
            </a>
          </motion.div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, scale: 0.92, rotate: 3 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: reduceMotion ? 0 : 0.9, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="relative hidden min-h-[310px] items-center justify-center lg:flex"
          >
            <div className="relative flex h-[280px] w-[280px] items-center justify-center rounded-full border border-brand-gold/35 bg-white/[0.025] shadow-[0_0_100px_rgba(203,142,53,0.10)]">
              <div className="absolute inset-5 rounded-full border border-dashed border-white/15" />
              <div className="absolute inset-12 rounded-full border border-brand-gold/25" />
              <div className="flex h-28 w-28 items-center justify-center rounded-full bg-brand-gold text-brand-charcoal shadow-[0_0_60px_rgba(203,142,53,0.3)]">
                <Clapperboard size={42} strokeWidth={1.5} />
              </div>
              <span className="absolute -right-6 top-12 rounded-full border border-white/10 bg-[#292326] px-4 py-2 text-[9px] font-bold uppercase tracking-[0.18em] text-white/80">Projects</span>
              <span className="absolute -bottom-2 left-3 rounded-full border border-white/10 bg-[#292326] px-4 py-2 text-[9px] font-bold uppercase tracking-[0.18em] text-white/80">Progress</span>
              <span className="absolute -left-8 top-24 rounded-full border border-white/10 bg-[#292326] px-4 py-2 text-[9px] font-bold uppercase tracking-[0.18em] text-white/80">People</span>
            </div>
          </motion.div>
        </div>

        <div className="relative border-t border-white/10">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5 sm:px-8 lg:px-12">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/45">Follow our journey</p>
            <div className="flex flex-wrap gap-3">
              <a href={INSTAGRAM_REEL_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-xs font-semibold text-white/75 transition hover:text-brand-gold">
                <Camera size={15} /> Instagram <ArrowUpRight size={13} />
              </a>
              <span className="h-4 w-px bg-white/20" />
              <a href={YOUTUBE_CHANNEL_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-xs font-semibold text-white/75 transition hover:text-brand-gold">
                <Play size={15} /> YouTube <ArrowUpRight size={13} />
              </a>
            </div>
          </div>
        </div>
      </section>

      <section id="presence-stories" className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-20 lg:px-12 lg:py-24">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.6 }}
          transition={{ duration: reduceMotion ? 0 : 0.55 }}
          className="mb-9 flex flex-col justify-between gap-6 border-b border-neutral-border pb-7 md:flex-row md:items-end"
        >
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-brand-gold">A living journal</p>
            <h2 className="mt-3 font-heading text-3xl font-bold tracking-tight text-brand-charcoal sm:text-4xl">Stories from our journey</h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-neutral-muted">The latest moments, milestones and videos that the OCTA8 SPACES team has chosen to share.</p>
          </div>

          <div className="flex flex-wrap gap-2">
            {filters.map((filter) => (
              <button
                key={filter.value}
                type="button"
                onClick={() => setActiveFilter(filter.value)}
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-[11px] font-bold transition duration-300 ${activeFilter === filter.value ? "border-brand-charcoal bg-brand-charcoal text-white shadow-lg shadow-brand-charcoal/10" : "border-neutral-border bg-white text-neutral-muted hover:border-brand-gold hover:text-brand-charcoal"}`}
              >
                {filter.label}
                <span className={`rounded-full px-1.5 py-0.5 text-[9px] ${activeFilter === filter.value ? "bg-white/15 text-white" : "bg-brand-offwhite text-neutral-muted"}`}>{filter.count}</span>
              </button>
            ))}
          </div>
        </motion.div>

        {loading ? (
          <div className="flex min-h-72 items-center justify-center gap-3 text-sm text-neutral-muted">
            <LoaderCircle size={21} className="animate-spin text-brand-gold" /> Loading our stories...
          </div>
        ) : loadError ? (
          <div className="rounded-[24px] border border-neutral-border bg-white px-6 py-16 text-center">
            <p className="font-heading text-xl font-bold text-brand-charcoal">Our stories are temporarily unavailable.</p>
            <p className="mt-2 text-sm text-neutral-muted">Please refresh this page and try again.</p>
          </div>
        ) : visibleItems.length === 0 ? (
          <div className="rounded-[24px] border border-dashed border-neutral-border bg-white px-6 py-16 text-center">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-offwhite text-brand-gold"><Clapperboard size={25} /></span>
            <h3 className="mt-5 font-heading text-xl font-bold text-brand-charcoal">New stories are on the way.</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-7 text-neutral-muted">Our latest Instagram posts and YouTube videos will appear here when our team adds them.</p>
            <a href={YOUTUBE_CHANNEL_URL} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 text-xs font-bold text-brand-charcoal transition hover:text-brand-gold">Visit our YouTube channel <ArrowUpRight size={14} /></a>
          </div>
        ) : (
          <div className="space-y-8 sm:space-y-10">
            <AnimatePresence mode="popLayout">
              {visibleItems.map((item, index) => (
                <PresenceStory key={item.id} item={item} index={index} reduceMotion={reduceMotion} />
              ))}
            </AnimatePresence>
          </div>
        )}
      </section>

      <section className="relative overflow-hidden bg-[#EDE8E0]">
        <div className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full border border-brand-gold/20" />
        <div className="mx-auto flex max-w-7xl flex-col gap-6 px-5 py-12 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-12 lg:py-16">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-brand-gold">Stay connected</p>
            <h2 className="mt-2 font-heading text-2xl font-bold text-brand-charcoal sm:text-3xl">More of what we do, where we share it.</h2>
            <p className="mt-2 text-sm leading-6 text-neutral-muted">Follow OCTA8 SPACES for more projects, videos and updates.</p>
          </div>
          <a href={YOUTUBE_CHANNEL_URL} target="_blank" rel="noopener noreferrer" className="inline-flex w-fit items-center gap-3 rounded-full bg-brand-charcoal px-6 py-3.5 text-xs font-bold text-white transition duration-300 hover:-translate-y-1 hover:bg-brand-gold hover:text-brand-charcoal">
            Explore our YouTube <ArrowUpRight size={15} />
          </a>
        </div>
      </section>
    </main>
  );
};

export default Presence;
