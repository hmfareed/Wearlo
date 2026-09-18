import React from "react";
import Link from "next/link";

interface BrandLogoProps {
  href?: string;
  className?: string;
  variant?: "dark" | "light" | "colored";
  size?: "sm" | "md" | "lg";
}

export function CoatHangerIcon({ className = "w-6 h-6" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {/* Hook */}
      <path d="M12 2a3 3 0 0 1 3 3c0 1.3-.8 2.4-2 2.8V9" />
      {/* Hanger shoulders */}
      <path d="M12 9 3.5 15.5a1.5 1.5 0 0 0 .9 2.5h15.2a1.5 1.5 0 0 0 .9-2.5L12 9z" />
    </svg>
  );
}

export function BrandLogo({
  href = "/",
  className = "",
  variant = "light",
  size = "md",
}: BrandLogoProps) {
  const isDarkText = variant === "dark";
  const sizeClasses = {
    sm: "text-lg gap-1.5",
    md: "text-xl gap-2",
    lg: "text-2xl gap-2.5",
  };

  const iconSizes = {
    sm: "w-5 h-5",
    md: "w-6 h-6",
    lg: "w-8 h-8",
  };

  const content = (
    <div
      className={`inline-flex items-center font-bold tracking-wider uppercase transition-opacity hover:opacity-90 ${
        sizeClasses[size]
      } ${isDarkText ? "text-neutral-900" : "text-white"} ${className}`}
    >
      <CoatHangerIcon className={`${iconSizes[size]} text-amber-500`} />
      <span className="font-extrabold tracking-widest">WEARLO</span>
    </div>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }

  return content;
}
