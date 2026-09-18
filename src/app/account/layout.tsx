"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { StoreNavbar } from "@/components/storefront/StoreNavbar";
import { CartDrawer } from "@/components/storefront/CartDrawer";
import { CartProvider } from "@/context/CartContext";
import { logoutAction } from "@/actions/auth";
import {
  User,
  ShoppingBag,
  Heart,
  MapPin,
  Bell,
  LogOut,
  ChevronRight,
} from "lucide-react";

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const navItems = [
    { label: "Account Overview", href: "/account", icon: User },
    { label: "My Orders", href: "/account/orders", icon: ShoppingBag },
    { label: "Saved Wishlist", href: "/account/wishlist", icon: Heart },
    { label: "Shipping Addresses", href: "/account/addresses", icon: MapPin },
    { label: "Notifications", href: "/account/notifications", icon: Bell },
  ];

  const handleLogout = async () => {
    await logoutAction();
    window.location.href = "/";
  };

  return (
    <CartProvider>
      <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col selection:bg-amber-500/30">
        <StoreNavbar />
        <CartDrawer />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 md:py-12 w-full flex-1">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Sidebar Desktop */}
            <aside className="hidden lg:block lg:col-span-3 space-y-6">
              <div className="p-6 rounded-3xl bg-neutral-900/60 border border-neutral-850 space-y-4">
                <span className="text-[10px] font-mono uppercase tracking-widest text-amber-500 font-bold">
                  Customer Portal
                </span>
                <h2 className="text-base font-extrabold text-white">My Account</h2>

                <nav className="space-y-1 pt-2">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const isActive =
                      item.href === "/account"
                        ? pathname === "/account"
                        : pathname.startsWith(item.href);

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                          isActive
                            ? "bg-amber-500 text-neutral-950 font-bold shadow-md shadow-amber-500/10"
                            : "text-neutral-400 hover:text-white hover:bg-neutral-800/60"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon className="w-4 h-4" />
                          <span>{item.label}</span>
                        </div>
                        <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                      </Link>
                    );
                  })}

                  <button
                    onClick={handleLogout}
                    className="w-full mt-4 pt-3 border-t border-neutral-800/80 flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </nav>
              </div>
            </aside>

            {/* Mobile Horizontal Navigation Strip */}
            <div className="lg:hidden col-span-1 overflow-x-auto pb-2 flex gap-2 no-scrollbar">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive =
                  item.href === "/account"
                    ? pathname === "/account"
                    : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                      isActive
                        ? "bg-amber-500 text-neutral-950 font-bold"
                        : "bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>

            {/* Main Account Content */}
            <section className="lg:col-span-9">{children}</section>
          </div>
        </div>
      </div>
    </CartProvider>
  );
}
