"use client";

import { useState } from "react";
import { Button, Input, Modal } from "@/design-system";
import { api } from "@/lib/api/client";
import { showToast } from "@/design-system/Toast";
import { PERMISSION_GROUPS, PERMISSION_LABELS } from "@/lib/utils/permissions";
import { UserPlus } from "lucide-react";

const ROLES = [
  { value: "buyer", label: "Buyer" },
  { value: "creator", label: "Creator" },
  { value: "staff", label: "Staff" },
  { value: "admin", label: "Admin" },
];

interface CreateUserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreated: () => void;
}

export function CreateUserModal({ isOpen, onClose, onCreated }: CreateUserModalProps) {
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "staff" });
  const [permissions, setPermissions] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const showPermissions = form.role === "staff" || form.role === "creator";

  const togglePermission = (perm: string) => {
    setPermissions((prev) =>
      prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm],
    );
  };

  const toggleGroup = (groupPerms: string[]) => {
    const allSelected = groupPerms.every((p) => permissions.includes(p));
    if (allSelected) {
      setPermissions((prev) => prev.filter((p) => !groupPerms.includes(p)));
    } else {
      setPermissions((prev) => [...new Set([...prev, ...groupPerms])]);
    }
  };

  const handleSubmit = async () => {
    if (!form.name || !form.email || !form.password) {
      showToast("Name, email, and password are required", "error");
      return;
    }
    if (form.password.length < 6) {
      showToast("Password must be at least 6 characters", "error");
      return;
    }
    setSubmitting(true);
    try {
      await api.post("/admin/users/create", {
        ...form,
        permissions: showPermissions ? permissions : [],
      });
      showToast("User created successfully", "success");
      setForm({ name: "", email: "", password: "", role: "staff" });
      setPermissions([]);
      onCreated();
      onClose();
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || "Failed to create user";
      showToast(message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create New User">
      <div className="space-y-4">
        <Input
          label="Full Name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="John Doe"
        />
        <Input
          label="Email"
          type="email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          placeholder="john@example.com"
        />
        <Input
          label="Password"
          type="password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          placeholder="Min 6 characters"
        />
        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-1">Role</label>
          <select
            value={form.role}
            onChange={(e) => { setForm({ ...form, role: e.target.value }); setPermissions([]); }}
            className="w-full border border-neutral-200 rounded-lg px-3 py-2 text-sm"
          >
            {ROLES.map((r) => (
              <option key={r.value} value={r.value}>{r.label}</option>
            ))}
          </select>
          <p className="text-xs text-neutral-400 mt-1">
            {form.role === "admin" && "Full access to all dashboard sections"}
            {form.role === "staff" && "Only assigned permissions — restricted admin"}
            {form.role === "creator" && "Can create content + assigned permissions"}
            {form.role === "buyer" && "Regular customer account"}
          </p>
        </div>

        {showPermissions && (
          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-2">
              Permissions
            </label>
            <div className="space-y-4 max-h-64 overflow-y-auto border border-neutral-100 rounded-lg p-3">
              {Object.entries(PERMISSION_GROUPS).map(([group, perms]) => (
                <div key={group}>
                  <div className="flex items-center gap-2 mb-1.5">
                    <input
                      type="checkbox"
                      checked={perms.every((p) => permissions.includes(p))}
                      onChange={() => toggleGroup(perms)}
                      className="rounded border-neutral-300"
                    />
                    <span className="text-xs font-semibold text-neutral-600 uppercase tracking-wider">
                      {group}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1 ml-5">
                    {perms.map((perm) => (
                      <label key={perm} className="flex items-center gap-1.5 text-xs text-neutral-600 cursor-pointer hover:text-neutral-900">
                        <input
                          type="checkbox"
                          checked={permissions.includes(perm)}
                          onChange={() => togglePermission(perm)}
                          className="rounded border-neutral-300"
                        />
                        {PERMISSION_LABELS[perm] || perm}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
            {permissions.length > 0 && (
              <p className="text-xs text-primary-600 mt-1">{permissions.length} permission(s) selected</p>
            )}
          </div>
        )}

        <div className="flex justify-end gap-3 pt-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit} disabled={submitting} leftIcon={<UserPlus size={16} />}>
            {submitting ? "Creating..." : "Create User"}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
