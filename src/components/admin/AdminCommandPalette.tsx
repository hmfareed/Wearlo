"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  LayoutDashboard,
  Shirt,
  Tag,
  Boxes,
  ShoppingBag,
  Users,
  Ticket,
  Star,
  BarChart3,
  Bell,
  Settings,
  PlusCircle,
  MapPin,
  ExternalLink,
  X,
  Megaphone,
} from "lucide-react";

interface CommandItem {
  title: string;
  category: "Navigation" | "Actions" | "Store";
  href: string;
  icon: React.ElementType;
  shortcut?: string;
  external?: boolean;
}

const STATIC_COMMANDS: CommandItem[] = [
  { title: "Dashboard Overview", category: "Navigation", href: "/admin", icon: LayoutDashboard },
  { title: "Products & Variants", category: "Navigation", href: "/admin/products", icon: Shirt },
  { title: "New Apparel Design", category: "Actions", href: "/admin/products/new", icon: PlusCircle },
  { title: "Product Categories", category: "Navigation", href: "/admin/categories", icon: Tag },
  { title: "Inventory & Stock Levels", category: "Navigation", href: "/admin/inventory", icon: Boxes },
  { title: "Customer Orders & Fulfillment", category: "Navigation", href: "/admin/orders", icon: ShoppingBag },
  { title: "Customer Directory", category: "Navigation", href: "/admin/customers", icon: Users },
  { title: "Coupons & Discounts", category: "Navigation", href: "/admin/coupons", icon: Ticket },
  { title: "Marketing Promotions", category: "Navigation", href: "/admin/promotions", icon: Megaphone },
  { title: "Banners & Announcements", category: "Navigation", href: "/admin/banners", icon: Megaphone },
  { title: "Customer Reviews Moderation", category: "Navigation", href: "/admin/reviews", icon: Star },
  { title: "Analytics & Reports", category: "Navigation", href: "/admin/analytics", icon: BarChart3 },
  { title: "Admin Notifications", category: "Navigation", href: "/admin/notifications", icon: Bell },
  { title: "System & Store Settings", category: "Navigation", href: "/admin/settings", icon: Settings },
  { title: "Delivery Zones & Fees", category: "Navigation", href: "/admin/settings/zones", icon: MapPin },
  { title: "View Live Storefront", category: "Store", href: "/", icon: ExternalLink, external: true },
];

export function AdminCommandPalette({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setQuery("");
      setSelectedIndex(0);
    }
  }, [isOpen]);

  // Global keydown listener for Cmd+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (isOpen) onClose();
        else onClose(); // parent will toggle
      }
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  const filteredCommands = STATIC_COMMANDS.filter((cmd) =>
    cmd.title.toLowerCase().includes(query.toLowerCase().trim()) ||
    cmd.category.toLowerCase().includes(query.toLowerCase().trim())
  );

  const handleSelect = (cmd: CommandItem) => {
    onClose();
    if (cmd.external) {
      window.open(cmd.href, "_blank");
    } else {
      router.push(cmd.href);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % (filteredCommands.length || 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filteredCommands.length) % (filteredCommands.length || 1));
    } else if (e.key === "Enter" && filteredCommands[selectedIndex]) {
      e.preventDefault();
      handleSelect(filteredCommands[selectedIndex]);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div
        role="dialog"
        aria-modal="true"
        className="relative w-full max-w-xl rounded-2xl shadow-2xl border overflow-hidden z-10 transition-all"
        style={{
          backgroundColor: "var(--admin-card)",
          borderColor: "var(--admin-border)",
          color: "var(--admin-text)",
        }}
      >
        {/* Search Input Bar */}
        <div
          className="flex items-center px-4 py-3.5 border-b"
          style={{ borderColor: "var(--admin-border)" }}
        >
          <Search className="w-4 h-4 text-neutral-400 mr-3 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search anything... (products, orders, customers, etc.)"
            className="w-full bg-transparent text-sm focus:outline-none placeholder-neutral-500"
            style={{ color: "var(--admin-text)" }}
          />
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-neutral-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto p-2 divide-y divide-transparent">
          {filteredCommands.length === 0 ? (
            <div className="py-12 text-center text-xs text-neutral-500">
              No matching pages or actions found for &quot;{query}&quot;.
            </div>
          ) : (
            filteredCommands.map((cmd, idx) => {
              const Icon = cmd.icon;
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={cmd.href + cmd.title}
                  type="button"
                  onClick={() => handleSelect(cmd)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-amber-500/15 text-amber-400 font-semibold"
                      : "text-neutral-300 hover:bg-neutral-850/50"
                  }`}
                  style={{
                    backgroundColor: isSelected ? "var(--admin-card-hover)" : "transparent",
                    color: isSelected ? "var(--admin-text)" : "var(--admin-text-secondary)",
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                        isSelected ? "bg-amber-500/20 text-amber-400" : "bg-neutral-800/40 text-neutral-400"
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <span>{cmd.title}</span>
                  </div>
                  <span
                    className="text-[10px] uppercase font-mono px-2 py-0.5 rounded border"
                    style={{
                      borderColor: "var(--admin-border)",
                      color: "var(--admin-text-muted)",
                    }}
                  >
                    {cmd.category}
                  </span>
                </button>
              );
            })
          )}
        </div>

        {/* Keyboard Footer Helper */}
        <div
          className="px-4 py-2 text-[11px] border-t flex items-center justify-between text-neutral-500"
          style={{
            borderColor: "var(--admin-border)",
            backgroundColor: "var(--admin-bg)",
          }}
        >
          <div className="flex items-center gap-2">
            <span>↑↓ Navigate</span>
            <span>•</span>
            <span>↵ Select</span>
            <span>•</span>
            <span>ESC Close</span>
          </div>
          <span className="font-mono text-[10px]">Wearlo Operations</span>
        </div>
      </div>
    </div>
  );
}
