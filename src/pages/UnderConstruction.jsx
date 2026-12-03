import React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import {
  Hammer,
  Sparkles,
  ArrowUpRight,
  ArrowLeft,
  Layers3,
  House,
  PanelsTopLeft,
} from "lucide-react";

const pageNames = {
  "/projects": "Our Projects",
  "/interiors": "Interior Solutions",
  "/solar/residential": "Residential Solar",
  "/solar/commercial": "Commercial Solar",
  "/solar/industrial": "Industrial Solar",
  "/contact": "Contact Us",
  "/about": "About OCTA8 SPACES",
};

const formatPageName = (pathname) => {
  const lastPart = pathname.split("/").filter(Boolean).pop();

  if (!lastPart) return "Our New Experience";

  return lastPart
    .replace(/-/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

const UnderConstruction = ({
  pageTitle,
  description,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  const currentTitle =
    pageTitle ||
    pageNames[location.pathname] ||
    formatPageName(location.pathname);

  const currentDescription =
    description ||
    `We're carefully putting together our ${currentTitle} experience. We're working on something worth exploring.`;

  const riseIn = {
    hidden: { opacity: 0, y: 25 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <main className="relative isolate flex min-h-[82vh] items-center overflow-hidden bg-brand-charcoal text-neutral-white">

      {/* Background decoration */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.04]"
        style={{
          backgroundImage: `
            linear-gradient(var(--brand-gold) 1px, transparent 1px),
            linear-gradient(90deg, var(--brand-gold) 1px, transparent 1px)
          `,
          backgroundSize: "60px 60px",
        }}
      />

      <div className="pointer-events-none absolute -left-40 top-0 -z-10 h-[450px] w-[450px] rounded-full bg-brand-gold/10 blur-[140px]" />

      <div className="pointer-events-none absolute -bottom-48 right-0 -z-10 h-[500px] w-[500px] rounded-full bg-brand-gold/10 blur-[140px]" />

      <div className="mx-auto grid w-full max-w-7xl items-center gap-14 px-5 py-20 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:px-10 lg:py-24">

        {/* LEFT CONTENT */}
        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            visible: {
              transition: {
                staggerChildren: reduceMotion ? 0 : 0.12,
              },
            },
          }}
          className="relative z-10 max-w-2xl"
        >

          {/* Status */}
          <motion.div
            variants={riseIn}
            transition={{ duration: reduceMotion ? 0 : 0.6 }}
            className="mb-8 inline-flex items-center gap-3 rounded-full border border-brand-gold/30 bg-brand-gold/10 px-4 py-2.5"
          >
            <span className="relative flex h-2.5 w-2.5">
              <motion.span
                animate={reduceMotion ? {} : { scale: [1, 1.8], opacity: [0.8, 0] }}
                transition={{
                  duration: 1.8,
                  repeat: Infinity,
                  ease: "easeOut",
                }}
                className="absolute inset-0 rounded-full bg-brand-gold"
              />
              <span className="relative h-2.5 w-2.5 rounded-full bg-brand-gold" />
            </span>

            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-brand-gold sm:text-xs">
              Something exciting is in the works
            </span>
          </motion.div>

          {/* Main heading */}
          <motion.p
            variants={riseIn}
            transition={{ duration: reduceMotion ? 0 : 0.6 }}
            className="mb-4 text-sm font-semibold uppercase tracking-[0.22em] text-brand-gold"
          >
            {currentTitle}
          </motion.p>

          <motion.h1
            variants={riseIn}
            transition={{ duration: reduceMotion ? 0 : 0.6 }}
            className="font-heading text-4xl font-bold leading-[1.12] tracking-tight text-neutral-white sm:text-5xl lg:text-[64px]"
          >
            We're building
            <br />
            <span className="text-brand-gold">
              something better.
            </span>
          </motion.h1>

          <motion.p
            variants={riseIn}
            transition={{ duration: reduceMotion ? 0 : 0.6 }}
            className="mt-7 max-w-lg text-sm leading-7 text-neutral-white/65 sm:text-base sm:leading-8"
          >
            {currentDescription}
          </motion.p>

          {/* Decorative process indicator */}
          <motion.div
            variants={riseIn}
            transition={{ duration: reduceMotion ? 0 : 0.6 }}
            className="mt-9 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs font-medium text-neutral-white/55"
          >
            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-gold" />
              Planning
            </span>

            <span className="h-px w-7 bg-neutral-white/20" />

            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-gold" />
              Designing
            </span>

            <span className="h-px w-7 bg-neutral-white/20" />

            <span className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-gold" />
              Building
            </span>
          </motion.div>

          {/* Buttons */}
          <motion.div
            variants={riseIn}
            transition={{ duration: reduceMotion ? 0 : 0.6 }}
            className="mt-11 flex flex-wrap items-center gap-4"
          >
            <Link
              to="/"
              className="group inline-flex items-center gap-3 rounded-full bg-brand-gold px-7 py-4 text-sm font-bold text-brand-charcoal transition-all duration-300 hover:bg-neutral-white"
            >
              <House size={17} />
              Back to Homepage
              <ArrowUpRight
                size={17}
                className="transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
              />
            </Link>

            <button
              type="button"
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 rounded-full border border-neutral-white/20 px-6 py-4 text-sm font-semibold text-neutral-white/80 transition-all duration-300 hover:border-brand-gold hover:text-brand-gold"
            >
              <ArrowLeft size={16} />
              Go Back
            </button>
          </motion.div>

          <motion.p
            variants={riseIn}
            transition={{ duration: reduceMotion ? 0 : 0.6 }}
            className="mt-10 text-xs tracking-wide text-neutral-white/35"
          >
            OCTA8 SPACES
            <span className="mx-2 text-brand-gold">•</span>
            Better spaces. Brighter possibilities.
          </motion.p>
        </motion.div>

        {/* RIGHT ANIMATED ILLUSTRATION */}
        <div className="relative mx-auto flex aspect-square w-full max-w-[510px] items-center justify-center">

          {/* Outer orbit */}
          <motion.div
            animate={reduceMotion ? {} : { rotate: 360 }}
            transition={{
              duration: 45,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute inset-[5%] rounded-full border border-dashed border-brand-gold/30"
          >
            <span className="absolute -top-2 left-1/2 h-4 w-4 -translate-x-1/2 rounded-full bg-brand-gold shadow-lg shadow-brand-gold/70" />
          </motion.div>

          {/* Middle orbit */}
          <motion.div
            animate={reduceMotion ? {} : { rotate: -360 }}
            transition={{
              duration: 35,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute inset-[17%] rounded-full border border-brand-gold/20"
          >
            <span className="absolute bottom-[12%] left-[8%] h-3 w-3 rounded-full bg-brand-gold" />
          </motion.div>

          {/* Center illustration */}
          <motion.div
            animate={
              reduceMotion
                ? {}
                : {
                    y: [0, -12, 0],
                  }
            }
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="relative z-10 flex h-[220px] w-[220px] flex-col items-center justify-center rounded-[42px] border border-brand-gold/30 bg-gradient-to-br from-brand-charcoal/90 to-brand-charcoal shadow-2xl shadow-brand-charcoal/60 sm:h-[260px] sm:w-[260px]"
          >
            <div className="absolute inset-3 rounded-[34px] border border-neutral-white/[0.07]" />

            <motion.div
              animate={reduceMotion ? {} : { rotate: [0, -7, 7, 0] }}
              transition={{
                duration: 5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="flex h-24 w-24 items-center justify-center rounded-3xl bg-brand-gold/15 text-brand-gold sm:h-28 sm:w-28"
            >
              <Hammer size={55} strokeWidth={1.3} />
            </motion.div>

            <div className="mt-6 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.23em] text-neutral-white/70">
              <Sparkles size={14} className="text-brand-gold" />
              In Progress
            </div>
          </motion.div>

          {/* Floating design card */}
          <motion.div
            animate={
              reduceMotion
                ? {}
                : {
                    y: [0, -10, 0],
                    rotate: [0, 2, 0],
                  }
            }
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute right-0 top-[18%] z-20 flex items-center gap-3 rounded-2xl border border-neutral-white/15 bg-brand-charcoal/95 p-4 shadow-xl backdrop-blur-xl sm:right-[1%]"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-gold/15 text-brand-gold">
              <PanelsTopLeft size={20} />
            </div>

            <div>
              <p className="text-xs font-semibold text-neutral-white">
                Thoughtful Design
              </p>
              <p className="mt-1 text-[10px] text-neutral-white/45">
                Every detail matters
              </p>
            </div>
          </motion.div>

          {/* Floating development card */}
          <motion.div
            animate={
              reduceMotion
                ? {}
                : {
                    y: [0, 9, 0],
                  }
            }
            transition={{
              duration: 4.5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute bottom-[17%] left-0 z-20 rounded-2xl border border-neutral-white/15 bg-brand-charcoal/95 p-4 shadow-xl backdrop-blur-xl sm:left-[1%]"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-gold/15 text-brand-gold">
                <Layers3 size={19} />
              </div>

              <div>
                <p className="text-xs font-semibold text-neutral-white">
                  Made with Purpose
                </p>
                <p className="mt-1 text-[10px] text-neutral-white/45">
                  Quality in every step
                </p>
              </div>
            </div>
          </motion.div>

          {/* Small decorative sparkles */}
          <motion.div
            animate={reduceMotion ? {} : { scale: [0.8, 1.25, 0.8], opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 3, repeat: Infinity }}
            className="absolute left-[25%] top-[12%] text-brand-gold"
          >
            <Sparkles size={24} />
          </motion.div>

          <motion.div
            animate={reduceMotion ? {} : { scale: [1, 0.7, 1], opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 4, repeat: Infinity }}
            className="absolute bottom-[12%] right-[22%] text-brand-gold"
          >
            <Sparkles size={17} />
          </motion.div>

        </div>
      </div>
    </main>
  );
};

export default UnderConstruction;