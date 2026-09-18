"use client";

import React, { useState, useEffect, useTransition } from "react";
import {
  getDeliveryZonesAction,
  createDeliveryZoneAction,
  updateDeliveryZoneFeeAction,
} from "@/actions/delivery";
import { formatPrice } from "@/lib/utils";
import { MapPin, Plus, Loader2, Edit2, Check, X } from "lucide-react";

export default function AdminDeliveryZonesPage() {
  const [zones, setZones] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  // Edit inline
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newFee, setNewFee] = useState(0);

  // Form
  const [name, setName] = useState("");
  const [fee, setFee] = useState(25);
  const [estimatedDays, setEstimatedDays] = useState("1-2 business days");
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const loadZones = async () => {
    setLoading(true);
    const res = await getDeliveryZonesAction();
    if (res.success && res.data) {
      setZones(res.data);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadZones();
  }, []);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    startTransition(async () => {
      const res = await createDeliveryZoneAction({ name, fee, estimatedDays });
      if (!res.success) {
        setError(res.error || "Failed to create delivery zone.");
        return;
      }

      setName("");
      setFee(25);
      setShowModal(false);
      await loadZones();
    });
  };

  const handleSaveFee = (zoneId: string) => {
    startTransition(async () => {
      const res = await updateDeliveryZoneFeeAction(zoneId, newFee);
      if (res.success) {
        setEditingId(null);
        await loadZones();
      } else {
        alert(res.error || "Failed to update fee.");
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Delivery Zones & Rates
          </h1>
          <p className="text-xs text-neutral-400 mt-1">
            Configure regional delivery hubs, turnaround times, and shipping fee schedules.
          </p>
        </div>

        <button
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-semibold text-xs transition-all shadow-lg shadow-amber-500/10 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>New Delivery Zone</span>
        </button>
      </div>

      {loading ? (
        <div className="py-20 flex justify-center items-center text-neutral-500 gap-2">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-xs">Loading delivery zones...</span>
        </div>
      ) : zones.length === 0 ? (
        <div className="py-16 text-center rounded-2xl border border-neutral-800 bg-neutral-900/50 p-8">
          <MapPin className="w-10 h-10 mx-auto mb-3 text-neutral-600" />
          <h3 className="text-sm font-semibold text-white">No delivery zones configured</h3>
          <p className="text-xs text-neutral-400 mt-1">
            Run the database seeder or add a delivery zone (e.g. Accra Metropolitan).
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-neutral-800 bg-neutral-900/70 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-neutral-800 text-neutral-400 uppercase tracking-wider bg-neutral-950/40">
                  <th className="p-4 font-semibold">Zone / Region</th>
                  <th className="p-4 font-semibold">Estimated Turnaround</th>
                  <th className="p-4 font-semibold">Delivery Fee</th>
                  <th className="p-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-800/60">
                {zones.map((z) => {
                  const isEditing = editingId === z._id;

                  return (
                    <tr key={z._id} className="hover:bg-neutral-850/40">
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <MapPin className="w-3.5 h-3.5 text-amber-500" />
                          <span className="font-bold text-white text-sm">{z.name}</span>
                        </div>
                      </td>
                      <td className="p-4 text-neutral-300">{z.estimatedDays}</td>
                      <td className="p-4">
                        {isEditing ? (
                          <input
                            type="number"
                            min={0}
                            value={newFee}
                            onChange={(e) => setNewFee(Number(e.target.value))}
                            className="w-24 bg-neutral-950 border border-amber-500 rounded-lg px-2 py-1 text-xs text-white font-mono"
                          />
                        ) : (
                          <span className="font-mono font-bold text-white text-sm">
                            {formatPrice(z.fee)}
                          </span>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        {isEditing ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => handleSaveFee(z._id)}
                              disabled={isPending}
                              className="p-1.5 rounded-lg bg-emerald-500 text-neutral-950 hover:bg-emerald-400 cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => setEditingId(null)}
                              className="p-1.5 rounded-lg bg-neutral-800 text-neutral-400 hover:text-white cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setEditingId(z._id);
                              setNewFee(z.fee);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white text-[11px] font-medium"
                          >
                            <Edit2 className="w-3 h-3" />
                            <span>Edit Fee</span>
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

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <h2 className="text-lg font-bold text-white mb-1">Add Delivery Zone</h2>
            <p className="text-xs text-neutral-400 mb-5">
              Specify city, region, and fixed delivery charge in GH₵.
            </p>

            {error && (
              <div className="mb-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
                  Zone Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Accra Metropolitan"
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
                    Delivery Fee (GH₵)
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={fee}
                    onChange={(e) => setFee(Number(e.target.value))}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-1.5">
                    Estimated Time
                  </label>
                  <input
                    type="text"
                    required
                    value={estimatedDays}
                    onChange={(e) => setEstimatedDays(e.target.value)}
                    placeholder="1-2 business days"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl text-xs text-neutral-400 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 font-bold text-xs flex items-center gap-2 cursor-pointer"
                >
                  {isPending ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>Create Zone</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
