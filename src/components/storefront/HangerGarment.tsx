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
          <ellipse cx="150" cy="45" rx="4.5" ry="2.5" fill="#64748b" />
          <ellipse cx="150" cy="45" rx="4.5" ry="2.5" fill={`url(#hookGrad-${uid})`} />
          <path
            d="M150 44 C150 35 149 25 148 18 C147 8 154 2 164 2 C174 2 180 10 179 20 C178 26 172 31 165 33"
            stroke={`url(#hookGrad-${uid})`}
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
        </g>

        {/* ========================================================
            2. WOODEN HANGER (BEHIND THE SHIRT!)
            ======================================================== */}
        <g id="hanger-wood">
          {/* Natural Teak Wooden Hanger Apex (Steep angle entering behind collar) */}
          <path
            d="M144 46
               C146 44 154 44 156 46
               C164 48 174 60 186 80
               L188 88
               C184 90 178 88 174 84
               L168 76
               C160 68 155 64 150 64
               C145 64 140 68 132 76
               L126 84
               C122 88 116 90 112 88
               L114 80
               C126 60 136 48 144 46 Z"
            fill="#b45309"
          />
          <path
            d="M144 46
               C146 44 154 44 156 46
               C164 48 174 60 186 80
               L188 88
               C184 90 178 88 174 84
               L168 76
               C160 68 155 64 150 64
               C145 64 140 68 132 76
               L126 84
               C122 88 116 90 112 88
               L114 80
               C126 60 136 48 144 46 Z"
            fill={`url(#woodGrad-${uid})`}
            filter="drop-shadow(0 3px 4px rgba(0,0,0,0.45))"
          />
          {/* Teak Wood Mount Cap */}
          <path
            d="M146 46 C146 42 154 42 154 46 L152 51 C152 53 148 53 148 51 Z"
            fill={`url(#woodGrad-${uid})`}
          />
        </g>

        {/* ========================================================
            3. INTERIOR BACK COLLAR & WOVEN BRAND TAG
            ======================================================== */}
        <g id="inside-collar">
          <ellipse cx="150" cy="80" rx="32" ry="14" fill={c.collarInner} />
          <ellipse cx="150" cy="80" rx="32" ry="14" fill={`url(#collarShadow-${uid})`} />

          {/* Crisp Minimalist White Woven Tag */}
          <rect x="146" y="73" width="8" height="15" rx="1.5" fill={c.tagColor} opacity="0.95" />
          <line x1="148" y1="84" x2="152" y2="84" stroke="#000000" strokeWidth="1" strokeLinecap="round" opacity="0.6" />
        </g>

        {/* ========================================================
            4. T-SHIRT BODY & SHOULDERS (IN FRONT OF HANGER!)
            ======================================================== */}
        <g id="tshirt-main">
          {/* 100% Solid Opaque Base Fill */}
          <path
            d="M118 78
               C106 80 90 86 70 96
               L22 142
               C18 146 21 154 27 156
               L58 166
               C62 167 67 165 69 161
               L76 144
               L74 320
               C74 327 80 332 87 332
               L213 332
               C220 332 226 327 226 320
               L224 144
               L231 161
               C233 165 238 167 242 166
               L273 156
               C279 154 282 146 278 142
               L230 96
               C210 86 194 80 182 78
               C180 94 167 104 150 104
               C133 104 120 94 118 78 Z"
            fill={c.body}
          />

          {/* Fabric Drape Gradient */}
          <path
            d="M118 78
               C106 80 90 86 70 96
               L22 142
               C18 146 21 154 27 156
               L58 166
               C62 167 67 165 69 161
               L76 144
               L74 320
               C74 327 80 332 87 332
               L213 332
               C220 332 226 327 226 320
               L224 144
               L231 161
               C233 165 238 167 242 166
               L273 156
               C279 154 282 146 278 142
               L230 96
               C210 86 194 80 182 78
               C180 94 167 104 150 104
               C133 104 120 94 118 78 Z"
            fill={`url(#bodyGrad-${uid})`}
            stroke="rgba(0,0,0,0.15)"
            strokeWidth="0.8"
          />

          {/* Ambient Lighting Overlay */}
          <path
            d="M118 78
               C106 80 90 86 70 96
               L22 142
               C18 146 21 154 27 156
               L58 166
               C62 167 67 165 69 161
               L76 144
               L74 320
               C74 327 80 332 87 332
               L213 332
               C220 332 226 327 226 320
               L224 144
               L231 161
               C233 165 238 167 242 166
               L273 156
               C279 154 282 146 278 142
               L230 96
               C210 86 194 80 182 78
               C180 94 167 104 150 104
               C133 104 120 94 118 78 Z"
            fill={`url(#torsoOverlay-${uid})`}
          />

          {/* Fabric Drape Folds */}
          <path d="M76 144 C80 170 84 200 82 235 C80 265 76 300 78 330" stroke={c.foldColor} strokeWidth="2.2" strokeOpacity="0.3" strokeLinecap="round" fill="none" />
          <path d="M224 144 C220 170 216 200 218 235 C220 265 224 300 222 330" stroke={c.foldColor} strokeWidth="2.2" strokeOpacity="0.3" strokeLinecap="round" fill="none" />
          <path d="M70 96 C62 112 50 132 45 152" stroke={c.foldColor} strokeWidth="1.6" strokeOpacity="0.25" strokeLinecap="round" fill="none" />
          <path d="M230 96 C238 112 250 132 255 152" stroke={c.foldColor} strokeWidth="1.6" strokeOpacity="0.25" strokeLinecap="round" fill="none" />
          <path d="M82 329 C115 334 185 334 218 329" stroke={c.foldColor} strokeWidth="2" strokeOpacity="0.25" strokeLinecap="round" fill="none" />

          {/* ========================================================
              5. THICK RIBBED CREWNECK COLLAR
              ======================================================== */}
          <path
            d="M118 78
               C121 92 133 104 150 104
               C167 104 179 92 182 78
               C177 86 165 94 150 94
               C135 94 123 86 118 78 Z"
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
