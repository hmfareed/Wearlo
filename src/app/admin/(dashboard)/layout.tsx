import React from "react";
import Link from "next/link";
import { getSession } from "@/lib/auth";
import { BrandLogo } from "@/components/ui/BrandLogo";
import {
  LayoutDashboard,
  Shirt,
  Tag,
  Boxes,
  ShoppingBag,
  Users,
  ExternalLink,
  LogOut,
  ShieldAlert,
  Ticket,
  Star,
  MapPin,
} from "lucide-react";
import { logoutAction } from "@/actions/auth";
import { redirect } from "next/navigation";

async function handleLogout() {
  "use server";
  await logoutAction();
  redirect("/admin/login");
}

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  return (
    <div className="min-h-screen flex bg-neutral-950 text-neutral-100 selection:bg-amber-500/30 selection:text-amber-200">
      {/* Sidebar */}
      <aside className="w-64 border-r border-neutral-850 bg-neutral-925 flex flex-col justify-between hidden md:flex shrink-0">
        <div>
          {/* Logo & Portal Badge */}
          <div className="p-6 border-b border-neutral-850">
            <BrandLogo href="/admin" size="md" />
            <div className="mt-2.5 flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[11px] font-semibold tracking-wider uppercase w-fit">
              <ShieldAlert className="w-3 h-3" />
              <span>Operations Panel</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="p-4 space-y-1 text-sm font-medium">
            <Link
              href="/admin"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-neutral-850 text-neutral-300 hover:text-white transition-all"
            >
              <LayoutDashboard className="w-4 h-4 text-amber-500" />
              <span>Dashboard Overview</span>
            </Link>

            <div className="pt-4 pb-1 px-3 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
              Catalog Management
            </div>

            <Link
              href="/admin/products"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-neutral-850 text-neutral-300 hover:text-white transition-all"
            >
              <Shirt className="w-4 h-4 text-neutral-400" />
              <span>Products & Variants</span>
            </Link>

            <Link
              href="/admin/categories"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-neutral-850 text-neutral-300 hover:text-white transition-all"
            >
              <Tag className="w-4 h-4 text-neutral-400" />
              <span>Categories</span>
            </Link>

            <Link
              href="/admin/inventory"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-neutral-850 text-neutral-300 hover:text-white transition-all"
            >
              <Boxes className="w-4 h-4 text-neutral-400" />
              <span>Inventory & Stock</span>
            </Link>

            <div className="pt-4 pb-1 px-3 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
              Fulfillment & Clients
            </div>

            <Link
              href="/admin/orders"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-neutral-850 text-neutral-300 hover:text-white transition-all"
            >
              <ShoppingBag className="w-4 h-4 text-neutral-400" />
              <span>Orders & Shipping</span>
            </Link>

            <Link
              href="/admin/customers"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-neutral-850 text-neutral-300 hover:text-white transition-all"
            >
              <Users className="w-4 h-4 text-neutral-400" />
              <span>Customer Base</span>
            </Link>

            <div className="pt-4 pb-1 px-3 text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
              Marketing & Settings
            </div>

            <Link
              href="/admin/coupons"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-neutral-850 text-neutral-300 hover:text-white transition-all"
            >
              <Ticket className="w-4 h-4 text-neutral-400" />
              <span>Coupons & Discounts</span>
            </Link>

            <Link
              href="/admin/reviews"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-neutral-850 text-neutral-300 hover:text-white transition-all"
            >
              <Star className="w-4 h-4 text-neutral-400" />
              <span>Reviews Moderation</span>
            </Link>

            <Link
              href="/admin/settings/zones"
              className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl hover:bg-neutral-850 text-neutral-300 hover:text-white transition-all"
            >
              <MapPin className="w-4 h-4 text-neutral-400" />
              <span>Delivery Zones</span>
            </Link>
          </nav>
        </div>

        {/* User Info & Storefront Exit */}
        <div className="p-4 border-t border-neutral-850 space-y-2">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-between px-3 py-2 rounded-lg text-xs text-neutral-400 hover:text-white hover:bg-neutral-850 transition-colors"
          >
            <span>View Live Storefront</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </Link>

          <div className="pt-2 flex items-center justify-between px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800">
            <div className="truncate mr-2">
              <p className="text-xs font-semibold text-white truncate">
                {session?.name || "Administrator"}
              </p>
              <p className="text-[11px] text-neutral-500 truncate">
                {session?.email || "admin@wearlo.com"}
              </p>
            </div>
            <form action={handleLogout}>
              <button
                type="submit"
                title="Log out"
                className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </aside>

      {/* Main Content Viewport */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Header */}
        <header className="h-16 px-6 border-b border-neutral-850 bg-neutral-900/60 backdrop-blur-lg flex items-center justify-between md:hidden">
          <BrandLogo href="/admin" size="sm" />
          <form action={handleLogout}>
            <button
              type="submit"
              className="text-xs text-neutral-400 hover:text-rose-400 transition-colors flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </form>
        </header>

        {/* Scrollable Workspace */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
