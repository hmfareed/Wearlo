"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { getCurrentUserAction, updateCustomerProfileAction, changeCustomerPasswordAction } from "@/actions/auth";
import { getCustomerOrdersAction } from "@/actions/order";
import { getWishlistAction } from "@/actions/wishlist";
import { getCustomerNotificationsAction } from "@/actions/notification";
import { formatPrice } from "@/lib/utils";
import {
  User,
  ShoppingBag,
  Heart,
  MapPin,
  Bell,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Key,
} from "lucide-react";

export default function AccountOverviewPage() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [unreadNotifications, setUnreadNotifications] = useState(0);

  // Profile Form state
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Password Form state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<{ type: "success" | "error"; text: string } | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const [userRes, ordersRes, wishlistRes, notifsRes] = await Promise.all([
          getCurrentUserAction(),
          getCustomerOrdersAction(),
          getWishlistAction(),
          getCustomerNotificationsAction(),
        ]);

        if (userRes.success && userRes.data) {
          setUser(userRes.data);
          setName(userRes.data.name || "");
          setPhone(userRes.data.phone || "");
        }

        if (ordersRes.success && ordersRes.data) {
          setOrders(ordersRes.data);
        }

        if (wishlistRes.success && wishlistRes.data) {
          setWishlistCount(wishlistRes.data.length);
        }

        if (notifsRes.success && notifsRes.data) {
          const unread = notifsRes.data.filter((n: any) => !n.read).length;
          setUnreadNotifications(unread);
        }
      } catch (err) {
        console.error("Account load error:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileMsg(null);

    const res = await updateCustomerProfileAction({ name, phone });
    if (res.success) {
      setProfileMsg({ type: "success", text: "Profile details updated successfully." });
    } else {
      setProfileMsg({ type: "error", text: res.error || "Failed to update profile." });
    }
    setProfileSaving(false);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordSaving(true);
    setPasswordMsg(null);

    const res = await changeCustomerPasswordAction({ currentPassword, newPassword });
    if (res.success) {
      setPasswordMsg({ type: "success", text: "Password changed successfully." });
      setCurrentPassword("");
      setNewPassword("");
    } else {
      setPasswordMsg({ type: "error", text: res.error || "Failed to change password." });
    }
    setPasswordSaving(false);
  };

  if (loading) {
    return (
      <div className="p-12 rounded-3xl bg-neutral-900/40 border border-neutral-850 flex items-center justify-center text-xs text-neutral-400 gap-2">
        <Loader2 className="w-4 h-4 animate-spin text-amber-500" />
        <span>Loading account overview...</span>
      </div>
    );
  }

  const recentOrders = orders.slice(0, 3);

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Welcome Banner */}
      <div className="p-8 rounded-3xl bg-neutral-900/60 border border-neutral-850 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1">
          <span className="text-[10px] font-mono uppercase tracking-widest text-amber-500 font-bold">
            Customer Profile
          </span>
          <h1 className="text-2xl font-extrabold text-white">
            Welcome back, {user?.name || "Shopper"}
          </h1>
          <p className="text-xs text-neutral-400">
            {user?.email} • Member since {user?.createdAt ? new Date(user.createdAt).getFullYear() : "2026"}
          </p>
        </div>

        <Link
          href="/shop"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-bold transition-all shadow-lg shadow-amber-500/10 self-start md:self-auto"
        >
          <span>Explore New Drops</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Link
          href="/account/orders"
          className="p-5 rounded-2xl bg-neutral-900/60 border border-neutral-850 hover:border-neutral-700 transition-colors group"
        >
          <div className="flex items-center justify-between text-neutral-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total Orders</span>
            <ShoppingBag className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-black text-white font-mono">{orders.length}</p>
          <span className="text-[10px] text-neutral-400 group-hover:text-amber-400 transition-colors flex items-center gap-1 mt-1">
            View orders →
          </span>
        </Link>

        <Link
          href="/account/wishlist"
          className="p-5 rounded-2xl bg-neutral-900/60 border border-neutral-850 hover:border-neutral-700 transition-colors group"
        >
          <div className="flex items-center justify-between text-neutral-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Wishlist</span>
            <Heart className="w-4 h-4 text-rose-400" />
          </div>
          <p className="text-2xl font-black text-white font-mono">{wishlistCount}</p>
          <span className="text-[10px] text-neutral-400 group-hover:text-rose-400 transition-colors flex items-center gap-1 mt-1">
            Saved garments →
          </span>
        </Link>

        <Link
          href="/account/addresses"
          className="p-5 rounded-2xl bg-neutral-900/60 border border-neutral-850 hover:border-neutral-700 transition-colors group"
        >
          <div className="flex items-center justify-between text-neutral-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Addresses</span>
            <MapPin className="w-4 h-4 text-blue-400" />
          </div>
          <p className="text-2xl font-black text-white font-mono">{user?.addresses?.length || 0}</p>
          <span className="text-[10px] text-neutral-400 group-hover:text-blue-400 transition-colors flex items-center gap-1 mt-1">
            Manage locations →
          </span>
        </Link>

        <Link
          href="/account/notifications"
          className="p-5 rounded-2xl bg-neutral-900/60 border border-neutral-850 hover:border-neutral-700 transition-colors group"
        >
          <div className="flex items-center justify-between text-neutral-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Unread Alerts</span>
            <Bell className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-black text-white font-mono">{unreadNotifications}</p>
          <span className="text-[10px] text-neutral-400 group-hover:text-emerald-400 transition-colors flex items-center gap-1 mt-1">
            Notification inbox →
          </span>
        </Link>
      </div>

      {/* Recent Orders Section */}
      <div className="p-6 rounded-3xl bg-neutral-900/60 border border-neutral-850 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-amber-500" />
            <span>Recent Orders</span>
          </h2>
          {orders.length > 0 && (
            <Link
              href="/account/orders"
              className="text-xs font-bold text-amber-400 hover:text-amber-300 transition-colors"
            >
              View All ({orders.length}) →
            </Link>
          )}
        </div>

        {orders.length === 0 ? (
          <div className="py-8 text-center text-xs text-neutral-400">
            You haven't placed any orders yet. When you complete a purchase, it will appear here.
          </div>
        ) : (
          <div className="divide-y divide-neutral-800">
            {recentOrders.map((ord) => (
              <div key={ord._id} className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-white">
                      #{ord.orderNumber}
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                      {ord.orderStatus.replace(/_/g, " ")}
                    </span>
                  </div>
                  <p className="text-[11px] text-neutral-400 mt-1">
                    {new Date(ord.createdAt).toLocaleDateString("en-GB")} • {ord.items.length}{" "}
                    {ord.items.length === 1 ? "item" : "items"}
                  </p>
                </div>

                <div className="text-right flex items-center gap-4">
                  <div>
                    <span className="font-mono text-xs font-bold text-white block">
                      {formatPrice(ord.total)}
                    </span>
                    <span className="text-[10px] text-emerald-400 font-semibold">
                      {ord.paymentStatus}
                    </span>
                  </div>
                  <Link
                    href={`/account/orders/${ord._id}`}
                    className="px-3 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-[11px] font-bold text-white transition-colors"
                  >
                    Details
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Two-Column Forms: Profile Info + Password Change */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profile Details Form */}
        <form
          onSubmit={handleUpdateProfile}
          className="p-6 rounded-3xl bg-neutral-900/60 border border-neutral-850 space-y-4"
        >
          <h2 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <User className="w-4 h-4 text-amber-500" />
            <span>Edit Profile</span>
          </h2>

          <div className="space-y-3 text-xs">
            <div className="space-y-1">
              <label className="text-neutral-400 font-semibold">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-neutral-400 font-semibold">Email (Immutable)</label>
              <input
                type="email"
                disabled
                value={user?.email || ""}
                className="w-full bg-neutral-950/50 border border-neutral-850 rounded-xl px-3 py-2 text-neutral-400 cursor-not-allowed"
              />
            </div>

            <div className="space-y-1">
              <label className="text-neutral-400 font-semibold">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="024 123 4567"
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={profileSaving}
            className="w-full py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
          >
            {profileSaving ? "Saving changes..." : "Save Profile Details"}
          </button>

          {profileMsg && (
            <p
              className={`text-[11px] font-semibold ${
                profileMsg.type === "success" ? "text-emerald-400" : "text-rose-400"
              }`}
            >
              {profileMsg.text}
            </p>
          )}
        </form>

        {/* Change Password Form */}
        <form
          onSubmit={handleChangePassword}
          className="p-6 rounded-3xl bg-neutral-900/60 border border-neutral-850 space-y-4"
        >
          <h2 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
            <Key className="w-4 h-4 text-amber-500" />
            <span>Update Password</span>
          </h2>

          <div className="space-y-3 text-xs">
            <div className="space-y-1">
              <label className="text-neutral-400 font-semibold">Current Password</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-neutral-400 font-semibold">New Password (Min 8 chars)</label>
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={passwordSaving}
            className="w-full py-2.5 px-4 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-bold transition-all cursor-pointer disabled:opacity-50"
          >
            {passwordSaving ? "Updating password..." : "Change Password"}
          </button>

          {passwordMsg && (
            <p
              className={`text-[11px] font-semibold ${
                passwordMsg.type === "success" ? "text-emerald-400" : "text-rose-400"
              }`}
            >
              {passwordMsg.text}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
