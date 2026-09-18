"use client";

import React, { useState, useEffect, useTransition } from "react";
import { getAllReviewsAction, moderateReviewAction } from "@/actions/review";
import { Star, Check, X, Loader2, MessageSquare } from "lucide-react";

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

  const loadReviews = async () => {
    setLoading(true);
    const res = await getAllReviewsAction();
    if (res.success && res.data) {
      setReviews(res.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const handleModerate = (reviewId: string, status: "APPROVED" | "REJECTED") => {
    startTransition(async () => {
      const res = await moderateReviewAction(reviewId, status);
      if (res.success) {
        await loadReviews();
      }
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Customer Reviews Moderation
        </h1>
        <p className="text-xs text-neutral-400 mt-1">
          Review buyer testimonials, ratings, and feedback before storefront publication.
        </p>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center items-center text-neutral-500 gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-xs">Loading reviews...</span>
        </div>
      ) : reviews.length === 0 ? (
        <div className="py-16 text-center rounded-2xl border border-neutral-800 bg-neutral-900/50 p-8">
          <MessageSquare className="w-10 h-10 mx-auto mb-3 text-neutral-600" />
          <h3 className="text-sm font-semibold text-white">No reviews submitted yet</h3>
          <p className="text-xs text-neutral-400 mt-1">
            Buyer feedback will appear here as customers complete orders and review products.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {reviews.map((r) => (
            <div
              key={r._id}
              className="p-5 rounded-2xl border border-neutral-800 bg-neutral-900/70 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <div className="flex items-center text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${
                          i < r.rating ? "fill-current" : "text-neutral-700"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-xs font-bold text-white">{r.title}</span>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      r.status === "APPROVED"
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        : r.status === "REJECTED"
                        ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                        : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                    }`}
                  >
                    {r.status}
                  </span>
                </div>

                <p className="text-xs text-neutral-300 max-w-2xl">{r.comment}</p>

                <div className="text-[11px] text-neutral-400 flex items-center gap-2 pt-1">
                  <span>
                    By <strong className="text-neutral-300">{r.customerName}</strong>
                  </span>
                  <span>•</span>
                  <span>
                    For{" "}
                    <strong className="text-amber-400">
                      {r.productId?.name || "Product"}
                    </strong>
                  </span>
                  <span>•</span>
                  <span>{new Date(r.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {r.status !== "APPROVED" && (
                  <button
                    onClick={() => handleModerate(r._id, "APPROVED")}
                    disabled={isPending}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-neutral-950 font-semibold text-xs transition-colors cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Approve</span>
                  </button>
                )}
                {r.status !== "REJECTED" && (
                  <button
                    onClick={() => handleModerate(r._id, "REJECTED")}
                    disabled={isPending}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-rose-500/20 hover:text-rose-400 text-neutral-300 font-semibold text-xs transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Reject</span>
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
