"use client";

import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api/client";
import { Button } from "@/design-system";
import { showToast } from "@/design-system/Toast";
import {
  CreditCard,
  Cloud,
  Mail,
  Shield,
  Globe,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Save,
  Share2,
} from "lucide-react";

type ConfigEntry = {
  key: string;
  label: string;
  category: string;
  isSecret: boolean;
  description: string;
  value: string;
  isSet: boolean;
  requiresRestart: boolean;
  updatedAt: string | null;
};

type Category = {
  id: string;
  label: string;
  icon: React.ElementType;
  description: string;
  color: string;
};

const CATEGORIES: Category[] = [
  { id: "stripe",    label: "Stripe Payments",    icon: CreditCard, description: "Payment processing & payouts",      color: "text-indigo-600 bg-indigo-50" },
  { id: "cloudinary",label: "Cloudinary (Images)",icon: Cloud,      description: "Image upload & optimization",       color: "text-sky-600 bg-sky-50" },
  { id: "resend",    label: "Email (Resend)",      icon: Mail,       description: "Transactional email delivery",     color: "text-orange-600 bg-orange-50" },
  { id: "security",  label: "Security Keys",       icon: Shield,     description: "JWT access & refresh secrets",     color: "text-red-600 bg-red-50" },
  { id: "general",   label: "General Settings",    icon: Globe,      description: "Site URLs and support contacts",   color: "text-emerald-600 bg-emerald-50" },
  { id: "social",    label: "Social Media Links",  icon: Share2,     description: "Footer social media URLs",         color: "text-pink-600 bg-pink-50" },
];

function SecretInput({
  configKey,
  isSet,
  value,
  onChange,
}: {
  configKey: string;
  isSet: boolean;
  value: string;
  onChange: (v: string) => void;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        type={visible ? "text" : "password"}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={isSet ? "Enter new value to update (leave blank to keep current)" : "Not set — enter value"}
        className="w-full px-3.5 py-2.5 pr-10 border border-neutral-300 rounded-lg text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent font-mono"
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
        tabIndex={-1}
      >
        {visible ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  );
}

function ConfigField({
  config,
  draftValue,
  onChange,
}: {
  config: ConfigEntry;
  draftValue: string;
  onChange: (key: string, value: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-neutral-700">
          {config.label}
          {config.requiresRestart && (
            <span className="ml-2 text-xs text-amber-600 font-normal">
              (restart required after save)
            </span>
          )}
        </label>
        {config.isSet ? (
          <span className="inline-flex items-center gap-1 text-xs text-emerald-600 font-medium">
            <CheckCircle2 size={12} />
            Set
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-xs text-neutral-400">
            <AlertCircle size={12} />
            Not set
          </span>
        )}
      </div>

      {config.isSecret ? (
        <SecretInput
          configKey={config.key}
          isSet={config.isSet}
          value={draftValue}
          onChange={(v) => onChange(config.key, v)}
        />
      ) : (
        <input
          type="text"
          value={draftValue}
          onChange={(e) => onChange(config.key, e.target.value)}
          placeholder={config.description}
          className="w-full px-3.5 py-2.5 border border-neutral-300 rounded-lg text-sm text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-primary-400 focus:border-transparent"
        />
      )}

      {config.description && (
        <p className="text-xs text-neutral-400">{config.description}</p>
      )}
    </div>
  );
}

export function AppConfigSettings() {
  const [configs, setConfigs] = useState<ConfigEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<string | null>(null);

  const fetchConfigs = useCallback(async () => {
    try {
      const { data } = await api.get("/admin/app-config");
      const list: ConfigEntry[] = data.data;
      setConfigs(list);

      // Populate drafts: non-secrets get their actual value; secrets start blank
      const initial: Record<string, string> = {};
      for (const c of list) {
        initial[c.key] = c.isSecret ? "" : c.value;
      }
      setDrafts(initial);
    } catch {
      showToast("Failed to load settings.", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConfigs();
  }, [fetchConfigs]);

  const handleChange = (key: string, value: string) => {
    setDrafts((prev) => ({ ...prev, [key]: value }));
  };

  const saveCategory = async (categoryId: string) => {
    const categoryConfigs = configs.filter((c) => c.category === categoryId);

    const updates = categoryConfigs
      .map((c) => ({ key: c.key, value: drafts[c.key] ?? "" }))
      .filter(({ key, value }) => {
        const config = configs.find((c) => c.key === key)!;
        if (config.isSecret) return value.trim().length > 0; // only update if user typed something
        return true; // always include non-secrets
      });

    if (updates.length === 0) {
      showToast("No changes to save.", "success");
      return;
    }

    setSaving(categoryId);
    try {
      const { data } = await api.patch("/admin/app-config", { updates });
      showToast(data.data.message || "Saved.", "success");

      // Clear secret drafts after save, then refetch to update isSet
      const secretKeys = categoryConfigs.filter((c) => c.isSecret).map((c) => c.key);
      if (secretKeys.length > 0) {
        setDrafts((prev) => {
          const next = { ...prev };
          secretKeys.forEach((k) => (next[k] = ""));
          return next;
        });
      }
      await fetchConfigs();
    } catch (err: any) {
      showToast(err?.response?.data?.error || "Save failed.", "error");
    } finally {
      setSaving(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <RefreshCw size={22} className="animate-spin text-neutral-400" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold text-neutral-900">App Settings & Credentials</h2>
        <p className="text-sm text-neutral-500 mt-1">
          All credentials are encrypted before being stored in the database. Changes to{" "}
          <span className="font-medium text-amber-600">Stripe</span> and{" "}
          <span className="font-medium text-amber-600">Resend</span> require a server restart.
        </p>
      </div>

      {CATEGORIES.map((cat) => {
        const catConfigs = configs.filter((c) => c.category === cat.id);
        if (catConfigs.length === 0) return null;
        const Icon = cat.icon;
        const isSavingThis = saving === cat.id;

        return (
          <div
            key={cat.id}
            className="bg-white border border-neutral-200 rounded-2xl overflow-hidden"
          >
            {/* Section header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-neutral-100 bg-neutral-50">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${cat.color}`}>
                  <Icon size={16} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-neutral-900">{cat.label}</h3>
                  <p className="text-xs text-neutral-500">{cat.description}</p>
                </div>
              </div>

              {/* Set count indicator */}
              <span className="text-xs text-neutral-400">
                {catConfigs.filter((c) => c.isSet).length}/{catConfigs.length} configured
              </span>
            </div>

            {/* Fields */}
            <div className="px-6 py-5 space-y-5">
              {catConfigs.map((config) => (
                <ConfigField
                  key={config.key}
                  config={config}
                  draftValue={drafts[config.key] ?? ""}
                  onChange={handleChange}
                />
              ))}
            </div>

            {/* Save button */}
            <div className="px-6 py-4 border-t border-neutral-100 bg-neutral-50 flex justify-end">
              <Button
                size="sm"
                isLoading={isSavingThis}
                disabled={!!saving && !isSavingThis}
                onClick={() => saveCategory(cat.id)}
                leftIcon={<Save size={14} />}
              >
                Save {cat.label}
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
