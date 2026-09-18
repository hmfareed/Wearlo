"use client";

import React from "react";

export type GarmentColor =
  | "red"
  | "black"
  | "white"
  | "yellow"
  | "orange"
  | "green"
  | "brown";

interface HangerGarmentProps {
  color: GarmentColor | string;
  size?: "sm" | "md" | "lg" | "xl" | "preview";
  className?: string;
  shadow?: boolean;
  idPrefix?: string;
}

export function HangerGarment({
  color,
  size = "lg",
  className = "",
  shadow = true,
  idPrefix,
}: HangerGarmentProps) {
  // 7 Handcrafted Colorway Palettes (Red, Black, White, Yellow, Orange, Green, Brown)
  const colorMap: Record<
    string,
    {
      body: string;
      bodyGradientStart: string;
      bodyGradientEnd: string;
      shadowColor: string;
      foldColor: string;
      collarColor: string;
      collarInner: string;
      tagColor: string;
    }
  > = {
    red: {
      body: "#e1144b",
      bodyGradientStart: "#ff2a6d",
      bodyGradientEnd: "#a30830",
      shadowColor: "rgba(163, 8, 48, 0.5)",
      foldColor: "#750420",
      collarColor: "#e5194f",
      collarInner: "#4a0213",
      tagColor: "#ffffff",
    },
    black: {
      body: "#1c1c20",
      bodyGradientStart: "#2e2e36",
      bodyGradientEnd: "#101013",
      shadowColor: "rgba(0, 0, 0, 0.7)",
      foldColor: "#08080a",
      collarColor: "#27272d",
      collarInner: "#0a0a0d",
      tagColor: "#ffffff",
    },
    white: {
      body: "#f8fafc",
      bodyGradientStart: "#ffffff",
      bodyGradientEnd: "#e2e8f0",
      shadowColor: "rgba(100, 116, 139, 0.3)",
      foldColor: "#cbd5e1",
      collarColor: "#f1f5f9",
      collarInner: "#94a3b8",
      tagColor: "#1e293b",
    },
    yellow: {
      body: "#eab308",
      bodyGradientStart: "#fed766",
      bodyGradientEnd: "#ca8a04",
      shadowColor: "rgba(161, 98, 7, 0.45)",
      foldColor: "#854d0e",
      collarColor: "#eab308",
      collarInner: "#713f12",
      tagColor: "#0f172a",
    },
    orange: {
      body: "#ea580c",
      bodyGradientStart: "#fb923c",
      bodyGradientEnd: "#c2410c",
      shadowColor: "rgba(194, 65, 12, 0.5)",
      foldColor: "#9a3412",
      collarColor: "#ea580c",
      collarInner: "#7c2d12",
      tagColor: "#ffffff",
    },
    green: {
      body: "#16a34a",
      bodyGradientStart: "#4ade80",
      bodyGradientEnd: "#15803d",
      shadowColor: "rgba(21, 128, 61, 0.5)",
      foldColor: "#14532d",
      collarColor: "#16a34a",
      collarInner: "#052e16",
      tagColor: "#ffffff",
    },
    brown: {
      body: "#6e3f28",
      bodyGradientStart: "#8c5338",
      bodyGradientEnd: "#4a2817",
      shadowColor: "rgba(74, 40, 23, 0.55)",
      foldColor: "#2d160b",
      collarColor: "#613621",
      collarInner: "#1d0c05",
      tagColor: "#ffffff",
    },
  };

  const c = colorMap[color] || colorMap.red;

  // Proportional sizing
  const dimensions = {
    sm: { width: 58, height: 74 },
    preview: { width: 80, height: 102 },
    md: { width: 120, height: 152 },
    lg: { width: 270, height: 340 },
    xl: { width: 330, height: 410 },
  }[size] || { width: 80, height: 102 };

  const reactId = React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const uid = idPrefix ? `${idPrefix}-${color}-${size}` : `${reactId}-${color}-${size}`;

  return (
    <div
      className={`relative flex flex-col items-center select-none transition-all duration-500 ${className}`}
      style={{ width: dimensions.width, height: dimensions.height }}
    >
      <svg
        viewBox="0 0 300 360"
        className="w-full h-full drop-shadow-2xl overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Realistic Fabric Drape Gradient */}
          <linearGradient id={`bodyGrad-${uid}`} x1="15%" y1="0%" x2="85%" y2="100%">
            <stop offset="0%" stopColor={c.bodyGradientStart} />
            <stop offset="45%" stopColor={c.body} />
            <stop offset="100%" stopColor={c.bodyGradientEnd} />
          </linearGradient>

          {/* Ambient Lighting & Torso Depth */}
          <linearGradient id={`torsoOverlay-${uid}`} x1="50%" y1="0%" x2="50%" y2="100%">
            <stop offset="0%" stopColor="rgba(255, 255, 255, 0.12)" />
            <stop offset="50%" stopColor="transparent" />
            <stop offset="100%" stopColor="rgba(0, 0, 0, 0.28)" />
          </linearGradient>

          {/* Collar Shadow Gradient */}
          <radialGradient id={`collarShadow-${uid}`} cx="50%" cy="30%" r="60%">
            <stop offset="0%" stopColor={c.collarInner} />
            <stop offset="100%" stopColor={c.foldColor} />
          </radialGradient>
        </defs>

        {/* ========================================================
            1. INTERIOR BACK COLLAR & WOVEN BRAND TAG
            ======================================================== */}
        <g id="inside-collar">
          <ellipse cx="150" cy="74" rx="32" ry="14" fill={c.collarInner} />
          <ellipse cx="150" cy="74" rx="32" ry="14" fill={`url(#collarShadow-${uid})`} />

          {/* Crisp Minimalist White Woven Tag */}
          <rect x="146" y="66" width="8" height="15" rx="1.5" fill={c.tagColor} opacity="0.95" />
          <line x1="148" y1="77" x2="152" y2="77" stroke="#000000" strokeWidth="1" strokeLinecap="round" opacity="0.6" />
        </g>

        {/* ========================================================
            2. T-SHIRT BODY & SLEEVES
            ======================================================== */}
        <g id="tshirt-main">
          {/* 100% Solid Opaque Base Fill */}
          <path
            d="M118 72
               C106 74 90 80 70 90
               L22 136
               C18 140 21 148 27 150
               L58 160
               C62 161 67 159 69 155
               L76 138
               L74 320
               C74 327 80 332 87 332
               L213 332
               C220 332 226 327 226 320
               L224 138
               L231 155
               C233 159 238 161 242 160
               L273 150
               C279 148 282 140 278 136
               L230 90
               C210 80 194 74 182 72
               C180 88 167 98 150 98
               C133 98 120 88 118 72 Z"
            fill={c.body}
          />

          {/* Fabric Drape Gradient */}
          <path
            d="M118 72
               C106 74 90 80 70 90
               L22 136
               C18 140 21 148 27 150
               L58 160
               C62 161 67 159 69 155
               L76 138
               L74 320
               C74 327 80 332 87 332
               L213 332
               C220 332 226 327 226 320
               L224 138
               L231 155
               C233 159 238 161 242 160
               L273 150
               C279 148 282 140 278 136
               L230 90
               C210 80 194 74 182 72
               C180 88 167 98 150 98
               C133 98 120 88 118 72 Z"
            fill={`url(#bodyGrad-${uid})`}
            stroke="rgba(0,0,0,0.15)"
            strokeWidth="0.8"
          />

          {/* Ambient Lighting Overlay */}
          <path
            d="M118 72
               C106 74 90 80 70 90
               L22 136
               C18 140 21 148 27 150
               L58 160
               C62 161 67 159 69 155
               L76 138
               L74 320
               C74 327 80 332 87 332
               L213 332
               C220 332 226 327 226 320
               L224 138
               L231 155
               C233 159 238 161 242 160
               L273 150
               C279 148 282 140 278 136
               L230 90
               C210 80 194 74 182 72
               C180 88 167 98 150 98
               C133 98 120 88 118 72 Z"
            fill={`url(#torsoOverlay-${uid})`}
          />

          {/* Fabric Drape Folds */}
          <path d="M76 138 C80 165 84 195 82 235 C80 265 76 300 78 330" stroke={c.foldColor} strokeWidth="2.2" strokeOpacity="0.3" strokeLinecap="round" fill="none" />
          <path d="M224 138 C220 165 216 195 218 235 C220 265 224 300 222 330" stroke={c.foldColor} strokeWidth="2.2" strokeOpacity="0.3" strokeLinecap="round" fill="none" />
          <path d="M70 90 C62 108 50 128 45 148" stroke={c.foldColor} strokeWidth="1.6" strokeOpacity="0.25" strokeLinecap="round" fill="none" />
          <path d="M230 90 C238 108 250 128 255 148" stroke={c.foldColor} strokeWidth="1.6" strokeOpacity="0.25" strokeLinecap="round" fill="none" />
          <path d="M82 329 C115 334 185 334 218 329" stroke={c.foldColor} strokeWidth="2" strokeOpacity="0.25" strokeLinecap="round" fill="none" />

          {/* ========================================================
              3. THICK RIBBED CREWNECK COLLAR
              ======================================================== */}
          <path
            d="M118 72
               C121 86 133 98 150 98
               C167 98 179 86 182 72
               C177 80 165 88 150 88
               C135 88 123 80 118 72 Z"
            fill={c.collarColor}
            stroke={c.foldColor}
            strokeWidth="0.8"
            filter="drop-shadow(0 2px 3px rgba(0,0,0,0.35))"
          />
        </g>
      </svg>

      {/* Floating Ground Ellipse Shadow */}
      {shadow && (
        <div
          className="rounded-[100%] bg-black/45 blur-md pointer-events-none mt-2 transform scale-y-40 transition-all duration-500"
          style={{
            width: dimensions.width * 0.72,
            height: dimensions.height * 0.08,
          }}
        />
      )}
    </div>
  );
}

export const GarmentPiece = HangerGarment;

