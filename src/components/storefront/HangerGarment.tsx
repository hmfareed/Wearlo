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
          {/* Chrome Metal Swivel Hook */}
          <linearGradient id={`hookGrad-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="25%" stopColor="#e2e8f0" />
            <stop offset="60%" stopColor="#64748b" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>

          {/* Natural Teak / Oak Wooden Hanger with Wood Grain Shading */}
          <linearGradient id={`woodGrad-${uid}`} x1="0%" y1="0%" x2="100%" y2="60%">
            <stop offset="0%" stopColor="#d97706" />
            <stop offset="35%" stopColor="#f59e0b" />
            <stop offset="65%" stopColor="#b45309" />
            <stop offset="100%" stopColor="#78350f" />
          </linearGradient>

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
            1. CHROME HOOK
            ======================================================== */}
        <g id="hanger-hook">
          {/* Swivel Mount Ring */}
          <ellipse cx="150" cy="50" rx="4" ry="2.2" fill="#64748b" />
          <ellipse cx="150" cy="50" rx="4" ry="2.2" fill={`url(#hookGrad-${uid})`} />
          {/* Curved Chrome Hook Stem & Loop */}
          <path
            d="M150 49 C150 40 149 29 148 21 C147 11 154 4 164 4 C174 4 180 12 179 22 C178 28 172 33 165 35"
            stroke={`url(#hookGrad-${uid})`}
            strokeWidth="3.8"
            strokeLinecap="round"
            fill="none"
          />
        </g>

        {/* ========================================================
            2. NATURAL WOODEN HANGER SHOULDERS
            ======================================================== */}
        <g id="hanger-wood">
          {/* Contoured Teak Wooden Shoulders with solid opaque base */}
          <path
            d="M150 48 C135 52 110 59 72 73 C66 75 62 80 64 84 C66 88 71 88 76 86 C115 73 138 67 150 67 C162 67 185 73 224 86 C229 88 234 88 236 84 C238 80 234 75 228 73 C190 59 165 52 150 48 Z"
            fill="#b45309"
          />
          <path
            d="M150 48 C135 52 110 59 72 73 C66 75 62 80 64 84 C66 88 71 88 76 86 C115 73 138 67 150 67 C162 67 185 73 224 86 C229 88 234 88 236 84 C238 80 234 75 228 73 C190 59 165 52 150 48 Z"
            fill={`url(#woodGrad-${uid})`}
            filter="drop-shadow(0 2px 4px rgba(0,0,0,0.35))"
          />
          {/* Teak Wood Hook Mount Cap */}
          <path
            d="M144 48 C144 44 156 44 156 48 L154 54 C154 56 146 56 146 54 Z"
            fill={`url(#woodGrad-${uid})`}
          />
        </g>

        {/* ========================================================
            3. INTERIOR BACK COLLAR & WOVEN LABEL
            ======================================================== */}
        <g id="inside-collar">
          {/* Interior back neck fabric with solid base */}
          <ellipse cx="150" cy="74" rx="28" ry="12" fill={c.collarInner} />
          <ellipse cx="150" cy="74" rx="28" ry="12" fill={`url(#collarShadow-${uid})`} />
          {/* Minimalist White Size/Brand Tag */}
          <rect
            x="146"
            y="72"
            width="8"
            height="13"
            rx="1.5"
            fill={c.tagColor}
            opacity="0.9"
          />
        </g>

        {/* ========================================================
            4. T-SHIRT BODY & DROPPED BOX SLEEVES
            ======================================================== */}
        <g id="tshirt-main">
          {/* Solid 100% Opaque Base Layer to prevent background bleed */}
          <path
            d="M122 71
               C112 73 94 79 72 89
               L22 136
               C18 140 21 148 27 150
               L58 160
               C62 161 67 159 69 155
               L76 138
               L74 315
               C74 322 80 327 87 327
               L213 327
               C220 327 226 322 226 315
               L224 138
               L231 155
               C233 159 238 161 242 160
               L273 150
               C279 148 282 140 278 136
               L228 89
               C206 79 188 73 178 71
               C176 83 164 91 150 91
               C136 91 124 83 122 71 Z"
            fill={c.body}
          />

          {/* Rich Fabric Drape Gradient */}
          <path
            d="M122 71
               C112 73 94 79 72 89
               L22 136
               C18 140 21 148 27 150
               L58 160
               C62 161 67 159 69 155
               L76 138
               L74 315
               C74 322 80 327 87 327
               L213 327
               C220 327 226 322 226 315
               L224 138
               L231 155
               C233 159 238 161 242 160
               L273 150
               C279 148 282 140 278 136
               L228 89
               C206 79 188 73 178 71
               C176 83 164 91 150 91
               C136 91 124 83 122 71 Z"
            fill={`url(#bodyGrad-${uid})`}
            stroke="rgba(0,0,0,0.12)"
            strokeWidth="0.8"
          />

          {/* Ambient Lighting & Torso Gradient Overlay */}
          <path
            d="M122 71
               C112 73 94 79 72 89
               L22 136
               C18 140 21 148 27 150
               L58 160
               C62 161 67 159 69 155
               L76 138
               L74 315
               C74 322 80 327 87 327
               L213 327
               C220 327 226 322 226 315
               L224 138
               L231 155
               C233 159 238 161 242 160
               L273 150
               C279 148 282 140 278 136
               L228 89
               C206 79 188 73 178 71
               C176 83 164 91 150 91
               C136 91 124 83 122 71 Z"
            fill={`url(#torsoOverlay-${uid})`}
          />

          {/* ========================================================
              5. REALISTIC FABRIC FOLDS & SHADOWS
              ======================================================== */}
          {/* Left Torso Vertical Drape Fold */}
          <path
            d="M76 138 C80 165 84 195 82 230 C80 260 76 295 78 325"
            stroke={c.foldColor}
            strokeWidth="2.2"
            strokeOpacity="0.35"
            strokeLinecap="round"
            fill="none"
          />

          {/* Right Torso Vertical Drape Fold */}
          <path
            d="M224 138 C220 165 216 195 218 230 C220 260 224 295 222 325"
            stroke={c.foldColor}
            strokeWidth="2.2"
            strokeOpacity="0.35"
            strokeLinecap="round"
            fill="none"
          />

          {/* Left Sleeve Crease */}
          <path
            d="M72 89 C64 105 52 125 45 145"
            stroke={c.foldColor}
            strokeWidth="1.8"
            strokeOpacity="0.3"
            strokeLinecap="round"
            fill="none"
          />

          {/* Right Sleeve Crease */}
          <path
            d="M228 89 C236 105 248 125 255 145"
            stroke={c.foldColor}
            strokeWidth="1.8"
            strokeOpacity="0.3"
            strokeLinecap="round"
            fill="none"
          />

          {/* Chest Center Boxy Crease */}
          <path
            d="M136 110 C134 140 137 180 135 220"
            stroke={c.foldColor}
            strokeWidth="1.2"
            strokeOpacity="0.2"
            strokeLinecap="round"
            fill="none"
          />

          {/* Hemline subtle curve shadow */}
          <path
            d="M82 324 C115 329 185 329 218 324"
            stroke={c.foldColor}
            strokeWidth="2"
            strokeOpacity="0.25"
            strokeLinecap="round"
            fill="none"
          />

          {/* ========================================================
              6. THICK RIBBED CREWNECK COLLAR
              ======================================================== */}
          <path
            d="M122 71
               C126 84 137 91 150 91
               C163 91 174 84 178 71
               C174 77 163 83 150 83
               C137 83 126 77 122 71 Z"
            fill={c.collarColor}
            stroke={c.foldColor}
            strokeWidth="0.8"
            filter="drop-shadow(0 1px 2px rgba(0,0,0,0.15))"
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
