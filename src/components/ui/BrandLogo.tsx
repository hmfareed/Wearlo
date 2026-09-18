import React from "react";
import Link from "next/link";

interface BrandLogoProps {
  href?: string;
  className?: string;
  variant?: "dark" | "light" | "colored";
  size?: "sm" | "md" | "lg";
}

export function CoatHangerIcon() {
  return null;
}

export function BrandLogo({
  href = "/",
  className = "",
  variant = "light",
  size = "md",
}: BrandLogoProps) {
  const isDarkText = variant === "dark";
  const sizeClasses = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-2xl",
  };

  const content = (
    <div
      className={`inline-flex items-center font-extrabold tracking-[0.24em] uppercase transition-opacity hover:opacity-90 ${
        sizeClasses[size]
      } ${isDarkText ? "text-neutral-900" : "text-white"} ${className}`}
    >
      <span>WEARLO</span>
    </div>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }

  return content;
}
