"use client";

import React, { useState, useEffect, useTransition } from "react";
import { getStoreSettingsAction, updateStoreSettingsAction } from "@/actions/admin";
import { Sparkles, Image as ImageIcon, Save, Loader2, CheckCircle2, Megaphone } from "lucide-react";

export default function AdminBannersPage() {
  const [loading, setLoading] = useState(true);
  const [announcementText, setAnnouncementText] = useState("");
  const [announcementActive, setAnnouncementActive] = useState(true);
  const [heroHeading, setHeroHeading] = useState("");
  const [heroSubheading, setHeroSubheading] = useState("");
  const [heroImage, setHeroImage] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const loadSettings = async () => {
    setLoading(true);
    const res = await getStoreSettingsAction();
    if (res.success && res.data) {
      setAnnouncementText(res.data.announcementBarText || "");
      setAnnouncementActive(res.data.announcementBarActive ?? true);
      setHeroHeading(res.data.heroHeading || "");
      setHeroSubheading(res.data.heroSubheading || "");
      setHeroImage(res.data.heroImage || "");
    }
    setLoading(false);
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);

    startTransition(async () => {
      const res = await updateStoreSettingsAction({
        announcementBarText: announcementText,
        announcementBarActive: announcementActive,
        heroHeading,
        heroSubheading,
        heroImage,
      });

      if (res.success) {
        setMsg("Store banners updated successfully!");
        await loadSettings();
      }
    });
  };

  if (loading) {
    return (
      <div className="py-24 flex items-center justify-center text-neutral-500 gap-2">
        <Loader2 className="w-6 h-6 animate-spin text-amber-500" />
        <span className="text-sm">Loading banner configurations...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight" style={{ color: "var(--admin-text)" }}>
          Storefront Banners & Announcements
        </h1>
        <p className="text-xs mt-1" style={{ color: "var(--admin-text-secondary)" }}>
          Configure top header ribbon notices and featured hero drops on the customer storefront.
        </p>
      </div>

      {msg && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{msg}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Announcement Bar Section */}
        <div
          className="p-6 rounded-2xl border space-y-4"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: "var(--admin-border)" }}>
            <div className="flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-amber-400" />
              <h2 className="text-sm font-bold" style={{ color: "var(--admin-text)" }}>
                Top Announcement Ribbon
              </h2>
            </div>

            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={announcementActive}
                onChange={(e) => setAnnouncementActive(e.target.checked)}
                className="w-4 h-4 rounded text-amber-500 focus:ring-amber-500"
              />
              <span className="text-xs font-semibold" style={{ color: "var(--admin-text)" }}>
                Active on Store
              </span>
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: "var(--admin-text-secondary)" }}>
              Announcement Message
            </label>
            <input
              type="text"
              value={announcementText}
              onChange={(e) => setAnnouncementText(e.target.value)}
              placeholder="e.g. 🔥 New Season Drop: Free Accra delivery on orders over GH₵ 500"
              className="w-full border rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-amber-500"
              style={{
                backgroundColor: "var(--admin-input)",
                borderColor: "var(--admin-border)",
                color: "var(--admin-text)",
              }}
            />
          </div>

          {/* Live Preview */}
          <div className="pt-2">
            <span className="text-[10px] uppercase font-bold text-neutral-500 block mb-1.5">Live Ribbon Preview</span>
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-center text-xs font-medium text-amber-300">
              {announcementActive ? announcementText || "Announcement text here..." : "Ribbon is currently disabled"}
            </div>
          </div>
        </div>

        {/* Hero Banner Section */}
        <div
          className="p-6 rounded-2xl border space-y-4"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <div className="flex items-center gap-2 border-b pb-3" style={{ borderColor: "var(--admin-border)" }}>
            <Sparkles className="w-4 h-4 text-amber-400" />
            <h2 className="text-sm font-bold" style={{ color: "var(--admin-text)" }}>
              Homepage Hero Showcase Banner
            </h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: "var(--admin-text-secondary)" }}>
                Main Heading
              </label>
              <input
                type="text"
                value={heroHeading}
                onChange={(e) => setHeroHeading(e.target.value)}
                placeholder="Wear Confidence. Define Your Style."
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
                Subheading / Tagline
              </label>
              <textarea
                rows={2}
                value={heroSubheading}
                onChange={(e) => setHeroSubheading(e.target.value)}
                placeholder="Discover premium T-shirts, hoodies, and sweatshirts..."
                className="w-full border rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-amber-500 resize-none"
                style={{
                  backgroundColor: "var(--admin-input)",
                  borderColor: "var(--admin-border)",
                  color: "var(--admin-text)",
                }}
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: "var(--admin-text-secondary)" }}>
                Background Image URL (Optional)
              </label>
              <input
                type="url"
                value={heroImage}
                onChange={(e) => setHeroImage(e.target.value)}
                placeholder="https://images.unsplash.com/photo-..."
                className="w-full border rounded-xl px-3.5 py-2.5 text-xs focus:outline-none focus:border-amber-500 font-mono"
                style={{
                  backgroundColor: "var(--admin-input)",
                  borderColor: "var(--admin-border)",
                  color: "var(--admin-text)",
                }}
              />
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isPending}
            className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-amber-500/10 cursor-pointer"
          >
            {isPending ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Saving Banners...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Banner Settings</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
