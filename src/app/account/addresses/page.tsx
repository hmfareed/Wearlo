"use client";

import React, { useState, useEffect } from "react";
import { getCurrentUserAction, addAddressAction, deleteAddressAction } from "@/actions/auth";
import {
  MapPin,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Home,
} from "lucide-react";

const GHANA_REGIONS = [
  "Greater Accra",
  "Ashanti",
  "Western",
  "Central",
  "Eastern",
  "Northern",
  "Volta",
  "Upper East",
  "Upper West",
  "Bono",
  "Bono East",
  "Ahafo",
  "Oti",
  "Savannah",
  "North East",
  "Western North",
];

export default function CustomerAddressesPage() {
  const [addresses, setAddresses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [region, setRegion] = useState("Greater Accra");
  const [city, setCity] = useState("");
  const [area, setArea] = useState("");
  const [street, setStreet] = useState("");
  const [landmark, setLandmark] = useState("");
  const [isDefault, setIsDefault] = useState(false);

  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const fetchAddresses = async () => {
    try {
      const res = await getCurrentUserAction();
      if (res.success && res.data) {
        setAddresses(res.data.addresses || []);
        if (!fullName) setFullName(res.data.name || "");
        if (!phone) setPhone(res.data.phone || "");
      }
    } catch (err) {
      console.error("Failed to load addresses:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAddresses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);

    const res = await addAddressAction({
      fullName,
      phone,
      region,
      city,
      area,
      street: street.trim() || undefined,
      landmark: landmark.trim() || undefined,
      isDefault,
    });

    if (res.success && res.data) {
      setAddresses(res.data);
      setModalOpen(false);
      // Reset form
      setCity("");
      setArea("");
      setStreet("");
      setLandmark("");
      setIsDefault(false);
    } else {
      setFormError(res.error || "Failed to save address.");
    }
    setSaving(false);
  };

  const handleDelete = async (addressId: string) => {
    if (!confirm("Are you sure you want to delete this shipping address?")) return;
    const res = await deleteAddressAction(addressId);
    if (res.success && res.data) {
      setAddresses(res.data);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-neutral-850 pb-6">
        <div>
          <span className="text-[10px] font-mono uppercase tracking-widest text-amber-500 font-bold">
            Delivery Locations
          </span>
          <h1 className="text-xl md:text-2xl font-extrabold text-white mt-1">
            Saved Addresses ({addresses.length})
          </h1>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-bold transition-all shadow-lg shadow-amber-500/10 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Address</span>
        </button>
      </div>

      {loading ? (
        <div className="p-16 rounded-3xl bg-neutral-900/40 border border-neutral-850 flex items-center justify-center text-xs text-neutral-400 gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-amber-500" />
          <span>Loading your saved locations...</span>
        </div>
      ) : addresses.length === 0 ? (
        <div className="p-16 text-center rounded-3xl bg-neutral-900/40 border border-neutral-850 space-y-4">
          <MapPin className="w-10 h-10 text-neutral-700 mx-auto" />
          <h2 className="text-base font-bold text-white">No saved addresses</h2>
          <p className="text-xs text-neutral-400 max-w-sm mx-auto">
            Add your primary residence or work address to enjoy fast, 1-click checkout on your next order.
          </p>
          <button
            onClick={() => setModalOpen(true)}
            className="inline-block px-5 py-2.5 rounded-full bg-neutral-800 hover:bg-neutral-700 text-white text-xs font-bold transition-all cursor-pointer"
          >
            Add First Address
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {addresses.map((addr) => (
            <div
              key={addr._id}
              className={`p-6 rounded-3xl border transition-all space-y-3 ${
                addr.isDefault
                  ? "bg-amber-500/5 border-amber-500/30"
                  : "bg-neutral-900/60 border-neutral-850"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Home className="w-4 h-4 text-amber-500" />
                  <span className="font-bold text-xs text-white">{addr.fullName}</span>
                </div>
                {addr.isDefault ? (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
                    Default Address
                  </span>
                ) : (
                  <button
                    onClick={() => handleDelete(addr._id)}
                    className="p-1.5 text-neutral-500 hover:text-rose-400 transition-colors cursor-pointer"
                    title="Delete address"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="text-xs space-y-1 text-neutral-300">
                <p className="font-mono text-neutral-400">{addr.phone}</p>
                <p>
                  {addr.area}, {addr.city}
                </p>
                <p className="text-neutral-400">{addr.region} Region, Ghana</p>
                {addr.street && <p className="text-neutral-400">Street: {addr.street}</p>}
                {addr.landmark && (
                  <p className="text-neutral-400 italic">Landmark: {addr.landmark}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Address Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg p-6 rounded-3xl bg-neutral-900 border border-neutral-800 space-y-4">
            <h3 className="text-base font-bold text-white">Add Shipping Address</h3>

            <form onSubmit={handleAddAddress} className="space-y-3 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-neutral-400 font-semibold">Contact Name *</label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Recipient's Name"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-neutral-400 font-semibold">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="024 123 4567"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-neutral-400 font-semibold">Region *</label>
                  <select
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  >
                    {GHANA_REGIONS.map((reg) => (
                      <option key={reg} value={reg}>
                        {reg}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-neutral-400 font-semibold">City / Town *</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Accra, Tema"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="sm:col-span-2 space-y-1">
                  <label className="text-neutral-400 font-semibold">Area / Neighborhood *</label>
                  <input
                    type="text"
                    required
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    placeholder="e.g. East Legon, Spintex Road"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-neutral-400 font-semibold">Street / House No.</label>
                  <input
                    type="text"
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    placeholder="e.g. 12 Boundary Rd"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-neutral-400 font-semibold">Prominent Landmark</label>
                  <input
                    type="text"
                    value={landmark}
                    onChange={(e) => setLandmark(e.target.value)}
                    placeholder="e.g. Near Shell Filling Station"
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              <div className="pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-neutral-300">
                  <input
                    type="checkbox"
                    checked={isDefault}
                    onChange={(e) => setIsDefault(e.target.checked)}
                    className="accent-amber-500 w-4 h-4 rounded cursor-pointer"
                  />
                  <span>Set as default shipping address</span>
                </label>
              </div>

              {formError && (
                <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">
                  {formError}
                </div>
              )}

              <div className="flex justify-end gap-3 pt-3 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-xs font-bold text-white transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Address"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
