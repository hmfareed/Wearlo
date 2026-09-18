"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useAdminTheme } from "./AdminThemeProvider";
import {
  LayoutDashboard,
  Shirt,
  Tag,
  Layers,
  Boxes,
  ShoppingBag,
  Clock,
  RefreshCw,
  Truck,
  CheckCircle2,
  RotateCcw,
  Users,
  UserCheck,
  Ticket,
  Percent,
  Megaphone,
  Image as ImageIcon,
  Star,
  BarChart3,
  Bell,
  Settings,
  X,
  ChevronRight,
  ShieldAlert,
} from "lucide-react";

interface AdminSidebarProps {
  collapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  orderCounts?: {
    all: number;
    pending: number;
    processing: number;
  };
  unreadNotificationsCount?: number;
}

export function AdminSidebar({
  collapsed,
  mobileOpen,
  onCloseMobile,
  orderCounts = { all: 0, pending: 0, processing: 0 },
  unreadNotificationsCount = 0,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const { theme } = useAdminTheme();

  // Navigation Items Structure matching Reference UI
  const navSections = [
    {
      title: "CATALOG",
      items: [
        { title: "Products", href: "/admin/products", icon: Shirt },
        { title: "Categories", href: "/admin/categories", icon: Tag },
        { title: "Collections", href: "/admin/categories?tab=collections", icon: Layers },
        { title: "Inventory", href: "/admin/inventory", icon: Boxes },
      ],
    },
    {
      title: "ORDERS",
      items: [
        {
          title: "All Orders",
          href: "/admin/orders",
          icon: ShoppingBag,
          badge: orderCounts.all > 0 ? orderCounts.all : undefined,
          badgeColor: "bg-rose-500 text-white",
        },
        {
          title: "Pending",
          href: "/admin/orders?status=PENDING",
          icon: Clock,
          badge: orderCounts.pending > 0 ? orderCounts.pending : undefined,
          badgeColor: "bg-rose-500 text-white",
        },
        {
          title: "Processing",
          href: "/admin/orders?status=PROCESSING",
          icon: RefreshCw,
          badge: orderCounts.processing > 0 ? orderCounts.processing : undefined,
          badgeColor: "bg-amber-500 text-neutral-950 font-bold",
        },
        { title: "Shipped", href: "/admin/orders?status=SHIPPED", icon: Truck },
        { title: "Delivered", href: "/admin/orders?status=DELIVERED", icon: CheckCircle2 },
        { title: "Returns", href: "/admin/orders?status=RETURN_REQUESTED", icon: RotateCcw },
      ],
    },
    {
      title: "CUSTOMERS",
      items: [
        { title: "Customers", href: "/admin/customers", icon: Users },
        { title: "Customer Groups", href: "/admin/customers?tab=groups", icon: UserCheck },
      ],
    },
    {
      title: "MARKETING",
      items: [
        { title: "Discounts", href: "/admin/discounts", icon: Percent },
        { title: "Coupons", href: "/admin/coupons", icon: Ticket },
        { title: "Promotions", href: "/admin/promotions", icon: Megaphone },
        { title: "Banners", href: "/admin/banners", icon: ImageIcon },
      ],
    },
    {
      title: "REVIEWS",
      items: [
        { title: "Reviews", href: "/admin/reviews", icon: Star },
      ],
    },
  ];

  const bottomItems = [
    { title: "Analytics", href: "/admin/analytics", icon: BarChart3 },
    {
      title: "Notifications",
      href: "/admin/notifications",
      icon: Bell,
      badge: unreadNotificationsCount > 0 ? unreadNotificationsCount : undefined,
      badgeColor: "bg-rose-500 text-white",
    },
    { title: "Settings", href: "/admin/settings", icon: Settings },
  ];

  const isLinkActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname.startsWith(href.split("?")[0]);
  };

  const renderNav = (isMobile: boolean = false) => (
    <div className="flex flex-col justify-between h-full py-4 overflow-y-auto">
      <div className="space-y-6 px-3">
        {/* Top: Dashboard Link */}
        <div>
          <Link
            href="/admin"
            onClick={isMobile ? onCloseMobile : undefined}
            className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all relative ${
              pathname === "/admin"
                ? "bg-blue-600/20 text-blue-400 border border-blue-500/30"
                : "text-neutral-300 hover:bg-neutral-850/50 hover:text-white"
            }`}
            style={{
              backgroundColor: pathname === "/admin" ? "var(--admin-active-nav)" : "transparent",
              color: pathname === "/admin" ? "var(--admin-text)" : "var(--admin-text-secondary)",
            }}
          >
            <LayoutDashboard className={`w-4 h-4 ${pathname === "/admin" ? "text-blue-400" : "text-neutral-400"}`} />
            {(!collapsed || isMobile) && (
              <>
                <span className="flex-1">Dashboard</span>
                {pathname === "/admin" && <ChevronRight className="w-3.5 h-3.5 opacity-60" />}
              </>
            )}
          </Link>
        </div>

        {/* Categorized Sections */}
        {navSections.map((sec) => (
          <div key={sec.title} className="space-y-1">
            {(!collapsed || isMobile) && (
              <div
                className="px-3.5 pb-1.5 text-[10px] font-bold uppercase tracking-wider text-neutral-500"
                style={{ color: "var(--admin-text-muted)" }}
              >
                {sec.title}
              </div>
            )}
            {sec.items.map((item) => {
              const active = isLinkActive(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={isMobile ? onCloseMobile : undefined}
                  title={collapsed && !isMobile ? item.title : undefined}
                  className={`flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium transition-all ${
                    active
                      ? "bg-neutral-800/80 text-white font-semibold"
                      : "text-neutral-400 hover:bg-neutral-850/40 hover:text-neutral-200"
                  }`}
                  style={{
                    backgroundColor: active ? "var(--admin-active-nav)" : "transparent",
                    color: active ? "var(--admin-text)" : "var(--admin-text-secondary)",
                  }}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${active ? "text-amber-400" : "text-neutral-400"}`} />
                  {(!collapsed || isMobile) && (
                    <>
                      <span className="flex-1 truncate">{item.title}</span>
                      {item.badge !== undefined && (
                        <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${item.badgeColor || "bg-neutral-800 text-neutral-300"}`}>
                          {item.badge}
                        </span>
                      )}
                    </>
                  )}
                </Link>
              );
            })}
          </div>
        ))}

        {/* Bottom Standalone items */}
        <div
          className="pt-3 border-t space-y-1"
          style={{ borderColor: "var(--admin-border)" }}
        >
          {bottomItems.map((item) => {
            const active = isLinkActive(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={isMobile ? onCloseMobile : undefined}
                title={collapsed && !isMobile ? item.title : undefined}
                className={`flex items-center gap-3 px-3.5 py-2 rounded-xl text-xs font-medium transition-all ${
                  active
                    ? "bg-neutral-800/80 text-white font-semibold"
                    : "text-neutral-400 hover:bg-neutral-850/40 hover:text-neutral-200"
                }`}
                style={{
                  backgroundColor: active ? "var(--admin-active-nav)" : "transparent",
                  color: active ? "var(--admin-text)" : "var(--admin-text-secondary)",
                }}
              >
                <Icon className={`w-4 h-4 shrink-0 ${active ? "text-amber-400" : "text-neutral-400"}`} />
                {(!collapsed || isMobile) && (
                  <>
                    <span className="flex-1 truncate">{item.title}</span>
                    {item.badge !== undefined && (
                      <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold ${item.badgeColor || "bg-rose-500 text-white"}`}>
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Store Status Card (from Reference UI) */}
      {(!collapsed || isMobile) && (
        <div className="px-3 pt-6">
          <div
            className="p-3.5 rounded-2xl border transition-colors"
            style={{
              backgroundColor: "var(--admin-card)",
              borderColor: "var(--admin-border)",
            }}
          >
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold" style={{ color: "var(--admin-text)" }}>
                Store Status
              </span>
              <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                <span>Online</span>
              </div>
            </div>
            <p className="text-[11px] text-neutral-400" style={{ color: "var(--admin-text-muted)" }}>
              Your store is running smoothly.
            </p>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside
        className={`hidden md:flex flex-col shrink-0 border-r transition-all duration-200 z-20 ${
          collapsed ? "w-20" : "w-64"
        }`}
        style={{
          backgroundColor: "var(--admin-sidebar)",
          borderColor: "var(--admin-border)",
        }}
      >
        {renderNav(false)}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
            onClick={onCloseMobile}
          />

          {/* Drawer Body */}
          <div
            className="relative w-72 max-w-[80vw] h-full shadow-2xl flex flex-col z-10"
            style={{
              backgroundColor: "var(--admin-sidebar)",
              color: "var(--admin-text)",
            }}
          >
            <div
              className="p-4 border-b flex items-center justify-between"
              style={{ borderColor: "var(--admin-border)" }}
            >
              <BrandLogo
                href="/admin"
                size="sm"
                variant={theme === "light" ? "dark" : "light"}
              />
              <button
                type="button"
                onClick={onCloseMobile}
                className="p-1 rounded-lg text-neutral-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{renderNav(true)}</div>
          </div>
        </div>
      )}
    </>
  );
}
