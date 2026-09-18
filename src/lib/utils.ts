import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatPrice(amount: number, currency: string = "GH₵"): string {
  return `${currency} ${amount.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function safeRevalidatePath(path: string, type?: "layout" | "page") {
  try {
    // Dynamically require next/cache to avoid eager execution errors
    const { revalidatePath } = require("next/cache");
    revalidatePath(path, type);
  } catch {
    // Graceful no-op when called outside Next.js request context
  }
}

