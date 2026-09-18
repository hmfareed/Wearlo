"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Megaphone, Plus, Calendar, Tag, ArrowLeft, CheckCircle2, Sparkles, X, Clock } from "lucide-react";

interface PromotionCampaign {
  id: string;
  title: string;
  badge: string;
  discountDescription: string;
  startDate: string;
  endDate: string;
  status: "ACTIVE" | "UPCOMING" | "ENDED";
}

const INITIAL_PROMOTIONS: PromotionCampaign[] = [
  {
    id: "1",
    title: "New Season Heavyweight Drop",
    badge: "Seasonal Launch",
    discountDescription: "15% off all heavyweight cotton apparel with coupon DROP15",
    startDate: "2026-09-15",
    endDate: "2026-09-30",
    status: "ACTIVE",
  },
  {
    id: "2",
    title: "Free Regional Delivery Week",
    badge: "Shipping Promo",
    discountDescription: "Complimentary delivery for Accra Metropolitan on orders above GH₵ 400",
    startDate: "2026-10-01",
    endDate: "2026-10-07",
    status: "UPCOMING",
  },
];

export default function AdminPromotionsPage() {
  const [promotions, setPromotions] = useState<PromotionCampaign[]>(INITIAL_PROMOTIONS);
  const [showModal, setShowModal] = useState(false);
  const [title, setTitle] = useState("");
  const [badge, setBadge] = useState("Flash Sale");
  const [discountDesc, setDiscountDesc] = useState("");
  const [startDate, setStartDate] = useState("2026-10-15");
  const [endDate, setEndDate] = useState("2026-10-25");

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !discountDesc) return;

    const newPromo: PromotionCampaign = {
      id: Date.now().toString(),
      title,
      badge,
      discountDescription: discountDesc,
      startDate,
      endDate,
      status: "UPCOMING",
    };

    setPromotions([newPromo, ...promotions]);
    setTitle("");
    setDiscountDesc("");
    setShowModal(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: "var(--admin-text)" }}>
            Promotional Campaigns
          </h1>
          <p className="text-xs mt-1" style={{ color: "var(--admin-text-secondary)" }}>
            Organize seasonal apparel drops, holiday sales events, and storefront discount highlights.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs shadow-lg shadow-amber-500/10 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Promotion</span>
        </button>
      </div>

      {/* Campaigns Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {promotions.map((p) => (
          <div
            key={p.id}
            className="p-6 rounded-2xl border flex flex-col justify-between space-y-4"
            style={{
              backgroundColor: "var(--admin-card)",
              borderColor: "var(--admin-border)",
            }}
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span
                  className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-blue-500/10 text-blue-400 border border-blue-500/20"
                >
                  {p.badge}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                    p.status === "ACTIVE"
                      ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                      : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                  }`}
                >
                  {p.status}
                </span>
              </div>

              <h3 className="text-base font-bold" style={{ color: "var(--admin-text)" }}>
                {p.title}
              </h3>
              <p className="text-xs mt-1.5" style={{ color: "var(--admin-text-secondary)" }}>
                {p.discountDescription}
              </p>
            </div>

            <div className="pt-4 border-t flex items-center justify-between text-xs" style={{ borderColor: "var(--admin-border)", color: "var(--admin-text-muted)" }}>
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                <span className="font-mono text-[11px]">{p.startDate} to {p.endDate}</span>
              </div>

              <span className="text-[11px] text-blue-400 font-semibold">Storefront Drop</span>
            </div>
          </div>
        ))}
      </div>

      {/* Create Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/75 backdrop-blur-sm" onClick={() => setShowModal(false)} />
          <div
            className="relative w-full max-w-md rounded-2xl border shadow-2xl p-6 z-10 space-y-4"
            style={{
              backgroundColor: "var(--admin-card)",
              borderColor: "var(--admin-border)",
              color: "var(--admin-text)",
            }}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: "var(--admin-border)" }}>
              <h2 className="text-base font-bold">Create Campaign Promotion</h2>
              <button onClick={() => setShowModal(false)} className="text-neutral-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: "var(--admin-text-secondary)" }}>
                  Campaign Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Black Friday Apparel Drop"
                  className="w-full border rounded-xl px-3.5 py-2 text-xs focus:outline-none"
                  style={{
                    backgroundColor: "var(--admin-input)",
                    borderColor: "var(--admin-border)",
                    color: "var(--admin-text)",
                  }}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: "var(--admin-text-secondary)" }}>
                  Badge Tag
                </label>
                <input
                  type="text"
                  required
                  value={badge}
                  onChange={(e) => setBadge(e.target.value)}
                  placeholder="e.g. Limited Edition / Flash Sale"
                  className="w-full border rounded-xl px-3.5 py-2 text-xs focus:outline-none"
                  style={{
                    backgroundColor: "var(--admin-input)",
                    borderColor: "var(--admin-border)",
                    color: "var(--admin-text)",
                  }}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: "var(--admin-text-secondary)" }}>
                  Offer Description
                </label>
                <textarea
                  rows={2}
                  required
                  value={discountDesc}
                  onChange={(e) => setDiscountDesc(e.target.value)}
                  placeholder="e.g. 20% off all hooded sweatshirts and track joggers..."
                  className="w-full border rounded-xl px-3.5 py-2 text-xs focus:outline-none resize-none"
                  style={{
                    backgroundColor: "var(--admin-input)",
                    borderColor: "var(--admin-border)",
                    color: "var(--admin-text)",
                  }}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: "var(--admin-text-secondary)" }}>
                    Start Date
                  </label>
                  <input
                    type="date"
                    required
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full border rounded-xl px-3 py-1.5 text-xs focus:outline-none font-mono"
                    style={{
                      backgroundColor: "var(--admin-input)",
                      borderColor: "var(--admin-border)",
                      color: "var(--admin-text)",
                    }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: "var(--admin-text-secondary)" }}>
                    End Date
                  </label>
                  <input
                    type="date"
                    required
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full border rounded-xl px-3 py-1.5 text-xs focus:outline-none font-mono"
                    style={{
                      backgroundColor: "var(--admin-input)",
                      borderColor: "var(--admin-border)",
                      color: "var(--admin-text)",
                    }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl text-xs hover:text-white"
                  style={{ color: "var(--admin-text-secondary)" }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs cursor-pointer"
                >
                  Create Promotion
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
