"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useAdminTheme } from "./AdminThemeProvider";
import {
  Menu,
  Search,
  Bell,
  Sun,
  Moon,
  ChevronDown,
  ExternalLink,
  LogOut,
  Settings,
  CheckCheck,
  Clock,
  User,
  PanelLeftClose,
  PanelLeft,
} from "lucide-react";

interface AdminHeaderProps {
  sidebarCollapsed: boolean;
  onToggleSidebar: () => void;
  onOpenMobileSidebar: () => void;
  onOpenCommandPalette: () => void;
  unreadNotificationsCount?: number;
  recentNotifications?: any[];
  onMarkAllNotificationsRead?: () => Promise<void>;
  session?: {
    name?: string;
    email?: string;
    role?: string;
  };
  logoutAction: () => Promise<void>;
}

export function AdminHeader({
  sidebarCollapsed,
  onToggleSidebar,
  onOpenMobileSidebar,
  onOpenCommandPalette,
  unreadNotificationsCount = 0,
  recentNotifications = [],
  onMarkAllNotificationsRead,
  session,
  logoutAction,
}: AdminHeaderProps) {
  const { theme, toggleTheme } = useAdminTheme();

  // Dropdown states
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notificationsRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (notificationsRef.current && !notificationsRef.current.contains(e.target as Node)) {
        setNotificationsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header
      className="h-16 px-4 md:px-6 border-b flex items-center justify-between sticky top-0 z-30 backdrop-blur-md transition-colors"
      style={{
        backgroundColor: "var(--admin-header)",
        borderColor: "var(--admin-border)",
      }}
    >
      {/* Left: Hamburger & Logo */}
      <div className="flex items-center gap-3">
        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={onOpenMobileSidebar}
          className="p-2 rounded-xl text-neutral-400 hover:text-white md:hidden hover:bg-neutral-850 transition-colors"
          title="Open Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Desktop Sidebar Collapse Toggle */}
        <button
          type="button"
          onClick={onToggleSidebar}
          className="hidden md:flex p-2 rounded-xl text-neutral-400 hover:text-white hover:bg-neutral-850/50 transition-colors"
          title={sidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
        >
          {sidebarCollapsed ? (
            <PanelLeft className="w-4 h-4 text-neutral-400" />
          ) : (
            <PanelLeftClose className="w-4 h-4 text-neutral-400" />
          )}
        </button>

        <BrandLogo
          href="/admin"
          size="sm"
          variant={theme === "light" ? "dark" : "light"}
          priority
        />
      </div>

      {/* Center: Search Trigger (Cmd+K) */}
      <div className="flex-1 max-w-xl mx-4 hidden sm:block">
        <button
          type="button"
          onClick={onOpenCommandPalette}
          className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl border text-xs text-neutral-400 hover:border-neutral-700 transition-all cursor-pointer shadow-sm"
          style={{
            backgroundColor: "var(--admin-input)",
            borderColor: "var(--admin-border)",
            color: "var(--admin-text-secondary)",
          }}
        >
          <div className="flex items-center gap-2.5">
            <Search className="w-3.5 h-3.5 text-neutral-400" />
            <span>Search anything... (products, orders, customers, etc.)</span>
          </div>
          <kbd
            className="px-2 py-0.5 rounded text-[10px] font-mono border"
            style={{
              borderColor: "var(--admin-border)",
              backgroundColor: "var(--admin-bg)",
              color: "var(--admin-text-muted)",
            }}
          >
            ⌘ K
          </kbd>
        </button>
      </div>

      {/* Right: Actions (Notifications, Theme Toggle, Profile Pill) */}
      <div className="flex items-center gap-2 md:gap-3">
        {/* Mobile Search Trigger Icon */}
        <button
          type="button"
          onClick={onOpenCommandPalette}
          className="p-2 rounded-xl text-neutral-400 hover:text-white sm:hidden transition-colors"
          title="Search"
        >
          <Search className="w-4 h-4" />
        </button>

        {/* Notifications Popover */}
        <div className="relative" ref={notificationsRef}>
          <button
            type="button"
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            className="relative p-2 rounded-xl text-neutral-400 hover:text-white transition-colors cursor-pointer"
            style={{
              backgroundColor: notificationsOpen ? "var(--admin-card-hover)" : "transparent",
            }}
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center animate-pulse">
                {unreadNotificationsCount > 9 ? "9+" : unreadNotificationsCount}
              </span>
            )}
          </button>

          {notificationsOpen && (
            <div
              className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border shadow-2xl overflow-hidden z-40"
              style={{
                backgroundColor: "var(--admin-card)",
                borderColor: "var(--admin-border)",
                color: "var(--admin-text)",
              }}
            >
              {/* Popover Header */}
              <div
                className="p-3.5 border-b flex items-center justify-between"
                style={{ borderColor: "var(--admin-border)" }}
              >
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold">Admin Notifications</span>
                  {unreadNotificationsCount > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-400 text-[10px] font-bold">
                      {unreadNotificationsCount} new
                    </span>
                  )}
                </div>
                {onMarkAllNotificationsRead && unreadNotificationsCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      onMarkAllNotificationsRead();
                      setNotificationsOpen(false);
                    }}
                    className="text-[11px] text-amber-400 hover:text-amber-300 flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span>Mark all read</span>
                  </button>
                )}
              </div>

              {/* Popover Notifications List */}
              <div className="max-h-72 overflow-y-auto divide-y divide-neutral-850/40">
                {recentNotifications.length === 0 ? (
                  <div className="py-8 text-center text-xs text-neutral-500">
                    No new notifications. Everything is running smoothly!
                  </div>
                ) : (
                  recentNotifications.slice(0, 5).map((n) => (
                    <Link
                      key={n._id}
                      href={n.link || "/admin/notifications"}
                      onClick={() => setNotificationsOpen(false)}
                      className={`p-3 block hover:bg-neutral-850/40 transition-colors ${
                        !n.read ? "bg-amber-500/5" : ""
                      }`}
                    >
                      <p className="text-xs font-semibold text-white truncate">{n.title}</p>
                      <p className="text-[11px] text-neutral-400 mt-0.5 line-clamp-2">
                        {n.message}
                      </p>
                      <div className="flex items-center gap-1 text-[10px] text-neutral-500 mt-1">
                        <Clock className="w-3 h-3" />
                        <span>{new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </Link>
                  ))
                )}
              </div>

              {/* Popover Footer */}
              <div
                className="p-2.5 border-t text-center"
                style={{
                  borderColor: "var(--admin-border)",
                  backgroundColor: "var(--admin-bg)",
                }}
              >
                <Link
                  href="/admin/notifications"
                  onClick={() => setNotificationsOpen(false)}
                  className="text-xs font-semibold text-amber-400 hover:text-amber-300"
                >
                  View All Notifications →
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* AMOLED Dark / Clean Light Mode Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          className="p-2 rounded-xl text-neutral-400 hover:text-white transition-all cursor-pointer"
          title={theme === "dark" ? "Switch to Light Mode" : "Switch to AMOLED Dark"}
          style={{
            backgroundColor: "transparent",
          }}
        >
          {theme === "dark" ? (
            <Sun className="w-4 h-4 text-amber-400 hover:rotate-90 transition-transform duration-300" />
          ) : (
            <Moon className="w-4 h-4 text-neutral-700 hover:-rotate-12 transition-transform duration-300" />
          )}
        </button>

        {/* Admin Profile Pill */}
        <div className="relative" ref={profileRef}>
          <button
            type="button"
            onClick={() => setProfileOpen(!profileOpen)}
            className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl border transition-all cursor-pointer"
            style={{
              backgroundColor: "var(--admin-card)",
              borderColor: "var(--admin-border)",
            }}
          >
            <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-amber-500 to-amber-300 text-neutral-950 font-extrabold text-xs flex items-center justify-center shrink-0">
              {session?.name ? session.name[0].toUpperCase() : "A"}
            </div>
            <div className="text-left hidden md:block">
              <p className="text-xs font-bold leading-tight truncate max-w-[100px]" style={{ color: "var(--admin-text)" }}>
                {session?.name || "Admin"}
              </p>
              <p className="text-[10px] uppercase font-semibold text-amber-400 leading-tight">
                {session?.role === "ADMIN" ? "Super Admin" : "Staff"}
              </p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-neutral-400" />
          </button>

          {profileOpen && (
            <div
              className="absolute right-0 mt-2 w-56 rounded-2xl border shadow-2xl p-1.5 z-40"
              style={{
                backgroundColor: "var(--admin-card)",
                borderColor: "var(--admin-border)",
                color: "var(--admin-text)",
              }}
            >
              <div className="p-3 border-b mb-1" style={{ borderColor: "var(--admin-border)" }}>
                <p className="text-xs font-bold truncate">{session?.name || "Administrator"}</p>
                <p className="text-[11px] text-neutral-400 truncate">{session?.email || "admin@wearlo.com"}</p>
              </div>

              <Link
                href="/admin/settings"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-neutral-300 hover:bg-neutral-850 hover:text-white transition-colors"
              >
                <Settings className="w-3.5 h-3.5 text-neutral-400" />
                <span>Store Settings</span>
              </Link>

              <Link
                href="/"
                target="_blank"
                onClick={() => setProfileOpen(false)}
                className="flex items-center justify-between px-3 py-2 rounded-xl text-xs text-neutral-300 hover:bg-neutral-850 hover:text-white transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <ExternalLink className="w-3.5 h-3.5 text-neutral-400" />
                  <span>View Live Storefront</span>
                </div>
              </Link>

              <div className="pt-1 mt-1 border-t" style={{ borderColor: "var(--admin-border)" }}>
                <form
                  action={async () => {
                    setProfileOpen(false);
                    await logoutAction();
                  }}
                >
                  <button
                    type="submit"
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer text-left"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
