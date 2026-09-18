"use client";

import React, { useState, useRef } from "react";
import {
  UploadCloud,
  X,
  Loader2,
  Image as ImageIcon,
  Star,
  Plus,
} from "lucide-react";

interface ProductImageUploadProps {
  images: string[];
  onChange: (images: string[]) => void;
  folder?: string;
  label?: string;
  helperText?: string;
}

export function ProductImageUpload({
  images,
  onChange,
  folder = "products",
  label = "Product Images",
  helperText = "Upload high-res product photos. The first image will be used as the primary cover.",
}: ProductImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    setError(null);
    setIsUploading(true);

    try {
      const formData = new FormData();
      Array.from(files).forEach((file) => {
        formData.append("files", file);
      });
      formData.append("folder", folder);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to upload images.");
      }

      // Append newly uploaded image URLs
      const newUrls = data.urls || (data.url ? [data.url] : []);
      onChange([...images, ...newUrls]);
    } catch (err: any) {
      setError(err.message || "An error occurred during upload.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const removeImage = (index: number) => {
    const updated = images.filter((_, i) => i !== index);
    onChange(updated);
  };

  const setAsCover = (index: number) => {
    if (index === 0) return;
    const target = images[index];
    const remaining = images.filter((_, i) => i !== index);
    onChange([target, ...remaining]);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div>
          <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider">
            {label}
          </label>
          <p className="text-[11px] text-neutral-400 mt-0.5">{helperText}</p>
        </div>

        {images.length > 0 && (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-850 hover:bg-neutral-800 text-xs font-semibold text-white transition-colors cursor-pointer border border-neutral-750"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add More</span>
          </button>
        )}
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center justify-between">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="text-neutral-400 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Grid of uploaded images */}
      {images.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {images.map((url, idx) => {
            const isCover = idx === 0;
            return (
              <div
                key={`${url}-${idx}`}
                className={`group relative rounded-xl overflow-hidden border bg-neutral-950 transition-all ${
                  isCover
                    ? "border-amber-500 ring-2 ring-amber-500/20"
                    : "border-neutral-800 hover:border-neutral-700"
                }`}
              >
                <div className="aspect-[3/4] relative w-full overflow-hidden bg-neutral-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={url}
                    alt={`Product image ${idx + 1}`}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    onError={(e) => {
                      (e.target as HTMLElement).style.display = "none";
                    }}
                  />

                  {/* Badge */}
                  {isCover ? (
                    <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-amber-500 text-neutral-950 font-bold text-[10px] flex items-center gap-1 shadow-sm">
                      <Star className="w-3 h-3 fill-neutral-950" />
                      <span>Cover Image</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setAsCover(idx)}
                      className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/70 hover:bg-amber-500 hover:text-neutral-950 text-neutral-300 font-semibold text-[10px] opacity-0 group-hover:opacity-100 transition-all cursor-pointer backdrop-blur-xs flex items-center gap-1"
                      title="Set as primary cover"
                    >
                      <Star className="w-3 h-3" />
                      <span>Set as Cover</span>
                    </button>
                  )}

                  {/* Delete Button */}
                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 hover:bg-rose-600 text-neutral-300 hover:text-white opacity-0 group-hover:opacity-100 transition-all cursor-pointer backdrop-blur-xs"
                    title="Remove image"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="p-2 bg-neutral-900/90 border-t border-neutral-800/80 text-[10px] font-mono text-neutral-400 truncate">
                  {url.split("/").pop()}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Dropzone */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => fileInputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2.5 ${
          isDragging
            ? "border-amber-500 bg-amber-500/10"
            : "border-neutral-800 bg-neutral-950/60 hover:border-neutral-700 hover:bg-neutral-900/50"
        } ${images.length > 0 ? "py-4" : "py-8"}`}
      >
        {isUploading ? (
          <div className="py-2 flex flex-col items-center gap-2 text-neutral-300">
            <Loader2 className="w-7 h-7 animate-spin text-amber-500" />
            <span className="text-xs font-medium">Uploading images...</span>
          </div>
        ) : (
          <>
            <div className="w-11 h-11 rounded-2xl bg-neutral-900 border border-neutral-800 text-amber-400 flex items-center justify-center group-hover:scale-105 transition-transform">
              <UploadCloud className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold text-white">
                {images.length > 0
                  ? "Drop more photos here or click to browse"
                  : "Click to upload or drag & drop product photos"}
              </p>
              <p className="text-[11px] text-neutral-500">
                Supports JPG, PNG, WEBP up to 10MB each. Multiple files supported.
              </p>
            </div>
          </>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
    </div>
  );
}
