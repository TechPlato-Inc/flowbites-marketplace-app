"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api/client";
import { Button, Input, Badge } from "@/design-system";
import { Upload, X, Image as ImageIcon, Plus, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { showToast } from "@/design-system/Toast";

export function UploadShotForm() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [templateSearch, setTemplateSearch] = useState("");
  const [templateId, setTemplateId] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const handleFile = (selected: File) => {
    if (!selected.type.startsWith("image/")) {
      showToast("Please select an image file.", "error");
      return;
    }
    if (selected.size > 10 * 1024 * 1024) {
      showToast("Image must be under 10MB.", "error");
      return;
    }
    setFile(selected);
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result as string);
    reader.readAsDataURL(selected);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) handleFile(dropped);
  };

  const addTag = () => {
    const t = tagInput.trim().toLowerCase().replace(/\s+/g, "-");
    if (t && !tags.includes(t) && tags.length < 10) {
      setTags((prev) => [...prev, t]);
    }
    setTagInput("");
  };

  const removeTag = (tag: string) => {
    setTags((prev) => prev.filter((t) => t !== tag));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) { showToast("Please select an image.", "error"); return; }
    if (!title.trim()) { showToast("Title is required.", "error"); return; }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("image", file);
      formData.append("title", title.trim());
      if (description.trim()) formData.append("description", description.trim());
      tags.forEach((t) => formData.append("tags[]", t));
      if (templateId) formData.append("templateId", templateId);

      await api.post("/ui-shorts", formData, {
        headers: { "Content-Type": undefined },
      });

      showToast("Shot uploaded successfully!", "success");
      router.push("/ui-shorts");
    } catch (err: any) {
      showToast(
        err?.response?.data?.error || "Upload failed. Please try again.",
        "error",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      {/* Back link */}
      <Link
        href="/ui-shorts"
        className="inline-flex items-center gap-1.5 text-sm text-neutral-500 hover:text-neutral-900 transition-colors mb-6"
      >
        <ArrowLeft size={16} />
        Back to UI Shots
      </Link>

      <div className="bg-white border border-neutral-200 rounded-2xl p-6 sm:p-8">
        <h1 className="text-2xl font-display font-bold text-neutral-900 mb-1">
          Upload a UI Shot
        </h1>
        <p className="text-sm text-neutral-500 mb-8">
          Share your design work with the Flowbites community.
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Image upload */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Image <span className="text-error">*</span>
            </label>
            {preview ? (
              <div className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={preview}
                  alt="Preview"
                  className="w-full max-h-72 object-cover rounded-xl border border-neutral-200"
                />
                <button
                  type="button"
                  onClick={() => { setPreview(null); setFile(null); }}
                  className="absolute top-2 right-2 p-1.5 bg-white/90 hover:bg-white rounded-full shadow text-neutral-700"
                >
                  <X size={16} />
                </button>
              </div>
            ) : (
              <div
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors ${
                  dragOver
                    ? "border-primary-400 bg-primary-50"
                    : "border-neutral-300 hover:border-primary-400 hover:bg-neutral-50"
                }`}
              >
                <ImageIcon size={36} className="text-neutral-300 mx-auto mb-3" />
                <p className="text-sm font-medium text-neutral-700">
                  Drag & drop or{" "}
                  <span className="text-primary-600">click to upload</span>
                </p>
                <p className="text-xs text-neutral-400 mt-1">
                  PNG, JPG, WebP — max 10MB
                </p>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) handleFile(f);
              }}
            />
          </div>

          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1.5">
              Title <span className="text-error">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="E.g. Minimal Dashboard UI"
              maxLength={120}
              className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-lg text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1.5">
              Description{" "}
              <span className="text-xs text-neutral-400">(optional)</span>
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Briefly describe your design..."
              rows={3}
              maxLength={500}
              className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-lg text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent resize-none"
            />
          </div>

          {/* Tags */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1.5">
              Tags{" "}
              <span className="text-xs text-neutral-400">
                (optional, up to 10)
              </span>
            </label>
            <div className="flex gap-2 mb-2 flex-wrap">
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-primary-50 text-primary-700 rounded-full text-xs font-medium"
                >
                  {tag}
                  <button
                    type="button"
                    onClick={() => removeTag(tag)}
                    className="hover:text-primary-900"
                  >
                    <X size={12} />
                  </button>
                </span>
              ))}
            </div>
            {tags.length < 10 && (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") { e.preventDefault(); addTag(); }
                    if (e.key === ",") { e.preventDefault(); addTag(); }
                  }}
                  placeholder="Add a tag and press Enter"
                  className="flex-1 px-3.5 py-2 border border-neutral-300 rounded-lg text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent"
                />
                <Button type="button" variant="outline" size="sm" onClick={addTag} leftIcon={<Plus size={14} />}>
                  Add
                </Button>
              </div>
            )}
          </div>

          {/* Template link (optional) */}
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1.5">
              Link to template{" "}
              <span className="text-xs text-neutral-400">(optional)</span>
            </label>
            <input
              type="text"
              value={templateId}
              onChange={(e) => setTemplateId(e.target.value)}
              placeholder="Paste template ID (from your dashboard)"
              className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-lg text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent"
            />
          </div>

          {/* Submit */}
          <div className="pt-2 flex gap-3">
            <Button
              type="submit"
              isLoading={submitting}
              leftIcon={<Upload size={16} />}
              className="flex-1"
            >
              Upload Shot
            </Button>
            <Link href="/ui-shorts">
              <Button type="button" variant="outline">
                Cancel
              </Button>
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
