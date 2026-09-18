"use client";

import React, { useState } from "react";
import { AdminHeader } from "./AdminHeader";
import { AdminSidebar } from "./AdminSidebar";
import { AdminCommandPalette } from "./AdminCommandPalette";

interface AdminShellProps {
  children: React.ReactNode;
  session?: {
    name?: string;
    email?: string;
    role?: string;
  };
  orderCounts: {
    all: number;
    pending: number;
    processing: number;
  };
  unreadNotificationsCount: number;
  recentNotifications: any[];
  logoutAction: () => Promise<void>;
  markAllNotificationsReadAction: () => Promise<void>;
}

export function AdminShell({
  children,
  session,
  orderCounts,
  unreadNotificationsCount,
  recentNotifications,
  logoutAction,
  markAllNotificationsReadAction,
}: AdminShellProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Header */}
      <AdminHeader
        sidebarCollapsed={sidebarCollapsed}
        onToggleSidebar={() => setSidebarCollapsed(!sidebarCollapsed)}
        onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
        onOpenCommandPalette={() => setCommandPaletteOpen(true)}
        unreadNotificationsCount={unreadNotificationsCount}
        recentNotifications={recentNotifications}
        onMarkAllNotificationsRead={markAllNotificationsReadAction}
        session={session}
        logoutAction={logoutAction}
      />

      {/* Body: Sidebar + Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <AdminSidebar
          collapsed={sidebarCollapsed}
          mobileOpen={mobileSidebarOpen}
          onCloseMobile={() => setMobileSidebarOpen(false)}
          orderCounts={orderCounts}
          unreadNotificationsCount={unreadNotificationsCount}
        />

        {/* Scrollable Main Viewport */}
        <main
          className="flex-1 overflow-y-auto p-4 md:p-8"
          style={{
            backgroundColor: "var(--admin-bg)",
            color: "var(--admin-text)",
          }}
        >
          <div className="max-w-7xl mx-auto space-y-6">
            {children}
          </div>
        </main>
      </div>

      {/* Global Command Palette */}
      <AdminCommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
      />
    </div>
  );
}
