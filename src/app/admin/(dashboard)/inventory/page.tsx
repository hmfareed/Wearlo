"use client";

import React, { useState, useEffect, useTransition } from "react";
import {
  getInventoryOverviewAction,
  updateVariantStockAction,
} from "@/actions/admin";
import {
  Boxes,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  Edit2,
  Check,
  X,
  History,
} from "lucide-react";

export default function AdminInventoryPage() {
  const [variants, setVariants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Editing state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newStockVal, setNewStockVal] = useState<number>(0);
  const [notes, setNotes] = useState("");
  const [isPending, startTransition] = useTransition();

  const loadInventory = async () => {
    setLoading(true);
    const res = await getInventoryOverviewAction();
    if (res.success && res.data) {
      setVariants(res.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadInventory();
  }, []);

  const handleStartEdit = (v: any) => {
    setEditingId(v._id);
    setNewStockVal(v.stock);
    setNotes("Manual stock adjustment");
  };

  const handleCancelEdit = () => {
    setEditingId(null);
  };

  const handleSaveStock = (variantId: string) => {
    startTransition(async () => {
      const res = await updateVariantStockAction(variantId, newStockVal, notes);
      if (res.success) {
        setEditingId(null);
        await loadInventory();
      } else {
        alert(res.error || "Failed to update stock");
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Inventory & Stock Levels
          </h1>
          <p className="text-xs text-neutral-400 mt-1">
            Real-time variant quantity tracking with automatic audit trail logging.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-400 text-xs font-medium">
            Low Stock Threshold: <strong className="text-amber-400">≤ 5 units</strong>
          </span>
        </div>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center items-center text-neutral-500 gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-xs">Loading inventory items...</span>
        </div>
      ) : variants.length === 0 ? (
        <div className="py-16 text-center rounded-2xl border border-neutral-800 bg-neutral-900/50 p-8">
          <Boxes className="w-10 h-10 mx-auto mb-3 text-neutral-600" />
          <h3 className="text-sm font-semibold text-white">No inventory items</h3>
          <p className="text-xs text-neutral-400 mt-1">
            Create products with variants or run the database seeder.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-neutral-800 bg-neutral-900/70 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-800 text-neutral-400 uppercase tracking-wider bg-neutral-950/40">
                  <th className="p-4 font-semibold">SKU</th>
                  <th className="p-4 font-semibold">Product</th>
                  <th className="p-4 font-semibold">Colorway</th>
                  <th className="p-4 font-semibold">Size</th>
                  <th className="p-4 font-semibold">Available Units</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold text-right">Stock Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800/60">
                {variants.map((v) => {
                  const isEditing = editingId === v._id;

                  return (
                    <tr key={v._id} className="hover:bg-neutral-850/40">
                      <td className="p-4 font-mono font-bold text-neutral-300">
                        {v.sku}
                      </td>
                      <td className="p-4 font-semibold text-white">
                        {v.productId?.name || "Product"}
                      </td>
                      <td className="p-4 text-neutral-300">{v.color}</td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 rounded bg-neutral-800 font-bold text-white">
                          {v.size}
                        </span>
                      </td>
                      <td className="p-4">
                        {isEditing ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              min={0}
                              value={newStockVal}
                              onChange={(e) => setNewStockVal(Number(e.target.value))}
                              className="w-20 bg-neutral-950 border border-amber-500 rounded-lg px-2.5 py-1 text-xs text-white font-mono font-bold focus:outline-none"
                            />
                            <input
                              type="text"
                              value={notes}
                              onChange={(e) => setNotes(e.target.value)}
                              placeholder="Reason..."
                              className="w-32 bg-neutral-950 border border-neutral-800 rounded-lg px-2 py-1 text-[11px] text-neutral-300 focus:outline-none"
                            />
                          </div>
                        ) : (
                          <span className="font-mono text-sm font-bold text-white">
                            {v.stock}
                          </span>
                        )}
                      </td>
                      <td className="p-4">
                        {v.stock === 0 ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-rose-500/10 text-rose-400 border border-rose-500/20">
                            <AlertTriangle className="w-3 h-3" />
                            Out of Stock
                          </span>
                        ) : v.stock <= 5 ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/20">
                            <AlertTriangle className="w-3 h-3" />
                            Low Stock
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            <CheckCircle2 className="w-3 h-3" />
                            In Stock
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        {isEditing ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => handleSaveStock(v._id)}
                              disabled={isPending}
                              className="p-1.5 rounded-lg bg-emerald-500 text-neutral-950 hover:bg-emerald-400 cursor-pointer"
                              title="Save Stock"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={handleCancelEdit}
                              className="p-1.5 rounded-lg bg-neutral-800 text-neutral-400 hover:text-white cursor-pointer"
                              title="Cancel"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleStartEdit(v)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white font-medium text-[11px] transition-colors cursor-pointer"
                          >
                            <Edit2 className="w-3 h-3" />
                            <span>Adjust</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
