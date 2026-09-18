"use client";

import React, { useState, useEffect, useTransition } from "react";
import Link from "next/link";
import {
  getAdminNotificationsAction,
  markNotificationAsReadAction,
  markAllAdminNotificationsReadAction,
} from "@/actions/notification";
import {
  Bell,
  CheckCheck,
  Clock,
  ShoppingBag,
  Package,
  Star,
  RotateCcw,
  Loader2,
  ChevronRight,
  CheckCircle2,
} from "lucide-react";

export default function AdminNotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"ALL" | "UNREAD" | "ORDER" | "LOW_STOCK">("ALL");
  const [isPending, startTransition] = useTransition();

  const loadNotifications = async () => {
    setLoading(true);
    const res = await getAdminNotificationsAction();
    if (res.success && res.data) {
      setNotifications(res.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  const handleMarkAsRead = (id: string) => {
    startTransition(async () => {
      await markNotificationAsReadAction(id);
      await loadNotifications();
    });
  };

  const handleMarkAllRead = () => {
    startTransition(async () => {
      await markAllAdminNotificationsReadAction();
      await loadNotifications();
    });
  };

  const filtered = notifications.filter((n) => {
    if (filter === "UNREAD") return !n.read;
    if (filter === "ORDER") return n.type?.startsWith("ORDER");
    if (filter === "LOW_STOCK") return n.type === "LOW_STOCK";
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-bold tracking-tight" style={{ color: "var(--admin-text)" }}>
              Admin Notifications Center
            </h1>
            {unreadCount > 0 && (
              <span className="px-2.5 py-0.5 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs font-bold">
                {unreadCount} unread
              </span>
            )}
          </div>
          <p className="text-xs mt-1" style={{ color: "var(--admin-text-secondary)" }}>
            System alerts, incoming customer orders, fulfillment updates, and inventory thresholds.
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            type="button"
            onClick={handleMarkAllRead}
            disabled={isPending}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold hover:border-neutral-600 transition-colors cursor-pointer self-start sm:self-auto"
            style={{
              backgroundColor: "var(--admin-card)",
              borderColor: "var(--admin-border)",
              color: "var(--admin-text)",
            }}
          >
            <CheckCheck className="w-4 h-4 text-emerald-400" />
            <span>Mark All as Read</span>
          </button>
        )}
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b pb-3 text-xs" style={{ borderColor: "var(--admin-border)" }}>
        {[
          { label: "All Alerts", value: "ALL" },
          { label: `Unread (${unreadCount})`, value: "UNREAD" },
          { label: "Orders", value: "ORDER" },
          { label: "Low Stock", value: "LOW_STOCK" },
        ].map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => setFilter(t.value as any)}
            className={`px-3 py-1.5 rounded-xl font-semibold transition-colors cursor-pointer ${
              filter === t.value
                ? "bg-blue-600 text-white"
                : "text-neutral-400 hover:text-white hover:bg-neutral-850/40"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      {loading ? (
        <div className="py-20 flex justify-center items-center text-neutral-500 gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-amber-500" />
          <span className="text-xs">Loading notifications...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div
          className="py-16 text-center rounded-2xl border p-8"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <Bell className="w-10 h-10 mx-auto mb-3 text-neutral-600" />
          <h3 className="text-sm font-semibold" style={{ color: "var(--admin-text)" }}>
            No notifications found
          </h3>
          <p className="text-xs mt-1" style={{ color: "var(--admin-text-secondary)" }}>
            There are no notifications matching your selected filter.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((n) => (
            <div
              key={n._id}
              className={`p-4 rounded-2xl border transition-all flex items-start justify-between gap-4 ${
                !n.read ? "border-amber-500/30" : ""
              }`}
              style={{
                backgroundColor: !n.read ? "rgba(245, 158, 11, 0.04)" : "var(--admin-card)",
                borderColor: !n.read ? "rgba(245, 158, 11, 0.3)" : "var(--admin-border)",
              }}
            >
              <div className="flex items-start gap-3.5">
                <div
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${
                    n.type?.startsWith("ORDER")
                      ? "bg-blue-500/10 text-blue-400 border-blue-500/20"
                      : n.type === "LOW_STOCK"
                      ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                      : "bg-purple-500/10 text-purple-400 border-purple-500/20"
                  }`}
                >
                  {n.type?.startsWith("ORDER") ? (
                    <ShoppingBag className="w-4 h-4" />
                  ) : n.type === "LOW_STOCK" ? (
                    <Package className="w-4 h-4" />
                  ) : (
                    <Bell className="w-4 h-4" />
                  )}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="text-xs font-bold" style={{ color: "var(--admin-text)" }}>
                      {n.title}
                    </h3>
                    {!n.read && (
                      <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                    )}
                  </div>
                  <p className="text-xs leading-relaxed" style={{ color: "var(--admin-text-secondary)" }}>
                    {n.message}
                  </p>
                  <div className="flex items-center gap-1.5 text-[11px] pt-1" style={{ color: "var(--admin-text-muted)" }}>
                    <Clock className="w-3 h-3" />
                    <span>{new Date(n.createdAt).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 self-center">
                {n.link && (
                  <Link
                    href={n.link}
                    onClick={() => {
                      if (!n.read) handleMarkAsRead(n._id);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-medium hover:border-neutral-600 transition-colors"
                    style={{
                      backgroundColor: "var(--admin-bg)",
                      borderColor: "var(--admin-border)",
                      color: "var(--admin-text)",
                    }}
                  >
                    <span>Inspect</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </Link>
                )}

                {!n.read && (
                  <button
                    type="button"
                    onClick={() => handleMarkAsRead(n._id)}
                    className="p-1.5 rounded-lg text-neutral-400 hover:text-emerald-400 transition-colors"
                    title="Mark as read"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
