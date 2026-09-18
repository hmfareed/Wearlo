import React from "react";
import Link from "next/link";

export type BrandLogoVariant = "light" | "dark" | "auto" | "colored";
export type BrandLogoSize = "xs" | "sm" | "md" | "lg" | "xl";
export type BrandLogoLayout = "horizontal" | "stacked" | "icon-only" | "badge";

export interface BrandLogoProps {
  href?: string | null;
  className?: string;
  variant?: BrandLogoVariant;
  size?: BrandLogoSize;
  layout?: BrandLogoLayout;
  priority?: boolean;
  alt?: string;
}

// Aspect-ratio-preserving dimensions for each layout & size
const DIMENSIONS: Record<
  BrandLogoLayout,
  Record<BrandLogoSize, { width: number; height: number; cssClass: string }>
> = {
  horizontal: {
    xs: { width: 100, height: 18, cssClass: "h-[18px] w-auto" },
    sm: { width: 132, height: 24, cssClass: "h-[24px] w-auto" },
    md: { width: 175, height: 32, cssClass: "h-[32px] w-auto" },
    lg: { width: 230, height: 42, cssClass: "h-[42px] w-auto" },
    xl: { width: 300, height: 55, cssClass: "h-[55px] w-auto" },
  },
  stacked: {
    xs: { width: 70, height: 37, cssClass: "h-[37px] w-auto" },
    sm: { width: 90, height: 47, cssClass: "h-[47px] w-auto" },
    md: { width: 130, height: 68, cssClass: "h-[68px] w-auto" },
    lg: { width: 180, height: 95, cssClass: "h-[95px] w-auto" },
    xl: { width: 240, height: 126, cssClass: "h-[126px] w-auto" },
  },
  "icon-only": {
    xs: { width: 30, height: 18, cssClass: "h-[18px] w-auto" },
    sm: { width: 40, height: 24, cssClass: "h-[24px] w-auto" },
    md: { width: 53, height: 32, cssClass: "h-[32px] w-auto" },
    lg: { width: 73, height: 44, cssClass: "h-[44px] w-auto" },
    xl: { width: 100, height: 60, cssClass: "h-[60px] w-auto" },
  },
  badge: {
    xs: { width: 70, height: 37, cssClass: "h-[37px] w-auto rounded-lg" },
    sm: { width: 90, height: 47, cssClass: "h-[47px] w-auto rounded-xl" },
    md: { width: 130, height: 68, cssClass: "h-[68px] w-auto rounded-xl" },
    lg: { width: 180, height: 95, cssClass: "h-[95px] w-auto rounded-2xl" },
    xl: { width: 240, height: 126, cssClass: "h-[126px] w-auto rounded-2xl" },
  },
};

export function CoatHangerIcon() {
  return null;
}

export function BrandIcon({
  size = "md",
  variant = "light",
  className = "",
}: {
  size?: BrandLogoSize;
  variant?: BrandLogoVariant;
  className?: string;
}) {
  return (
    <BrandLogo
      href={null}
      layout="icon-only"
      size={size}
      variant={variant}
      className={className}
    />
  );
}

export function BrandLogo({
  href = "/",
  className = "",
  variant = "light",
  size = "md",
  layout = "horizontal",
  priority = false,
  alt = "Wearlo — More Than Just Clothes",
}: BrandLogoProps) {
  // Normalize colored or light variant
  const isLight = variant === "light" || variant === "colored";
  const isDark = variant === "dark";
  const isAuto = variant === "auto";

  const { width, height, cssClass } = DIMENSIONS[layout][size];

  // Pick source paths
  const getSrc = (style: "light" | "dark") => {
    if (layout === "badge") {
      return "/logo-original-card.jpg";
    }
    if (layout === "stacked") {
      return style === "light" ? "/logo-white.png" : "/logo-dark.png";
    }
    if (layout === "icon-only") {
      return style === "light" ? "/logo-icon-white.png" : "/logo-icon-dark.png";
    }
    // Default horizontal
    return style === "light"
      ? "/logo-horizontal-white.png"
      : "/logo-horizontal-dark.png";
  };

  const imageElement = isAuto ? (
    <>
      <img
        src={getSrc("dark")}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? "eager" : "lazy"}
        className={`object-contain block dark:hidden ${cssClass}`}
      />
      <img
        src={getSrc("light")}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? "eager" : "lazy"}
        className={`object-contain hidden dark:block ${cssClass}`}
      />
    </>
  ) : (
    <img
      src={getSrc(isDark ? "dark" : "light")}
      alt={alt}
      width={width}
      height={height}
      loading={priority ? "eager" : "lazy"}
      className={`object-contain ${cssClass}`}
    />
  );

  const content = (
    <span
      className={`inline-flex items-center select-none transition-opacity hover:opacity-90 ${className}`}
    >
      {imageElement}
    </span>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="inline-flex items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-400 rounded-md"
        aria-label={alt}
      >
        {content}
      </Link>
    );
  }

  return content;
}
