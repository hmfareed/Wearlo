"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { getCustomerNotificationsAction, markNotificationAsReadAction } from "@/actions/notification";
import {
  Bell,
  CheckCircle2,
  Truck,
  Package,
  AlertCircle,
  Clock,
  ArrowRight,
  Loader2,
  Check,
} from "lucide-react";

export default function CustomerNotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    try {
      const res = await getCustomerNotificationsAction();
      if (res.success && res.data) {
        setNotifications(res.data);
      }
    } catch (err) {
      console.error("Failed to load notifications:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAsRead = async (id: string) => {
    await markNotificationAsReadAction(id);
    setNotifications((prev) =>
      prev.map((n) => (n._id === id ? { ...n, read: true } : n))
    );
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "ORDER_CONFIRMED":
        return <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
      case "ORDER_SHIPPED":
      case "ORDER_DELIVERED":
        return <Truck className="w-4 h-4 text-blue-400" />;
      case "ORDER_CANCELLED":
        return <AlertCircle className="w-4 h-4 text-rose-400" />;
      default:
        return <Bell className="w-4 h-4 text-amber-500" />;
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-850 pb-6">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-amber-500 font-bold">
            Customer Updates
          </span>
          <h1 className="text-xl md:text-2xl font-extrabold text-white mt-1">
            Notifications ({notifications.filter((n) => !n.read).length} Unread)
          </h1>
        </div>
      </div>

      {loading ? (
        <div className="p-16 rounded-3xl bg-neutral-900/40 border border-neutral-850 flex items-center justify-center text-xs text-neutral-400 gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-amber-500" />
          <span>Loading notifications...</span>
        </div>
      ) : notifications.length === 0 ? (
        <div className="p-16 text-center rounded-3xl bg-neutral-900/40 border border-neutral-850 space-y-4">
          <Bell className="w-10 h-10 text-neutral-700 mx-auto" />
          <h2 className="text-base font-bold text-white">No notifications yet</h2>
          <p className="text-xs text-neutral-400 max-w-sm mx-auto">
            Updates regarding your order dispatches, payments, and new season drops will be posted here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notif) => (
            <div
              key={notif._id}
              className={`p-5 rounded-2xl border transition-all flex items-start justify-between gap-4 ${
                notif.read
                  ? "bg-neutral-900/40 border-neutral-850/80 text-neutral-400"
                  : "bg-neutral-900/80 border-neutral-750 text-neutral-200 shadow-md shadow-black/20"
              }`}
            >
              <div className="flex items-start gap-3.5">
                <div className="p-2 rounded-xl bg-neutral-950 border border-neutral-800 shrink-0 mt-0.5">
                  {getNotificationIcon(notif.type)}
                </div>

                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-white">{notif.title}</h3>
                    {!notif.read && (
                      <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                    )}
                  </div>
                  <p className="text-[11px] leading-relaxed text-neutral-300">
                    {notif.message}
                  </p>
                  <p className="text-[10px] text-neutral-500 font-mono pt-1">
                    {new Date(notif.createdAt).toLocaleString("en-GB", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>

                  {notif.link && (
                    <div className="pt-2">
                      <Link
                        href={notif.link}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-400 hover:text-amber-300 transition-colors"
                      >
                        <span>View Details</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  )}
                </div>
              </div>

              {!notif.read && (
                <button
                  onClick={() => handleMarkAsRead(notif._id)}
                  className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white transition-colors cursor-pointer shrink-0"
                  title="Mark as read"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
