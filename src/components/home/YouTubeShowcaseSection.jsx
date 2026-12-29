import React, { useEffect, useMemo, useRef, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Pause,
  Play,
  Video,
} from "lucide-react";

import { db } from "../../firebase/firebase";

const YOUTUBE_CHANNEL_URL = "https://www.youtube.com/@octa8Spaces";
const SLIDE_DURATION = 9000;

const safeHttpsUrl = (value) => {
  if (typeof value !== "string" || !value.trim()) return "";

  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "https:" ? parsed.href : "";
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

const YouTubeShowcaseSection = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);
  const sectionRef = useRef(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    let cancelled = false;

    const loadYouTubeVideos = async () => {
      try {
        const snapshot = await getDocs(collection(db, "presenceMedia"));
        const videos = snapshot.docs
          .map((entry) => ({ id: entry.id, ...entry.data() }))
          .filter((item) => item.isActive !== false && item.platform === "youtube")
          .map((item) => ({ ...item, youtube: getYouTubeDetails(item.url) }))
          .filter((item) => Boolean(item.youtube))
          .sort((a, b) => getItemTime(b) - getItemTime(a));

        if (!cancelled) {
          setItems(videos);
          setActiveIndex(0);
        }
      } catch (error) {
        console.error("Homepage YouTube videos could not be loaded:", error);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadYouTubeVideos();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    if (!("IntersectionObserver" in window)) {
      setIsInView(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.2 }
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  const activeItem = items[activeIndex] || null;
  const activeTitle = activeItem?.title?.trim() || "A look inside OCTA8 SPACES";
  const activeDescription = activeItem?.description?.trim()
    || "See our ideas, projects and work come to life.";
  const activeVideoUrl = activeItem?.url || YOUTUBE_CHANNEL_URL;
  const activeVideoId = activeItem?.youtube?.videoId || "";
  const isShort = Boolean(activeItem?.youtube?.isShort || activeItem?.contentType === "Short");

  useEffect(() => {
    setPosterFailed(false);
  }, [activeIndex]);

  useEffect(() => {
    if (
      items.length < 2 ||
      isPlaying ||
      isPaused ||
      isHovered ||
      !isInView ||
      reduceMotion
    ) {
      return undefined;
    }

    const timer = window.setTimeout(() => {
      setActiveIndex((current) => (current + 1) % items.length);
    }, SLIDE_DURATION);

    return () => window.clearTimeout(timer);
  }, [activeIndex, isHovered, isInView, isPaused, isPlaying, items.length, reduceMotion]);

  const videoNumber = useMemo(
    () => String(activeIndex + 1).padStart(2, "0"),
    [activeIndex]
  );

  const changeSlide = (nextIndex) => {
    if (!items.length) return;
    setActiveIndex((nextIndex + items.length) % items.length);
    setIsPlaying(false);
  };

  const handlePlay = () => {
    setIsPlaying(true);
    setIsPaused(true);
  };

  // Do not render an empty section when no active YouTube videos exist.
  if (loading || items.length === 0 || !activeItem) return null;

  return (
    <section
      ref={sectionRef}
      id="youtube-showcase"
      className="relative isolate flex min-h-[90svh] items-center overflow-hidden bg-brand-charcoal py-16 text-white sm:py-20 lg:py-24"
    >
      <div className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-brand-gold/10 blur-[130px]" />
      <div className="pointer-events-none absolute -bottom-56 -left-40 h-[460px] w-[460px] rounded-full border border-brand-gold/15" />

      <div className="relative mx-auto w-full max-w-[1500px] px-5 sm:px-8 lg:px-12">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: reduceMotion ? 0 : 0.6 }}
          className="mb-8 flex flex-col justify-between gap-6 md:mb-10 md:flex-row md:items-end"
        >
          <div className="max-w-3xl">
            <div className="mb-4 flex items-center gap-3">
              <span className="h-px w-9 bg-brand-gold" />
              <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-brand-gold sm:text-xs">
                OCTA8 SPACES / In motion
              </span>
            </div>
            <h2 className="font-heading text-3xl font-bold leading-[1.04] tracking-[-0.04em] text-white sm:text-4xl lg:text-5xl">
              See what we
              <span className="text-brand-gold"> bring to life.</span>
            </h2>
            <p className="mt-4 max-w-xl text-sm leading-7 text-white/60 sm:text-base">
              Projects, ideas and real moments from the OCTA8 SPACES journey.
            </p>
          </div>

          <a
            href={YOUTUBE_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit shrink-0 items-center gap-3 border-b border-brand-gold pb-2 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:text-brand-gold"
          >
            Visit our YouTube channel <ArrowUpRight size={16} />
          </a>
        </motion.div>

        <div
          className="grid overflow-hidden border border-white/10 bg-[#211C1F] shadow-[0_30px_90px_rgba(0,0,0,0.28)] lg:grid-cols-[minmax(0,1fr)_340px]"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <div className="relative flex min-h-[260px] items-center justify-center bg-black sm:min-h-[380px] lg:min-h-[480px]">
            <div className={isShort ? "relative mx-auto h-[min(72svh,680px)] aspect-[9/16] max-w-full overflow-hidden bg-black" : "relative aspect-video w-full overflow-hidden bg-black"}>
              {isPlaying ? (
                <iframe
                  key={activeVideoId}
                  src={`${activeItem.youtube.embedUrl}&autoplay=1`}
                  title={activeTitle}
                  className="absolute inset-0 h-full w-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  referrerPolicy="strict-origin-when-cross-origin"
                  allowFullScreen
                />
              ) : (
                <button
                  type="button"
                  onClick={handlePlay}
                  aria-label={`Play ${activeTitle}`}
                  className="group absolute inset-0 h-full w-full overflow-hidden text-left"
                >
                  {!posterFailed && (
                    <img
                      src={`https://img.youtube.com/vi/${activeVideoId}/${posterFailed ? "hqdefault" : "maxresdefault"}.jpg`}
                      alt=""
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.025]"
                      onError={() => setPosterFailed(true)}
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/5 to-black/15 transition-colors group-hover:from-black/85" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-gold text-brand-charcoal shadow-[0_0_55px_rgba(203,142,53,0.35)] transition duration-300 group-hover:scale-110 sm:h-20 sm:w-20">
                      <Play size={27} fill="currentColor" className="ml-1" />
                    </span>
                  </div>
                  <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4 sm:bottom-7 sm:left-7 sm:right-7">
                    <div>
                      <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-brand-gold sm:text-[10px]">
                        Watch the story
                      </p>
                      <p className="mt-1 max-w-xl font-heading text-lg font-semibold leading-tight text-white sm:text-2xl">
                        {activeTitle}
                      </p>
                    </div>
                    <span className="hidden shrink-0 items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-white/80 sm:inline-flex">
                      Play video <Play size={13} fill="currentColor" />
                    </span>
                  </div>
                </button>
              )}
            </div>

            <span className="pointer-events-none absolute left-4 top-4 inline-flex items-center gap-2 border border-white/15 bg-black/45 px-3 py-2 text-[9px] font-bold uppercase tracking-[0.16em] text-white backdrop-blur sm:left-6 sm:top-6">
              <Video size={14} className="text-brand-gold" /> YouTube feature
            </span>
          </div>

          <div className="flex flex-col justify-between border-t border-white/10 px-6 py-7 sm:px-8 sm:py-9 lg:border-l lg:border-t-0 lg:px-8 lg:py-10">
            <motion.div
              key={activeItem.id}
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.35 }}
            >
              <div className="flex items-center justify-between gap-3">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-gold">
                  Featured video / {videoNumber}
                </p>
                <p className="text-[10px] tabular-nums text-white/40">
                  {videoNumber} / {String(items.length).padStart(2, "0")}
                </p>
              </div>

              <h3 className="mt-7 font-heading text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl">
                {activeTitle}
              </h3>
              <p className="mt-4 text-sm leading-7 text-white/55">
                {activeDescription}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-2">
                <span className="border border-brand-gold/30 bg-brand-gold/10 px-3 py-1.5 text-[9px] font-bold uppercase tracking-[0.16em] text-brand-gold">
                  {isShort ? "YouTube Short" : "YouTube video"}
                </span>
                <span className="text-[10px] text-white/35">OCTA8 SPACES</span>
              </div>
            </motion.div>

            <div className="mt-9 border-t border-white/10 pt-6">
              <div className="flex items-center justify-between gap-3">
                {isPlaying ? (
                  <button
                    type="button"
                    onClick={() => setIsPlaying(false)}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-white/75 transition hover:text-brand-gold"
                  >
                    <ExternalLink size={14} /> Back to preview
                  </button>
                ) : (
                  <a
                    href={activeVideoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs font-semibold text-white/75 transition hover:text-brand-gold"
                  >
                    Watch on YouTube <ArrowUpRight size={14} />
                  </a>
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => changeSlide(activeIndex - 1)}
                    aria-label="Previous video"
                    className="flex h-10 w-10 items-center justify-center border border-white/15 text-white transition hover:border-brand-gold hover:bg-brand-gold hover:text-brand-charcoal"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    type="button"
                    onClick={() => changeSlide(activeIndex + 1)}
                    aria-label="Next video"
                    className="flex h-10 w-10 items-center justify-center border border-white/15 text-white transition hover:border-brand-gold hover:bg-brand-gold hover:text-brand-charcoal"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>

              {items.length > 1 && (
                <div className="mt-6">
                  <div className="flex gap-1.5" aria-label="Choose a video">
                    {items.map((item, index) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => changeSlide(index)}
                        aria-label={`Show video ${index + 1}: ${item.title || "YouTube video"}`}
                        aria-current={index === activeIndex ? "true" : undefined}
                        className={`h-1.5 flex-1 transition-colors ${index === activeIndex ? "bg-brand-gold" : "bg-white/20 hover:bg-white/45"}`}
                      />
                    ))}
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-3">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-white/35">
                      {isPlaying ? "Rotation paused while video plays" : isPaused ? "Auto rotation paused" : "Videos change automatically"}
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsPaused((current) => !current)}
                      className="inline-flex items-center gap-1.5 text-[10px] font-bold text-white/65 transition hover:text-brand-gold"
                    >
                      {isPaused ? <Play size={12} /> : <Pause size={12} />}
                      {isPaused ? "Resume" : "Pause"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-[9px] font-semibold uppercase tracking-[0.18em] text-white/35">
          <span>Ideas in action. Stories in motion.</span>
          <span>{items.length} {items.length === 1 ? "video" : "videos"} from our channel</span>
        </div>
      </div>
    </section>
  );
};

export default YouTubeShowcaseSection;
