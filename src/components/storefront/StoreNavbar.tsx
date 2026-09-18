"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useCart } from "@/context/CartContext";
import {
  ShoppingBag,
  User,
  Bell,
  Search,
  Menu,
  X,
  Heart,
} from "lucide-react";

export function StoreNavbar() {
  const pathname = usePathname();
  const { totalItems, openCart } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "Tshirt", href: "/category/t-shirts" },
    { label: "Hoodies", href: "/category/hoodies" },
    { label: "Sweatshirts", href: "/category/sweatshirts" },
    { label: "Shop All", href: "/shop" },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 w-full border-b border-neutral-850 bg-neutral-950/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-18 flex items-center justify-between gap-4">
          {/* Left: Mobile hamburger & Logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="p-2 -ml-2 text-neutral-400 hover:text-white md:hidden"
              aria-label="Open menu"
            >
              <Menu className="w-6 h-6" />
            </button>
            <BrandLogo href="/" size="md" priority />
          </div>

          {/* Center: Desktop Pill Navigation */}
          <nav className="hidden md:flex items-center gap-1.5 p-1 rounded-full bg-neutral-900 border border-neutral-800 text-xs font-semibold">
            {navLinks.map((link) => {
              const isActive =
                link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`px-4 py-1.5 rounded-full transition-all ${
                    isActive
                      ? "bg-white text-neutral-950 font-bold shadow-sm"
                      : "text-neutral-400 hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right: Actions (Search, Wishlist, Account, Cart) */}
          <div className="flex items-center gap-2 sm:gap-3 text-neutral-300">
            {/* Search Trigger */}
            <button
              onClick={() => setSearchOpen(!searchOpen)}
              className="p-2 rounded-full hover:bg-neutral-850 text-neutral-400 hover:text-white transition-colors cursor-pointer"
              title="Search store"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Wishlist Link */}
            <Link
              href="/account/wishlist"
              className="p-2 rounded-full hover:bg-neutral-850 text-neutral-400 hover:text-white transition-colors hidden sm:inline-flex"
              title="Saved Wishlist"
            >
              <Heart className="w-5 h-5" />
            </Link>

            {/* Account Link */}
            <Link
              href="/account"
              className="p-2 rounded-full hover:bg-neutral-850 text-neutral-400 hover:text-white transition-colors"
              title="My Account"
            >
              <User className="w-5 h-5" />
            </Link>

            {/* Cart Trigger with Counter Badge */}
            <button
              onClick={openCart}
              className="p-2 rounded-full hover:bg-neutral-850 text-white relative transition-colors cursor-pointer"
              title="Shopping Cart"
            >
              <ShoppingBag className="w-5 h-5" />
              {totalItems > 0 && (
                <span className="absolute 0 top-0.5 right-0.5 w-4 h-4 rounded-full bg-amber-500 text-neutral-950 text-[10px] font-black flex items-center justify-center animate-pulse">
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Expandable Search Input Bar */}
        {searchOpen && (
          <div className="border-t border-neutral-850 bg-neutral-900/90 px-4 py-3">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (searchQuery.trim()) {
                  window.location.href = `/shop?search=${encodeURIComponent(searchQuery.trim())}`;
                }
              }}
              className="max-w-xl mx-auto relative flex items-center"
            >
              <Search className="w-4 h-4 text-neutral-500 absolute left-3.5" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search t-shirts, joggers, hoodies..."
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-10 pr-10 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="absolute right-3 text-neutral-500 hover:text-white text-xs font-bold"
              >
                ✕
              </button>
            </form>
          </div>
        )}
      </header>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            onClick={() => setMobileMenuOpen(false)}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
          />
          <div className="fixed inset-y-0 left-0 w-72 bg-neutral-950 border-r border-neutral-850 p-6 flex flex-col justify-between text-white shadow-2xl">
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-4 border-b border-neutral-850">
                <BrandLogo href="/" size="sm" />
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 text-neutral-400 hover:text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="space-y-2 text-sm font-medium">
                {navLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block px-3 py-2 rounded-xl text-neutral-300 hover:bg-neutral-900 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  href="/track-order"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block px-3 py-2 rounded-xl text-neutral-300 hover:bg-neutral-900 hover:text-white transition-colors"
                >
                  Track My Order
                </Link>
              </nav>
            </div>

            <div className="pt-6 border-t border-neutral-850 space-y-3">
              <Link
                href="/account"
                onClick={() => setMobileMenuOpen(false)}
                className="block w-full py-2.5 px-4 rounded-xl bg-neutral-900 text-center text-xs font-semibold text-white"
              >
                My Account
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
