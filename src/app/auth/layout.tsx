import React from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-neutral-950 text-neutral-100 selection:bg-neutral-800">
      {/* Top navigation header */}
      <header className="px-6 py-6 flex items-center justify-between border-b border-neutral-900">
        <BrandLogo href="/" variant="light" size="md" />
        <Link
          href="/"
          className="text-xs font-medium text-neutral-400 hover:text-white transition-colors flex items-center gap-1 uppercase tracking-wider"
        >
          ← Return to Store
        </Link>
      </header>

      {/* Main Form Center Stage */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-md">{children}</div>
      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-xs text-neutral-500 border-t border-neutral-900">
        <p>© {new Date().getFullYear()} Wearlo Fashion Brand. All rights reserved.</p>
      </footer>
    </div>
  );
}
