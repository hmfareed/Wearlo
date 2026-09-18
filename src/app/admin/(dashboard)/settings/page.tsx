"use client";

import React, { useState, useEffect, useTransition } from "react";
import Link from "next/link";
import { getStoreSettingsAction, updateStoreSettingsAction } from "@/actions/admin";
import {
  Settings,
  Store,
  CreditCard,
  Truck,
  Users,
  ShieldCheck,
  Save,
  Loader2,
  CheckCircle2,
  ExternalLink,
  MapPin,
  Sparkles,
} from "lucide-react";

export default function AdminSettingsPage() {
  const [activeTab, setActiveTab] = useState<"store" | "payments" | "shipping" | "users" | "security">("store");
  const [loading, setLoading] = useState(true);

  // Store Settings Form
  const [storeName, setStoreName] = useState("Wearlo");
  const [currency, setCurrency] = useState("GHS");
  const [currencySymbol, setCurrencySymbol] = useState("GH₵");
  const [lowStockThreshold, setLowStockThreshold] = useState(5);
  const [announcementText, setAnnouncementText] = useState("");
  const [announcementActive, setAnnouncementActive] = useState(true);

  const [msg, setMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const loadSettings = async () => {
    setLoading(true);
    const res = await getStoreSettingsAction();
    if (res.success && res.data) {
      setStoreName(res.data.storeName || "Wearlo");
      setCurrency(res.data.currency || "GHS");
      setCurrencySymbol(res.data.currencySymbol || "GH₵");
      setLowStockThreshold(res.data.lowStockThreshold || 5);
      setAnnouncementText(res.data.announcementBarText || "");
      setAnnouncementActive(res.data.announcementBarActive ?? true);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSaveStore = (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);

    startTransition(async () => {
      const res = await updateStoreSettingsAction({
        storeName,
        currency,
        currencySymbol,
        lowStockThreshold,
        announcementBarText: announcementText,
        announcementBarActive: announcementActive,
      });

      if (res.success) {
        setMsg("Store settings updated successfully.");
        await loadSettings();
      }
    });
  };

  const tabs = [
    { id: "store", label: "Store", icon: Store },
    { id: "payments", label: "Payments", icon: CreditCard },
    { id: "shipping", label: "Shipping", icon: Truck },
    { id: "users", label: "Admin Users", icon: Users },
    { id: "security", label: "Security & Logs", icon: ShieldCheck },
  ] as const;

  if (loading) {
    return (
      <div className="py-24 flex items-center justify-center text-neutral-500 gap-2">
        <Loader2 className="w-6 h-6 animate-spin text-amber-500" />
        <span className="text-sm">Loading store configurations...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: "var(--admin-text)" }}>
          Store Settings
        </h1>
        <p className="text-xs mt-1" style={{ color: "var(--admin-text-secondary)" }}>
          Manage store identity, Paystack payment gateway, shipping zones, and administrator accounts.
        </p>
      </div>

      {msg && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{msg}</span>
        </div>
      )}

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b pb-3 text-xs overflow-x-auto" style={{ borderColor: "var(--admin-border)" }}>
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl font-semibold transition-all cursor-pointer whitespace-nowrap ${
                isActive
                  ? "bg-blue-600 text-white shadow-sm"
                  : "text-neutral-400 hover:text-white hover:bg-neutral-850/40"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab: Store */}
      {activeTab === "store" && (
        <form onSubmit={handleSaveStore} className="space-y-6">
          <div
            className="p-6 rounded-2xl border space-y-4"
            style={{
              backgroundColor: "var(--admin-card)",
              borderColor: "var(--admin-border)",
            }}
          >
            <h2 className="text-sm font-bold border-b pb-3" style={{ borderColor: "var(--admin-border)", color: "var(--admin-text)" }}>
              General Store Attributes
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: "var(--admin-text-secondary)" }}>
                  Store Brand Name
                </label>
                <input
                  type="text"
                  required
                  value={storeName}
                  onChange={(e) => setStoreName(e.target.value)}
                  className="w-full border rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-amber-500"
                  style={{
                    backgroundColor: "var(--admin-input)",
                    borderColor: "var(--admin-border)",
                    color: "var(--admin-text)",
                  }}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: "var(--admin-text-secondary)" }}>
                  Low Stock Threshold Warning
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  value={lowStockThreshold}
                  onChange={(e) => setLowStockThreshold(Number(e.target.value))}
                  className="w-full border rounded-xl px-3.5 py-2.5 text-xs font-mono focus:outline-none focus:border-amber-500"
                  style={{
                    backgroundColor: "var(--admin-input)",
                    borderColor: "var(--admin-border)",
                    color: "var(--admin-text)",
                  }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: "var(--admin-text-secondary)" }}>
                  Currency Code
                </label>
                <input
                  type="text"
                  required
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value.toUpperCase())}
                  className="w-full border rounded-xl px-3.5 py-2.5 text-xs font-mono focus:outline-none focus:border-amber-500"
                  style={{
                    backgroundColor: "var(--admin-input)",
                    borderColor: "var(--admin-border)",
                    color: "var(--admin-text)",
                  }}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: "var(--admin-text-secondary)" }}>
                  Currency Symbol Display
                </label>
                <input
                  type="text"
                  required
                  value={currencySymbol}
                  onChange={(e) => setCurrencySymbol(e.target.value)}
                  className="w-full border rounded-xl px-3.5 py-2.5 text-xs font-mono focus:outline-none focus:border-amber-500"
                  style={{
                    backgroundColor: "var(--admin-input)",
                    borderColor: "var(--admin-border)",
                    color: "var(--admin-text)",
                  }}
                />
              </div>
            </div>

            <div className="pt-2">
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: "var(--admin-text-secondary)" }}>
                Announcement Bar Notice
              </label>
              <input
                type="text"
                value={announcementText}
                onChange={(e) => setAnnouncementText(e.target.value)}
                placeholder="Notice shown at top of website..."
                className="w-full border rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-amber-500"
                style={{
                  backgroundColor: "var(--admin-input)",
                  borderColor: "var(--admin-border)",
                  color: "var(--admin-text)",
                }}
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isPending}
              className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-amber-500/10 cursor-pointer"
            >
              {isPending ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Save Store Settings</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}

      {/* Tab: Payments */}
      {activeTab === "payments" && (
        <div
          className="p-6 rounded-2xl border space-y-5"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: "var(--admin-border)" }}>
            <div>
              <h2 className="text-base font-bold" style={{ color: "var(--admin-text)" }}>
                Paystack Payment Gateway
              </h2>
              <p className="text-xs" style={{ color: "var(--admin-text-secondary)" }}>
                Secure automated online checkout and payment verification.
              </p>
            </div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              Connected
            </span>
          </div>

          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between p-3.5 rounded-xl border" style={{ borderColor: "var(--admin-border)", backgroundColor: "var(--admin-bg)" }}>
              <div>
                <p className="font-bold" style={{ color: "var(--admin-text)" }}>Integration Status</p>
                <p style={{ color: "var(--admin-text-secondary)" }}>Using server environment credentials</p>
              </div>
              <span className="font-mono text-emerald-400 font-bold">READY</span>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl border" style={{ borderColor: "var(--admin-border)", backgroundColor: "var(--admin-bg)" }}>
              <div>
                <p className="font-bold" style={{ color: "var(--admin-text)" }}>Default Settlement Currency</p>
                <p style={{ color: "var(--admin-text-secondary)" }}>Transactions initialized in Ghana Cedis</p>
              </div>
              <span className="font-mono font-bold" style={{ color: "var(--admin-text)" }}>GHS (GH₵)</span>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl border" style={{ borderColor: "var(--admin-border)", backgroundColor: "var(--admin-bg)" }}>
              <div>
                <p className="font-bold" style={{ color: "var(--admin-text)" }}>Accepted Channels</p>
                <p style={{ color: "var(--admin-text-secondary)" }}>MTN Mobile Money, Telecel Cash, AT Money, Visa, Mastercard</p>
              </div>
              <span className="font-bold text-blue-400">MoMo & Cards</span>
            </div>

            <div className="p-3.5 rounded-xl bg-amber-500/5 border border-amber-500/20 text-neutral-400 text-xs">
              💡 <strong>Security note:</strong> Secret API keys (PAYSTACK_SECRET_KEY) are kept strictly server-side in environment variables and are never exposed in frontend settings.
            </div>
          </div>
        </div>
      )}

      {/* Tab: Shipping */}
      {activeTab === "shipping" && (
        <div
          className="p-6 rounded-2xl border space-y-5"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: "var(--admin-border)" }}>
            <div>
              <h2 className="text-base font-bold" style={{ color: "var(--admin-text)" }}>
                Delivery Zones & Regional Rates
              </h2>
              <p className="text-xs" style={{ color: "var(--admin-text-secondary)" }}>
                Configure city dispatch hubs, turnaround times, and delivery pricing.
              </p>
            </div>
            <Link
              href="/admin/settings/zones"
              className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-sm transition-colors"
            >
              <span>Manage Zones</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="p-4 rounded-xl border flex items-center justify-between" style={{ borderColor: "var(--admin-border)", backgroundColor: "var(--admin-bg)" }}>
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold" style={{ color: "var(--admin-text)" }}>Regional Hub Routing</p>
                <p className="text-[11px]" style={{ color: "var(--admin-text-secondary)" }}>
                  Customer checkout dynamically calculates shipping fee based on selected delivery zone.
                </p>
              </div>
            </div>
            <Link
              href="/admin/settings/zones"
              className="text-xs font-semibold text-blue-400 hover:underline"
            >
              Configure Rates →
            </Link>
          </div>
        </div>
      )}

      {/* Tab: Admin Users */}
      {activeTab === "users" && (
        <div
          className="p-6 rounded-2xl border space-y-4"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <div className="border-b pb-3" style={{ borderColor: "var(--admin-border)" }}>
            <h2 className="text-base font-bold" style={{ color: "var(--admin-text)" }}>
              Admin Users & Roles
            </h2>
            <p className="text-xs" style={{ color: "var(--admin-text-secondary)" }}>
              Role-based access control for administrative staff.
            </p>
          </div>

          <div className="space-y-3">
            <div className="p-3.5 rounded-xl border flex items-center justify-between" style={{ borderColor: "var(--admin-border)", backgroundColor: "var(--admin-bg)" }}>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-amber-500 text-neutral-950 font-bold text-xs flex items-center justify-center">
                  A
                </div>
                <div>
                  <p className="text-xs font-bold" style={{ color: "var(--admin-text)" }}>Administrator</p>
                  <p className="text-[11px]" style={{ color: "var(--admin-text-secondary)" }}>admin@wearlo.com</p>
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                SUPER_ADMIN
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Tab: Security & Logs */}
      {activeTab === "security" && (
        <div
          className="p-6 rounded-2xl border space-y-4"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <div className="border-b pb-3" style={{ borderColor: "var(--admin-border)" }}>
            <h2 className="text-base font-bold" style={{ color: "var(--admin-text)" }}>
              Security, Sessions & Audit Controls
            </h2>
            <p className="text-xs" style={{ color: "var(--admin-text-secondary)" }}>
              Server-side role verification, password hashing, and audit trails.
            </p>
          </div>

          <div className="space-y-3 text-xs">
            <div className="p-3.5 rounded-xl border flex items-center justify-between" style={{ borderColor: "var(--admin-border)", backgroundColor: "var(--admin-bg)" }}>
              <div>
                <p className="font-bold" style={{ color: "var(--admin-text)" }}>Server Authorization</p>
                <p style={{ color: "var(--admin-text-secondary)" }}>requireAdmin() enforced on all Server Actions</p>
              </div>
              <span className="text-emerald-400 font-bold">ACTIVE</span>
            </div>

            <div className="p-3.5 rounded-xl border flex items-center justify-between" style={{ borderColor: "var(--admin-border)", backgroundColor: "var(--admin-bg)" }}>
              <div>
                <p className="font-bold" style={{ color: "var(--admin-text)" }}>Session Security</p>
                <p style={{ color: "var(--admin-text-secondary)" }}>HTTP-only encrypted JWT session cookies</p>
              </div>
              <span className="text-emerald-400 font-bold">SECURE</span>
            </div>

            <div className="p-3.5 rounded-xl border flex items-center justify-between" style={{ borderColor: "var(--admin-border)", backgroundColor: "var(--admin-bg)" }}>
              <div>
                <p className="font-bold" style={{ color: "var(--admin-text)" }}>Inventory Audit Trail</p>
                <p style={{ color: "var(--admin-text-secondary)" }}>Every stock change records previous and new balance</p>
              </div>
              <span className="text-emerald-400 font-bold">LOGGING</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
