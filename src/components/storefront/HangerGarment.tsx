"use client";

import React from "react";

interface HangerGarmentProps {
  color: string; // e.g. "pink" | "black" | "white" | "milk" | "brown"
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  shadow?: boolean;
}

export function HangerGarment({
  color,
  size = "lg",
  className = "",
  shadow = true,
}: HangerGarmentProps) {
  // Colorway Palette Definitions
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
    pink: {
      body: "#e82358",
      bodyGradientStart: "#f43f6e",
      bodyGradientEnd: "#be123c",
      shadowColor: "rgba(190, 18, 60, 0.4)",
      foldColor: "#9f1239",
      collarColor: "#e11d48",
      collarInner: "#881337",
      tagColor: "#ffffff",
    },
    black: {
      body: "#1c1c1f",
      bodyGradientStart: "#2a2a2e",
      bodyGradientEnd: "#121214",
      shadowColor: "rgba(0, 0, 0, 0.6)",
      foldColor: "#09090b",
      collarColor: "#27272a",
      collarInner: "#0f0f11",
      tagColor: "#ffffff",
    },
    white: {
      body: "#f8fafc",
      bodyGradientStart: "#ffffff",
      bodyGradientEnd: "#e2e8f0",
      shadowColor: "rgba(148, 163, 184, 0.3)",
      foldColor: "#cbd5e1",
      collarColor: "#f1f5f9",
      collarInner: "#94a3b8",
      tagColor: "#1e293b",
    },
    milk: {
      body: "#f5f2eb",
      bodyGradientStart: "#fbf9f5",
      bodyGradientEnd: "#e8e2d5",
      shadowColor: "rgba(180, 170, 150, 0.35)",
      foldColor: "#d3cbba",
      collarColor: "#eee9dc",
      collarInner: "#aba08c",
      tagColor: "#44403c",
    },
    brown: {
      body: "#5c3d2e",
      bodyGradientStart: "#6e4a38",
      bodyGradientEnd: "#452d22",
      shadowColor: "rgba(69, 45, 34, 0.5)",
      foldColor: "#331f17",
      collarColor: "#52372a",
      collarInner: "#26160f",
      tagColor: "#ffffff",
    },
  };

  const c = colorMap[color] || colorMap.pink;

  // Sizing definitions
  const dimensions = {
    sm: { width: 70, height: 85 },
    md: { width: 140, height: 170 },
    lg: { width: 280, height: 340 },
    xl: { width: 340, height: 410 },
  }[size];

  return (
    <div
      className={`relative flex flex-col items-center select-none ${className}`}
      style={{ width: dimensions.width, height: dimensions.height }}
    >
      <svg
        viewBox="0 0 300 360"
        className="w-full h-full drop-shadow-2xl overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Chrome Hanger Hook Metallic Gradient */}
          <linearGradient id={`hookGrad-${color}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f8fafc" />
            <stop offset="30%" stopColor="#cbd5e1" />
            <stop offset="70%" stopColor="#64748b" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>

          {/* Natural Teak / Oak Wooden Hanger Gradient */}
          <linearGradient id={`woodGrad-${color}`} x1="0%" y1="0%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#d97706" />
            <stop offset="40%" stopColor="#f59e0b" />
            <stop offset="70%" stopColor="#b45309" />
            <stop offset="100%" stopColor="#78350f" />
          </linearGradient>

          {/* Fabric Shading Linear Gradient */}
          <linearGradient id={`bodyGrad-${color}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={c.bodyGradientStart} />
            <stop offset="50%" stopColor={c.body} />
            <stop offset="100%" stopColor={c.bodyGradientEnd} />
          </linearGradient>

          {/* Torso Depth Ambient Gradient */}
          <linearGradient id={`torsoGrad-${color}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.08)" />
            <stop offset="60%" stopColor="transparent" />
            <stop offset="100%" stopColor="rgba(0,0,0,0.25)" />
          </linearGradient>

          {/* Collar Shadow Gradient */}
          <radialGradient id={`collarShadow-${color}`} cx="50%" cy="30%" r="60%">
            <stop offset="0%" stopColor={c.collarInner} />
            <stop offset="100%" stopColor={c.foldColor} />
          </radialGradient>
        </defs>

        {/* ========================================================
            1. CHROME HOOK
            ======================================================== */}
        <g id="hanger-hook">
          {/* Swivel Mount Ring */}
          <ellipse cx="150" cy="50" rx="3.5" ry="2" fill={`url(#hookGrad-${color})`} />
          {/* Curved Hook Stem & Loop */}
          <path
            d="M150 49 C150 42 149 32 148 24 C147 14 153 6 163 6 C173 6 179 14 178 24 C177 30 171 35 165 37"
            stroke={`url(#hookGrad-${color})`}
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
        </g>

        {/* ========================================================
            2. WOODEN HANGER SHOULDERS
            ======================================================== */}
        <g id="hanger-wood">
          {/* Contoured Wooden Shoulders */}
          <path
            d="M150 48 C135 52 110 59 72 73 C66 75 62 80 64 84 C66 88 71 88 76 86 C115 73 138 67 150 67 C162 67 185 73 224 86 C229 88 234 88 236 84 C238 80 234 75 228 73 C190 59 165 52 150 48 Z"
            fill={`url(#woodGrad-${color})`}
            filter="drop-shadow(0 2px 3px rgba(0,0,0,0.3))"
          />
          {/* Wooden Hook Base Cap */}
          <path
            d="M144 48 C144 45 156 45 156 48 L154 54 C154 56 146 56 146 54 Z"
            fill={`url(#woodGrad-${color})`}
          />
        </g>

        {/* ========================================================
            3. INTERIOR NECKLINE & WOVEN BRAND TAG
            ======================================================== */}
        <g id="inside-collar">
          {/* Interior back neck fabric */}
          <ellipse cx="150" cy="74" rx="28" ry="12" fill={`url(#collarShadow-${color})`} />
          {/* Minimalist White Size/Brand Tag */}
          <rect
            x="146"
            y="72"
            width="8"
            height="14"
            rx="1.5"
            fill={c.tagColor}
            opacity="0.9"
          />
        </g>

        {/* ========================================================
            4. T-SHIRT BODY & DRAPED SLEEVES
            ======================================================== */}
        <g id="tshirt-main">
          {/* Complete Silhouette of Boxy Heavyweight Tee */}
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
            fill={`url(#bodyGrad-${color})`}
            stroke="rgba(0,0,0,0.15)"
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
            fill={`url(#torsoGrad-${color})`}
          />

          {/* ========================================================
              5. REALISTIC FABRIC FOLDS & SHADOWS
              ======================================================== */}
          {/* Armpit to Torso Left Shadow Fold */}
          <path
            d="M76 138 C80 165 84 195 82 230 C80 260 76 295 78 325"
            stroke={c.foldColor}
            strokeWidth="2"
            strokeOpacity="0.35"
            strokeLinecap="round"
            fill="none"
          />

          {/* Armpit to Torso Right Shadow Fold */}
          <path
            d="M224 138 C220 165 216 195 218 230 C220 260 224 295 222 325"
            stroke={c.foldColor}
            strokeWidth="2"
            strokeOpacity="0.35"
            strokeLinecap="round"
            fill="none"
          />

          {/* Left Sleeve Drape Crease */}
          <path
            d="M72 89 C64 105 52 125 45 145"
            stroke={c.foldColor}
            strokeWidth="1.8"
            strokeOpacity="0.3"
            strokeLinecap="round"
            fill="none"
          />

          {/* Right Sleeve Drape Crease */}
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

      {/* Floating Ground Ellipse Shadow (Optional) */}
      {shadow && (
        <div
          className="rounded-[100%] bg-black/40 blur-md pointer-events-none mt-2 transform scale-y-40 transition-all"
          style={{
            width: dimensions.width * 0.7,
            height: dimensions.height * 0.08,
          }}
        />
      )}
    </div>
  );
}
