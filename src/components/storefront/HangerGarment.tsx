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
            1. INTERIOR BACK COLLAR & WOVEN LABEL
            ======================================================== */}
        <g id="inside-collar">
          {/* Interior back neck fabric with solid base */}
          <path
            d="M116 70 C116 70 130 58 150 58 C170 58 184 70 184 70 C184 78 170 88 150 88 C130 88 116 78 116 70 Z"
            fill={c.collarInner}
          />
          <path
            d="M116 70 C116 70 130 58 150 58 C170 58 184 70 184 70 C184 78 170 88 150 88 C130 88 116 78 116 70 Z"
            fill={`url(#collarShadow-${uid})`}
          />
          {/* Minimalist White Size/Brand Tag */}
          <rect
            x="146"
            y="65"
            width="8"
            height="14"
            rx="1.5"
            fill={c.tagColor}
            opacity="0.95"
          />
        </g>

        {/* ========================================================
            2. WOODEN HANGER (Inside shirt: only hook & apex emerge)
            ======================================================== */}
        <g id="hanger-wood">
          {/* Contoured Teak Wooden Apex entering the collar */}
          <path
            d="M150 44
               C141 47 127 56 112 68
               L106 74
               C124 64 138 58 150 58
               C162 58 176 64 194 74
               L188 68
               C173 56 159 47 150 44 Z"
            fill="#b45309"
          />
          <path
            d="M150 44
               C141 47 127 56 112 68
               L106 74
               C124 64 138 58 150 58
               C162 58 176 64 194 74
               L188 68
               C173 56 159 47 150 44 Z"
            fill={`url(#woodGrad-${uid})`}
            filter="drop-shadow(0 2px 3px rgba(0,0,0,0.35))"
          />
          {/* Teak Wood Hook Mount Cap */}
          <path
            d="M144 44 C144 40 156 40 156 44 L154 50 C154 52 146 52 146 50 Z"
            fill={`url(#woodGrad-${uid})`}
          />
        </g>

        {/* ========================================================
            3. CHROME HOOK
            ======================================================== */}
        <g id="hanger-hook">
          {/* Swivel Mount Ring */}
          <ellipse cx="150" cy="45" rx="4.5" ry="2.5" fill="#64748b" />
          <ellipse cx="150" cy="45" rx="4.5" ry="2.5" fill={`url(#hookGrad-${uid})`} />
          {/* Curved Chrome Hook Stem & Loop */}
          <path
            d="M150 44 C150 35 149 25 148 18 C147 8 154 2 164 2 C174 2 180 10 179 20 C178 26 172 31 165 33"
            stroke={`url(#hookGrad-${uid})`}
            strokeWidth="3.8"
            strokeLinecap="round"
            fill="none"
          />
        </g>

        {/* ========================================================
            4. T-SHIRT BODY & DROPPED BOX SLEEVES (Over the hanger)
            ======================================================== */}
        <g id="tshirt-main">
          {/* Solid 100% Opaque Base Layer to prevent background bleed */}
          <path
            d="M116 70
               C106 72 90 78 70 88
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
               L230 88
               C210 78 194 72 184 70
               C180 84 167 93 150 93
               C133 93 120 84 116 70 Z"
            fill={c.body}
          />

          {/* Rich Fabric Drape Gradient */}
          <path
            d="M116 70
               C106 72 90 78 70 88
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
               L230 88
               C210 78 194 72 184 70
               C180 84 167 93 150 93
               C133 93 120 84 116 70 Z"
            fill={`url(#bodyGrad-${uid})`}
            stroke="rgba(0,0,0,0.12)"
            strokeWidth="0.8"
          />

          {/* Ambient Lighting & Torso Gradient Overlay */}
          <path
            d="M116 70
               C106 72 90 78 70 88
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
               L230 88
               C210 78 194 72 184 70
               C180 84 167 93 150 93
               C133 93 120 84 116 70 Z"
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
            d="M70 88 C62 105 50 125 45 145"
            stroke={c.foldColor}
            strokeWidth="1.8"
            strokeOpacity="0.3"
            strokeLinecap="round"
            fill="none"
          />

          {/* Right Sleeve Crease */}
          <path
            d="M230 88 C238 105 250 125 255 145"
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
            d="M116 70
               C120 84 133 93 150 93
               C167 93 180 84 184 70
               C179 78 166 85 150 85
               C134 85 121 78 116 70 Z"
            fill={c.collarColor}
            stroke={c.foldColor}
            strokeWidth="0.8"
            filter="drop-shadow(0 2px 3px rgba(0,0,0,0.25))"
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
