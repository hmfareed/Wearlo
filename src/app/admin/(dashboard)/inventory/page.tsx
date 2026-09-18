"use client";

import React, { useState, useEffect, useTransition } from "react";
import {
  getInventoryOverviewAction,
  updateVariantStockAction,
  getInventoryHistoryAction,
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
  Search,
  ArrowUpRight,
  Clock,
  Shirt,
} from "lucide-react";

export default function AdminInventoryPage() {
  const [variants, setVariants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  // Editing state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newStockVal, setNewStockVal] = useState<number>(0);
  const [notes, setNotes] = useState("");
  const [isPending, startTransition] = useTransition();

  // History Drawer state
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyData, setHistoryData] = useState<any[]>([]);
  const [historyVariantName, setHistoryVariantName] = useState<string>("");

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

  const handleOpenHistory = async (variantId?: string, variantName?: string) => {
    setHistoryVariantName(variantName || "All Stock Transactions");
    setHistoryOpen(true);
    setHistoryLoading(true);
    const res = await getInventoryHistoryAction(variantId);
    if (res.success && res.data) {
      setHistoryData(res.data);
    }
    setHistoryLoading(false);
  };

  const filteredVariants = variants.filter((v) => {
    const q = searchTerm.toLowerCase().trim();
    if (!q) return true;
    return (
      v.sku?.toLowerCase().includes(q) ||
      v.productId?.name?.toLowerCase().includes(q) ||
      v.color?.toLowerCase().includes(q) ||
      v.size?.toLowerCase().includes(q)
    );
  });

  const lowStockCount = variants.filter((v) => v.stock <= 5 && v.stock > 0).length;
  const outOfStockCount = variants.filter((v) => v.stock === 0).length;
  const totalUnits = variants.reduce((sum, v) => sum + (v.stock || 0), 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: "var(--admin-text)" }}>
            Inventory & Stock
          </h1>
          <p className="text-xs mt-1" style={{ color: "var(--admin-text-secondary)" }}>
            Real-time variant quantity tracking with automatic audit trail logging.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => handleOpenHistory()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-semibold hover:border-neutral-700 transition-colors cursor-pointer"
            style={{
              backgroundColor: "var(--admin-card)",
              borderColor: "var(--admin-border)",
              color: "var(--admin-text)",
            }}
          >
            <History className="w-3.5 h-3.5 text-amber-400" />
            <span>Movement History</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div
          className="p-4 rounded-2xl border"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <span className="text-xs font-semibold" style={{ color: "var(--admin-text-secondary)" }}>
            Total Inventory Units
          </span>
          <div className="text-2xl font-extrabold font-mono mt-1" style={{ color: "var(--admin-text)" }}>
            {totalUnits}
          </div>
          <p className="text-[11px] text-neutral-500 mt-1">Across all product variants</p>
        </div>

        <div
          className="p-4 rounded-2xl border"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <span className="text-xs font-semibold" style={{ color: "var(--admin-text-secondary)" }}>
            Low Stock Alerts (≤ 5 units)
          </span>
          <div className="text-2xl font-extrabold font-mono text-amber-400 mt-1">
            {lowStockCount}
          </div>
          <p className="text-[11px] text-neutral-500 mt-1">Variants requiring replenishment</p>
        </div>

        <div
          className="p-4 rounded-2xl border"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <span className="text-xs font-semibold" style={{ color: "var(--admin-text-secondary)" }}>
            Out of Stock Items
          </span>
          <div className="text-2xl font-extrabold font-mono text-rose-400 mt-1">
            {outOfStockCount}
          </div>
          <p className="text-[11px] text-neutral-500 mt-1">Currently unavailable for purchase</p>
        </div>
      </div>

      {/* Search Input */}
      <div
        className="p-3.5 rounded-2xl border flex items-center gap-3"
        style={{
          backgroundColor: "var(--admin-card)",
          borderColor: "var(--admin-border)",
        }}
      >
        <Search className="w-4 h-4 text-neutral-400" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Filter inventory by SKU, product name, color, or size..."
          className="w-full bg-transparent text-xs focus:outline-none placeholder-neutral-500"
          style={{ color: "var(--admin-text)" }}
        />
        {searchTerm && (
          <button
            onClick={() => setSearchTerm("")}
            className="text-xs text-neutral-400 hover:text-white"
          >
            Clear
          </button>
        )}
      </div>

      {/* Inventory Table */}
      {loading ? (
        <div className="py-20 flex justify-center items-center text-neutral-500 gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-amber-500" />
          <span className="text-xs">Loading inventory items...</span>
        </div>
      ) : filteredVariants.length === 0 ? (
        <div
          className="py-16 text-center rounded-2xl border p-8"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <Boxes className="w-10 h-10 mx-auto mb-3 text-neutral-600" />
          <h3 className="text-sm font-semibold" style={{ color: "var(--admin-text)" }}>
            No inventory items match &quot;{searchTerm}&quot;
          </h3>
          <p className="text-xs mt-1" style={{ color: "var(--admin-text-secondary)" }}>
            Adjust your search terms or create new variants in the product catalog.
          </p>
        </div>
      ) : (
        <div
          className="rounded-2xl border overflow-hidden"
          style={{
            backgroundColor: "var(--admin-card)",
            borderColor: "var(--admin-border)",
          }}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr
                  className="border-b text-[11px] uppercase tracking-wider"
                  style={{
                    borderColor: "var(--admin-border)",
                    backgroundColor: "var(--admin-bg)",
                    color: "var(--admin-text-muted)",
                  }}
                >
                  <th className="p-4 font-semibold">SKU</th>
                  <th className="p-4 font-semibold">Product</th>
                  <th className="p-4 font-semibold">Colorway</th>
                  <th className="p-4 font-semibold">Size</th>
                  <th className="p-4 font-semibold">Available Units</th>
                  <th className="p-4 font-semibold">Status</th>
                  <th className="p-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-850/40">
                {filteredVariants.map((v) => {
                  const isEditing = editingId === v._id;

                  return (
                    <tr key={v._id} className="hover:bg-neutral-850/30 transition-colors">
                      <td className="p-4 font-mono font-bold" style={{ color: "var(--admin-text)" }}>
                        {v.sku}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-10 rounded-lg bg-neutral-900 border border-neutral-800 overflow-hidden shrink-0 flex items-center justify-center">
                            {v.productId?.images?.[0] ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={v.productId.images[0]} alt={v.productId.name} className="w-full h-full object-cover" />
                            ) : (
                              <Shirt className="w-3.5 h-3.5 text-neutral-600" />
                            )}
                          </div>
                          <span className="font-semibold" style={{ color: "var(--admin-text)" }}>
                            {v.productId?.name || "Apparel Product"}
                          </span>
                        </div>
                      </td>
                      <td className="p-4" style={{ color: "var(--admin-text-secondary)" }}>
                        {v.color}
                      </td>
                      <td className="p-4">
                        <span
                          className="px-2 py-0.5 rounded font-bold border"
                          style={{
                            backgroundColor: "var(--admin-bg)",
                            borderColor: "var(--admin-border)",
                            color: "var(--admin-text)",
                          }}
                        >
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
                              className="w-20 border rounded-lg px-2.5 py-1 text-xs font-mono font-bold focus:outline-none"
                              style={{
                                backgroundColor: "var(--admin-input)",
                                borderColor: "#f59e0b",
                                color: "var(--admin-text)",
                              }}
                            />
                            <input
                              type="text"
                              value={notes}
                              onChange={(e) => setNotes(e.target.value)}
                              placeholder="Reason..."
                              className="w-32 border rounded-lg px-2 py-1 text-[11px] focus:outline-none"
                              style={{
                                backgroundColor: "var(--admin-input)",
                                borderColor: "var(--admin-border)",
                                color: "var(--admin-text)",
                              }}
                            />
                          </div>
                        ) : (
                          <span className="font-mono text-sm font-bold" style={{ color: "var(--admin-text)" }}>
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
                              className="p-1.5 rounded-lg text-neutral-400 hover:text-white cursor-pointer"
                              title="Cancel"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-2">
                            <button
                              onClick={() => handleStartEdit(v)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-medium transition-colors cursor-pointer"
                              style={{
                                backgroundColor: "var(--admin-bg)",
                                borderColor: "var(--admin-border)",
                                color: "var(--admin-text-secondary)",
                              }}
                            >
                              <Edit2 className="w-3 h-3" />
                              <span>Adjust</span>
                            </button>
                            <button
                              onClick={() => handleOpenHistory(v._id, `${v.productId?.name || "Product"} (${v.sku})`)}
                              className="p-1 rounded-lg text-neutral-400 hover:text-amber-400"
                              title="View Stock History"
                            >
                              <History className="w-3.5 h-3.5" />
                            </button>
                          </div>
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

      {/* Stock Movement Audit Trail Drawer / Modal */}
      {historyOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/75 backdrop-blur-sm" onClick={() => setHistoryOpen(false)} />
          <div
            className="relative w-full max-w-2xl rounded-2xl border shadow-2xl p-6 z-10 max-h-[85vh] flex flex-col"
            style={{
              backgroundColor: "var(--admin-card)",
              borderColor: "var(--admin-border)",
              color: "var(--admin-text)",
            }}
          >
            <div className="flex items-center justify-between border-b pb-4 mb-4" style={{ borderColor: "var(--admin-border)" }}>
              <div>
                <h2 className="text-base font-bold flex items-center gap-2">
                  <History className="w-4 h-4 text-amber-400" />
                  <span>Stock Movement Audit Trail</span>
                </h2>
                <p className="text-xs text-neutral-400 mt-0.5">{historyVariantName}</p>
              </div>
              <button
                onClick={() => setHistoryOpen(false)}
                className="p-1 rounded-lg text-neutral-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {historyLoading ? (
                <div className="py-16 flex justify-center items-center text-neutral-500 gap-2">
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span className="text-xs">Loading movement history...</span>
                </div>
              ) : historyData.length === 0 ? (
                <div className="py-12 text-center text-xs text-neutral-500">
                  No stock movements recorded yet. All adjustments and orders are automatically logged here.
                </div>
              ) : (
                <div className="divide-y divide-neutral-800">
                  {historyData.map((tx) => (
                    <div key={tx._id} className="py-3 flex items-center justify-between gap-4 text-xs">
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase font-mono ${
                              tx.type === "STOCK_ADDED"
                                ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/20"
                                : tx.type === "ORDER_PLACED"
                                ? "bg-blue-500/15 text-blue-400 border border-blue-500/20"
                                : tx.type === "ORDER_CANCELLED"
                                ? "bg-purple-500/15 text-purple-400 border border-purple-500/20"
                                : "bg-neutral-800 text-neutral-300"
                            }`}
                          >
                            {tx.type.replace(/_/g, " ")}
                          </span>
                          <span className="font-semibold" style={{ color: "var(--admin-text)" }}>
                            {tx.productId?.name || "Product"}
                          </span>
                          {tx.variantId && (
                            <span className="text-[11px] text-neutral-400 font-mono">
                              ({tx.variantId.size} • {tx.variantId.color})
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-neutral-400 mt-1">
                          {tx.reference || tx.notes || "No notes"}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <p
                          className={`font-mono font-bold text-sm ${
                            tx.quantityChange >= 0 ? "text-emerald-400" : "text-rose-400"
                          }`}
                        >
                          {tx.quantityChange >= 0 ? `+${tx.quantityChange}` : tx.quantityChange} units
                        </p>
                        <p className="text-[10px] font-mono text-neutral-500 mt-0.5">
                          {tx.previousStock} → {tx.newStock}
                        </p>
                        <p className="text-[10px] text-neutral-500 mt-0.5">
                          {new Date(tx.createdAt).toLocaleDateString()} {new Date(tx.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
