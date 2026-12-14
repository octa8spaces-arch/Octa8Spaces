import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { doc, getDoc } from "firebase/firestore";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Check,
  Compass,
  MapPin,
  Search,
  Sun,
} from "lucide-react";

import { states as indiaStates } from "vardhan-maps/data";
import { db } from "../../firebase/firebase";
import { DEFAULT_REGIONS } from "../../admincomponents/AboutUs/footprintData";

const VERTICALS = {
  solar: {
    id: "solar",
    label: "Solar Energy",
    eyebrow: "01 / CLEAN POWER",
    headline: "Make every roof work harder.",
    summary:
      "Practical solar solutions for homes, businesses, and industries — from system planning and installation to net-metering and subsidy guidance.",
    highlights: [
      "Residential rooftop and PM Surya Ghar support",
      "Commercial and industrial system planning",
      "Net-metering and documentation assistance",
    ],
    ctaLabel: "Explore solar solutions",
    ctaPath: "/solar",
    icon: Sun,
  },
  interiors: {
    id: "interiors",
    label: "Interior Solutions",
    eyebrow: "02 / LIVING & WORKSPACES",
    headline: "Spaces that feel as good as they function.",
    summary:
      "Thoughtful residential and commercial interiors shaped around clean geometry, purposeful layouts, and finishes that feel considered.",
    highlights: [
      "Residential and commercial interiors",
      "Space planning and functional layouts",
      "Modern finishes and practical execution",
    ],
    ctaLabel: "Explore interior solutions",
    ctaPath: "/interiors",
    icon: Compass,
  },
};

const MAP_WIDTH = 760;
const MAP_HEIGHT = 790;
const MAP_PADDING = 26;

const normaliseName = (value = "") =>
  String(value)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]/g, "");

const collectPositions = (value, output = []) => {
  if (!Array.isArray(value)) return output;

  if (
    value.length >= 2 &&
    typeof value[0] === "number" &&
    typeof value[1] === "number"
  ) {
    output.push(value);
    return output;
  }

  value.forEach((item) => collectPositions(item, output));
  return output;
};

const geometryToPath = (geometry, project) => {
  if (!geometry) return "";

  const polygons =
    geometry.type === "Polygon"
      ? [geometry.coordinates]
      : geometry.type === "MultiPolygon"
        ? geometry.coordinates
        : [];

  return polygons
    .map((polygon) =>
      polygon
        .map((ring) => {
          if (!Array.isArray(ring) || ring.length < 3) return "";

          const commands = ring.map((position, index) => {
            const [x, y] = project(position);
            return `${index === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
          });

          return `${commands.join(" ")} Z`;
        })
        .filter(Boolean)
        .join(" ")
    )
    .filter(Boolean)
    .join(" ");
};

const buildIndiaMap = () => {
  const features = Array.isArray(indiaStates?.features)
    ? indiaStates.features
    : [];

  const positions = features.flatMap((feature) =>
    collectPositions(feature.geometry?.coordinates)
  );

  if (!positions.length) return { features: [], project: null };

  const longitudes = positions.map((position) => position[0]);
  const latitudes = positions.map((position) => position[1]);

  const minLongitude = Math.min(...longitudes);
  const maxLongitude = Math.max(...longitudes);
  const minLatitude = Math.min(...latitudes);
  const maxLatitude = Math.max(...latitudes);

  const longitudeSpan = Math.max(maxLongitude - minLongitude, 0.001);
  const latitudeSpan = Math.max(maxLatitude - minLatitude, 0.001);

  // Fit the complete country, including island territories, into one SVG viewBox.
  const scale = Math.min(
    (MAP_WIDTH - MAP_PADDING * 2) / longitudeSpan,
    (MAP_HEIGHT - MAP_PADDING * 2) / latitudeSpan
  );

  const renderedWidth = longitudeSpan * scale;
  const renderedHeight = latitudeSpan * scale;
  const offsetX = (MAP_WIDTH - renderedWidth) / 2;
  const offsetY = (MAP_HEIGHT - renderedHeight) / 2;

  const project = ([longitude, latitude]) => [
    offsetX + (longitude - minLongitude) * scale,
    offsetY + (maxLatitude - latitude) * scale,
  ];

  return {
    features: features
      .map((feature) => {
        const name = feature.properties?.name || feature.properties?.NAME_1;

        return {
          id: normaliseName(name || ""),
          name: name || "Unnamed region",
          path: geometryToPath(feature.geometry, project),
        };
      })
      .filter((feature) => feature.id && feature.path),
    project,
  };
};

const INDIA_MAP = buildIndiaMap();
const MAP_FEATURES = INDIA_MAP.features;

// A visible locator for Puducherry's main coastal enclave. The UT also
// includes geographically separate enclaves, which are too small to pick
// reliably at the full-India overview scale.
const PUDUCHERRY_MAP_POINT = INDIA_MAP.project
  ? INDIA_MAP.project([79.8083, 11.9416])
  : null;

const IndiaPresenceMap = ({
  features,
  regionsById,
  selectedId,
  hoveredStateId,
  puducherryPoint,
  onSelect,
  onHover,
}) => {
  return (
    <svg
      viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
      role="group"
      aria-label="Interactive map of India. Select a state or union territory."
      className="mx-auto block h-auto max-h-[510px] w-full overflow-visible"
    >
      <defs>
        <filter id="presence-map-glow" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {features.map((feature) => {
        const isSelected = feature.id === selectedId;
        const isHovered = feature.id === hoveredStateId;
        const isListed = regionsById.has(feature.id);

        return (
          <path
            key={feature.id}
            d={feature.path}
            role="button"
            tabIndex={0}
            aria-label={`Select ${feature.name}${isListed ? ", published presence information available" : ""}`}
            aria-pressed={isSelected}
            onClick={() => onSelect(feature.id)}
            onMouseEnter={() => onHover(feature.id)}
            onMouseLeave={() => onHover("")}
            onFocus={() => onHover(feature.id)}
            onBlur={() => onHover("")}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onSelect(feature.id);
              }
            }}
            fill={isSelected ? (isListed ? "#E8B65E" : "#DDE6E3") : isHovered ? "#E8B65E" : isListed ? "#BD842F" : "#F1F4F1"}
            stroke={isSelected ? "#FFFFFF" : isHovered ? "#FFFFFF" : "#65716F"}
            strokeWidth={isSelected ? 2.2 : 1.15}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            filter={isSelected && isListed ? "url(#presence-map-glow)" : undefined}
            className="cursor-pointer outline-none transition-[fill,stroke] duration-200 hover:fill-[#E8B65E] focus:fill-[#E8B65E]"
          >
            <title>
              {feature.name}
              {isListed ? " — OCTA8 SPACES presence details" : " — select to view regional information"}
            </title>
          </path>
        );
      })}
      {puducherryPoint && (
        <g
          role="button"
          tabIndex={0}
          aria-label="Select Puducherry. Highlighted locator for the small Union Territory."
          aria-pressed={selectedId === "puducherry"}
          onClick={() => onSelect("puducherry")}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              onSelect("puducherry");
            }
          }}
          className="cursor-pointer outline-none"
        >
          <title>Puducherry locator — select to view regional presence</title>
          <circle
            cx={puducherryPoint[0]}
            cy={puducherryPoint[1]}
            r={selectedId === "puducherry" ? 13 : 10}
            fill="#E8B65E"
            fillOpacity="0.24"
            stroke="#E8B65E"
            strokeWidth="1.4"
          />
          <circle
            cx={puducherryPoint[0]}
            cy={puducherryPoint[1]}
            r="4.2"
            fill="#E8B65E"
            stroke="#172326"
            strokeWidth="1.4"
          />
          <path
            d={`M ${puducherryPoint[0] + 7} ${puducherryPoint[1] - 5} L ${puducherryPoint[0] + 22} ${puducherryPoint[1] - 22}`}
            fill="none"
            stroke="#E8B65E"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <rect
            x={puducherryPoint[0] + 18}
            y={puducherryPoint[1] - 39}
            width="112"
            height="25"
            rx="12.5"
            fill="#172326"
            stroke="#E8B65E"
            strokeWidth="1"
          />
          <text
            x={puducherryPoint[0] + 74}
            y={puducherryPoint[1] - 23}
            textAnchor="middle"
            fill="#F8D99E"
            fontSize="10"
            fontWeight="700"
            letterSpacing="1"
          >
            PUDUCHERRY
          </text>
        </g>
      )}
    </svg>
  );
};

const BusinessFootprintSection = () => {
  const [activeVerticalKey, setActiveVerticalKey] = useState("solar");
  const [regions, setRegions] = useState(DEFAULT_REGIONS);
  const [activeStateId, setActiveStateId] = useState("telangana");
  const [hoveredStateId, setHoveredStateId] = useState("");

  const mapFeatures = MAP_FEATURES;

  const regionsWithMapCodes = useMemo(() => {
    return regions
      .map((region) => {
        const matchedFeature = mapFeatures.find(
          (feature) => normaliseName(feature.name) === normaliseName(region.name)
        );

        return {
          ...region,
          resolvedMapStateId:
            (region.mapStateId && normaliseName(region.mapStateId)) || matchedFeature?.id || "",
        };
      })
      .filter((region) => region.resolvedMapStateId);
  }, [regions, mapFeatures]);

  const regionsById = useMemo(
    () => new Map(regionsWithMapCodes.map((region) => [region.resolvedMapStateId, region])),
    [regionsWithMapCodes]
  );

  const sortedMapFeatures = useMemo(
    () => [...mapFeatures].sort((a, b) => a.name.localeCompare(b.name)),
    [mapFeatures]
  );

  const activeVertical = VERTICALS[activeVerticalKey];
  const ActiveVerticalIcon = activeVertical.icon;
  const selectedState = mapFeatures.find((feature) => feature.id === activeStateId);
  const activeRegion = regionsById.get(activeStateId);

  const officeCount = regionsWithMapCodes.reduce(
    (total, region) => total + (Array.isArray(region.offices) ? region.offices.length : 0),
    0
  );
  const branchCount = regionsWithMapCodes.reduce(
    (total, region) => total + (Array.isArray(region.branches) ? region.branches.length : 0),
    0
  );

  useEffect(() => {
    let mounted = true;

    const fetchRegions = async () => {
      try {
        const snapshot = await getDoc(doc(db, "aboutPage", "footprint"));
        if (!mounted || !snapshot.exists()) return;

        const data = snapshot.data();
        if (Array.isArray(data.regions) && data.regions.length > 0) {
          setRegions(data.regions);

          const firstMappedRegion = data.regions.find((region) => {
            if (region.mapStateId) return true;
            return mapFeatures.some(
              (feature) => normaliseName(feature.name) === normaliseName(region.name)
            );
          });

          if (firstMappedRegion) {
            const matchedFeature = mapFeatures.find(
              (feature) => normaliseName(feature.name) === normaliseName(firstMappedRegion.name)
            );
            setActiveStateId(
              (firstMappedRegion.mapStateId && normaliseName(firstMappedRegion.mapStateId)) ||
                matchedFeature?.id ||
                "telangana"
            );
          }
        }
      } catch (error) {
        console.error("Error loading business footprint:", error);
      }
    };

    fetchRegions();

    return () => {
      mounted = false;
    };
  }, [mapFeatures]);

  return (
    <section className="relative isolate overflow-hidden border-t border-neutral-border bg-brand-offwhite py-16 sm:py-20 lg:py-24">
      {/* Soft architectural background detail */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-brand-gold/[0.07] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 bottom-0 h-[28rem] w-[28rem] rounded-full bg-[#9CB7AC]/20 blur-3xl"
      />

      <div className="relative mx-auto max-w-[1440px] px-4 sm:px-6 xl:px-8">
        {/* SECTION HEADER */}
        <div className="mb-8 flex flex-col justify-between gap-5 border-b border-neutral-border pb-7 md:mb-10 md:flex-row md:items-end md:pb-9">
          <div className="max-w-3xl">
            <div className="mb-3 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-brand-gold sm:text-xs">
              <span className="h-px w-7 bg-brand-gold" />
              OCTA8 SPACES / OUR REACH
            </div>
            <h2 className="font-heading text-3xl font-bold leading-[1.12] tracking-tight text-brand-charcoal sm:text-4xl lg:text-[46px]">
              Local understanding.
              <span className="block text-brand-gold">A wider footprint.</span>
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-neutral-muted sm:text-base">
              Explore our regional network and discover the solar and interior capabilities we bring to every project.
            </p>
          </div>

          <Link
            to="/presence"
            className="group inline-flex w-fit shrink-0 items-center gap-2 rounded-full border border-brand-charcoal/15 bg-neutral-white px-5 py-3 text-xs font-semibold text-brand-charcoal shadow-sm transition-all duration-200 hover:border-brand-gold hover:bg-brand-charcoal hover:text-neutral-white"
          >
            Explore our presence
            <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="grid gap-6 xl:grid-cols-12 xl:gap-7">
          {/* CAPABILITIES PANEL */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
            className="flex flex-col justify-between rounded-[26px] border border-neutral-border bg-neutral-white p-5 shadow-[0_18px_55px_rgba(27,23,25,0.05)] sm:p-7 xl:col-span-4 xl:p-8"
          >
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-gold sm:text-[11px]">
                What we do
              </p>
              <h3 className="mt-2 font-heading text-2xl font-bold leading-tight text-brand-charcoal sm:text-[28px]">
                Two disciplines.
                <span className="block text-neutral-muted">One thoughtful approach.</span>
              </h3>

              <div className="mt-6 inline-flex w-full rounded-xl border border-neutral-border bg-brand-offwhite p-1">
                {Object.values(VERTICALS).map((vertical) => {
                  const isSelected = activeVerticalKey === vertical.id;

                  return (
                    <button
                      key={vertical.id}
                      type="button"
                      onClick={() => setActiveVerticalKey(vertical.id)}
                      aria-pressed={isSelected}
                      className={`flex-1 rounded-lg px-3 py-2.5 text-xs font-semibold transition-all duration-200 ${
                        isSelected
                          ? "bg-brand-charcoal text-neutral-white shadow-sm"
                          : "text-neutral-muted hover:text-brand-charcoal"
                      }`}
                    >
                      {vertical.label}
                    </button>
                  );
                })}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeVertical.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.22 }}
                  className="mt-7"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-gold/15 text-brand-gold">
                      <ActiveVerticalIcon size={21} />
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-brand-gold">
                      {activeVertical.eyebrow}
                    </span>
                  </div>

                  <h4 className="mt-5 font-heading text-xl font-bold leading-snug text-brand-charcoal sm:text-2xl">
                    {activeVertical.headline}
                  </h4>
                  <p className="mt-3 text-sm leading-7 text-neutral-muted">
                    {activeVertical.summary}
                  </p>

                  <ul className="mt-6 space-y-3 border-t border-neutral-border pt-5">
                    {activeVertical.highlights.map((point) => (
                      <li key={point} className="flex items-start gap-2.5 text-[13px] font-medium leading-5 text-brand-charcoal">
                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-gold/15 text-brand-gold">
                          <Check size={12} strokeWidth={2.5} />
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              </AnimatePresence>
            </div>

            <Link
              to={activeVertical.ctaPath}
              className="group mt-8 inline-flex w-fit items-center gap-2 rounded-full bg-brand-gold px-5 py-3 text-xs font-bold text-brand-charcoal transition-all duration-200 hover:bg-brand-charcoal hover:text-neutral-white"
            >
              {activeVertical.ctaLabel}
              <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </motion.div>

          {/* INTERACTIVE INDIA MAP */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.5, delay: 0.06, ease: "easeOut" }}
            className="relative isolate overflow-hidden rounded-[28px] bg-[#172326] text-white shadow-[0_24px_70px_rgba(16,31,32,0.18)] xl:col-span-8"
          >
            {/* Ambient map lighting */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_18%_20%,rgba(203,142,53,0.19),transparent_34%),radial-gradient(ellipse_at_85%_85%,rgba(116,157,143,0.18),transparent_38%)]" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-[0.08] [background-image:linear-gradient(rgba(255,255,255,0.18)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.18)_1px,transparent_1px)] [background-size:38px_38px]" />

            <div className="relative grid min-h-full lg:grid-cols-[1.12fr_0.88fr]">
              {/* MAP COLUMN */}
              <div className="min-w-0 p-5 sm:p-7 lg:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#E8B65E] sm:text-[11px]">
                      <MapPin size={14} />
                      Regional network
                    </div>
                    <h3 className="mt-2 font-heading text-2xl font-bold text-white sm:text-[28px]">
                      Our India footprint
                    </h3>
                    <p className="mt-1.5 max-w-sm text-xs leading-5 text-white/60 sm:text-[13px]">
                      Select a state on the map to explore its published regional details.
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/15 bg-white/[0.06] px-3 py-2 text-right backdrop-blur-sm">
                    <span className="block font-heading text-xl font-bold text-[#E8B65E]">
                      {regionsWithMapCodes.length.toString().padStart(2, "0")}
                    </span>
                    <span className="block text-[9px] font-semibold uppercase tracking-[0.13em] text-white/55">
                      Listed regions
                    </span>
                  </div>
                </div>

                <div className="relative mx-auto mt-4 max-w-[470px]">
                  <div aria-hidden="true" className="pointer-events-none absolute inset-[12%] rounded-full bg-[#C68B37]/10 blur-3xl" />
                  <IndiaPresenceMap
                    features={mapFeatures}
                    regionsById={regionsById}
                    selectedId={activeStateId}
                    hoveredStateId={hoveredStateId}
                    puducherryPoint={PUDUCHERRY_MAP_POINT}
                    onSelect={setActiveStateId}
                    onHover={setHoveredStateId}
                  />
                </div>

                <div className="mt-2 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-[10px] font-medium text-white/65">
                  <span className="inline-flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-sm bg-[#BD842F]" />
                    Published presence
                  </span>
                  <span className="inline-flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-sm border border-white/30 bg-[#F1F4F1]" />
                    Select a state
                  </span>
                </div>

                <div className="mt-3 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setActiveStateId("puducherry")}
                    className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 text-[10px] font-semibold transition ${
                      activeStateId === "puducherry"
                        ? "border-[#E8B65E] bg-[#E8B65E] text-[#172326]"
                        : "border-[#E8B65E]/35 bg-[#E8B65E]/10 text-[#F8D99E] hover:border-[#E8B65E] hover:bg-[#E8B65E]/20"
                    }`}
                  >
                    <MapPin size={12} />
                    Find Puducherry · small UT locator
                  </button>
                </div>

                <label htmlFor="presence-state-select" className="mt-5 block text-[10px] font-bold uppercase tracking-[0.16em] text-white/55">
                  Choose state or union territory
                </label>
                <div className="relative mt-2">
                  <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-white/40" />
                  <select
                    id="presence-state-select"
                    value={activeStateId}
                    onChange={(event) => setActiveStateId(event.target.value)}
                    className="w-full appearance-none rounded-xl border border-white/15 bg-[#243437] py-3 pl-10 pr-4 text-xs font-semibold text-white outline-none transition focus:border-[#E8B65E] focus:ring-2 focus:ring-[#E8B65E]/20"
                  >
                    {sortedMapFeatures.map((feature) => (
                      <option key={feature.id} value={feature.id} className="bg-[#172326] text-white">
                        {feature.name}{regionsById.has(feature.id) ? " · Presence details" : ""}
                      </option>
                    ))}
                  </select>
                </div>

                <p className="mt-3 text-[9px] leading-4 text-white/40">
                  Map boundaries are illustrative, not for legal or survey use. Boundary data: © OpenStreetMap contributors.
                </p>
              </div>

              {/* STATE DETAILS COLUMN */}
              <div className="flex min-w-0 flex-col border-t border-white/10 bg-white/[0.035] p-5 sm:p-7 lg:border-l lg:border-t-0 lg:p-8">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E8B65E]">
                    Selected region
                  </span>
                  {activeRegion ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/20 bg-emerald-300/10 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.1em] text-emerald-200">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                      Details available
                    </span>
                  ) : (
                    <span className="rounded-full border border-white/15 bg-white/[0.05] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.1em] text-white/55">
                      Not listed
                    </span>
                  )}
                </div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeStateId || "no-state"}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                    className="mt-5 flex flex-1 flex-col"
                  >
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45">
                      {selectedState ? "STATE / UNION TERRITORY" : "INDIA"}
                    </p>
                    <h4 className="mt-1 font-heading text-3xl font-bold leading-tight text-white sm:text-[34px]">
                      {selectedState?.name || "Select a state"}
                    </h4>

                    {activeRegion ? (
                      <>
                        <p className="mt-2 text-xs font-semibold text-[#E8B65E]">
                          {activeRegion.badge || "Regional operations"}
                        </p>

                        <div className="mt-6 grid grid-cols-2 gap-2.5">
                          <div className="rounded-2xl border border-white/10 bg-white/[0.055] p-3.5">
                            <Building2 size={16} className="text-[#E8B65E]" />
                            <p className="mt-2 font-heading text-2xl font-bold text-white">
                              {(activeRegion.offices || []).length.toString().padStart(2, "0")}
                            </p>
                            <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.13em] text-white/50">
                              Office hubs
                            </p>
                          </div>
                          <div className="rounded-2xl border border-white/10 bg-white/[0.055] p-3.5">
                            <MapPin size={16} className="text-[#E8B65E]" />
                            <p className="mt-2 font-heading text-2xl font-bold text-white">
                              {(activeRegion.branches || []).length.toString().padStart(2, "0")}
                            </p>
                            <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.13em] text-white/50">
                              Branch locations
                            </p>
                          </div>
                        </div>

                        {(activeRegion.offices || []).length > 0 && (
                          <div className="mt-6">
                            <p className="text-[9px] font-bold uppercase tracking-[0.17em] text-white/45">
                              Key offices
                            </p>
                            <div className="mt-2.5 space-y-2">
                              {activeRegion.offices.map((office, index) => (
                                <div
                                  key={`${office.role}-${office.city}-${index}`}
                                  className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#102023]/65 px-3.5 py-3"
                                >
                                  <span className="text-[10px] text-white/55">{office.role}</span>
                                  <span className="text-right text-xs font-semibold text-white">{office.city}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {(activeRegion.branches || []).length > 0 && (
                          <div className="mt-5">
                            <p className="text-[9px] font-bold uppercase tracking-[0.17em] text-white/45">
                              Branches &amp; operational towns
                            </p>
                            <div className="mt-2.5 flex flex-wrap gap-2">
                              {activeRegion.branches.map((city) => (
                                <span
                                  key={city}
                                  className="rounded-full border border-white/12 bg-white/[0.055] px-3 py-1.5 text-[10px] font-medium text-white/80"
                                >
                                  {city}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {activeRegion.note && (
                          <p className="mt-5 border-t border-white/10 pt-4 text-[11px] leading-6 text-white/65">
                            {activeRegion.note}
                          </p>
                        )}
                      </>
                    ) : (
                      <div className="mt-6 flex flex-1 flex-col rounded-2xl border border-white/10 bg-white/[0.045] p-4 sm:p-5">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-[#E8B65E]">
                          <MapPin size={19} />
                        </div>
                        <h5 className="mt-4 font-heading text-lg font-bold text-white">
                          Looking for a project in {selectedState?.name || "this region"}?
                        </h5>
                        <p className="mt-2 text-xs leading-6 text-white/60">
                          Detailed office and branch information has not been published for this region yet. Contact our team to discuss your project location and requirements.
                        </p>
                        <Link
                          to="/contact"
                          className="mt-5 inline-flex w-fit items-center gap-2 text-xs font-bold text-[#E8B65E] transition hover:text-white"
                        >
                          Talk to our team
                          <ArrowRight size={14} />
                        </Link>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>

                <div className="mt-6 grid grid-cols-2 gap-3 border-t border-white/10 pt-5">
                  <div>
                    <p className="font-heading text-xl font-bold text-white">{officeCount}</p>
                    <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.13em] text-white/45">Total offices</p>
                  </div>
                  <div>
                    <p className="font-heading text-xl font-bold text-white">{branchCount}</p>
                    <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.13em] text-white/45">Listed locations</p>
                  </div>
                </div>

                <Link
                  to="/contact"
                  className="group mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-gold px-4 py-3 text-xs font-bold text-brand-charcoal transition-all duration-200 hover:bg-white"
                >
                  Discuss your project
                  <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default BusinessFootprintSection;
