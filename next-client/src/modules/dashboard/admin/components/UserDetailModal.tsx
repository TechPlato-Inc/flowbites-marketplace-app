"use client";

import { useState, useEffect } from "react";
import { Modal, Button, Badge } from "@/design-system";
import {
  User,
  Mail,
  Calendar,
  Shield,
  Ban,
  Unlock,
  AlertCircle,
  Save,
} from "lucide-react";
import { getUploadUrl, api } from "@/lib/api/client";
import { showToast } from "@/design-system/Toast";
import { PERMISSION_GROUPS, PERMISSION_LABELS } from "@/lib/utils/permissions";

interface AdminUserInfo {
  _id: string;
  name: string;
  email: string;
  role: "buyer" | "creator" | "admin" | "super_admin" | "staff";
  permissions?: string[];
  avatar?: string;
  isActive: boolean;
  isBanned: boolean;
  bannedAt?: string;
  bannedBy?: string;
  createdAt: string;
}

interface UserDetailModalProps {
  user: AdminUserInfo | null;
  isOpen: boolean;
  onClose: () => void;
  onBan: () => void;
  onUnban: () => void;
  onRoleChange: (role: string) => void;
  onPermissionsChange?: () => void;
  actionLoading: boolean;
}

export function UserDetailModal({
  user,
  isOpen,
  onClose,
  onBan,
  onUnban,
  onRoleChange,
  onPermissionsChange,
  actionLoading,
}: UserDetailModalProps) {
  const [permissions, setPermissions] = useState<string[]>([]);
  const [savingPerms, setSavingPerms] = useState(false);
  const [permsDirty, setPermsDirty] = useState(false);

  useEffect(() => {
    if (user) {
      setPermissions(user.permissions || []);
      setPermsDirty(false);
    }
  }, [user]);

  if (!user) return null;

  const showPermissions = ["staff", "creator", "admin"].includes(user.role) && user.role !== "super_admin";

  const togglePermission = (perm: string) => {
    setPermissions((prev) => {
      const next = prev.includes(perm) ? prev.filter((p) => p !== perm) : [...prev, perm];
      setPermsDirty(true);
      return next;
    });
  };

  const toggleGroup = (groupPerms: string[]) => {
    const allSelected = groupPerms.every((p) => permissions.includes(p));
    setPermissions((prev) => {
      const next = allSelected
        ? prev.filter((p) => !groupPerms.includes(p))
        : [...new Set([...prev, ...groupPerms])];
      setPermsDirty(true);
      return next;
    });
  };

  const savePermissions = async () => {
    setSavingPerms(true);
    try {
      await api.patch(`/admin/users/${user._id}/permissions`, { permissions });
      showToast("Permissions updated", "success");
      setPermsDirty(false);
      onPermissionsChange?.();
    } catch {
      showToast("Failed to update permissions", "error");
    } finally {
      setSavingPerms(false);
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="User Details" size="md">
      <div className="space-y-6">
        {/* User Header */}
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-neutral-100 overflow-hidden flex items-center justify-center">
            {user.avatar ? (
              <img
                src={getUploadUrl(`avatars/${user.avatar}`)}
                alt={user.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <User size={28} className="text-neutral-400" />
            )}
          </div>
          <div>
            <h3 className="text-lg font-semibold text-neutral-900">
              {user.name}
            </h3>
            <p className="text-sm text-neutral-500">{user.email}</p>
            <div className="flex items-center gap-2 mt-1">
              <Badge
                variant={
                  user.role === "admin" || user.role === "super_admin"
                    ? "error"
                    : user.role === "staff"
                      ? "info"
                      : user.role === "creator"
                        ? "success"
                        : "neutral"
                }
                size="sm"
              >
                {user.role}
              </Badge>
              {user.isBanned ? (
                <Badge variant="error" size="sm">
                  <Ban size={10} className="mr-1" />
                  Banned
                </Badge>
              ) : (
                <Badge variant="success" size="sm">
                  Active
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* User Info */}
        <div className="bg-neutral-50 rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-3">
            <Mail size={16} className="text-neutral-400" />
            <div>
              <p className="text-sm text-neutral-500">Email</p>
              <p className="text-sm font-medium text-neutral-900">
                {user.email}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Calendar size={16} className="text-neutral-400" />
            <div>
              <p className="text-sm text-neutral-500">Joined</p>
              <p className="text-sm font-medium text-neutral-900">
                {formatDate(user.createdAt)}
              </p>
            </div>
          </div>
          {user.isBanned && user.bannedAt && (
            <div className="flex items-center gap-3">
              <Ban size={16} className="text-error" />
              <div>
                <p className="text-sm text-neutral-500">Banned On</p>
                <p className="text-sm font-medium text-error">
                  {formatDate(user.bannedAt)}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Role Selection */}
        <div>
          <label className="block text-sm font-medium text-neutral-700 mb-2">
            Change Role
          </label>
          <div className="flex gap-2">
            {(["buyer", "creator", "staff", "admin"] as const).map((role) => (
              <button
                key={role}
                onClick={() => onRoleChange(role)}
                disabled={actionLoading || user.role === role || user.role === "super_admin"}
                className={`flex-1 py-2 px-3 rounded-lg text-sm font-medium transition-colors ${
                  user.role === role
                    ? "bg-primary-500 text-white"
                    : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                } ${actionLoading || user.role === "super_admin" ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                {role.charAt(0).toUpperCase() + role.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {/* Permissions */}
        {showPermissions && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-neutral-700 flex items-center gap-1.5">
                <Shield size={14} />
                Permissions
              </label>
              {permsDirty && (
                <Button
                  size="sm"
                  onClick={savePermissions}
                  disabled={savingPerms}
                  leftIcon={<Save size={14} />}
                >
                  {savingPerms ? "Saving..." : "Save Permissions"}
                </Button>
              )}
            </div>
            {user.role === "admin" && (
              <p className="text-xs text-amber-600 mb-2">
                Admin with no permissions = full access. Assign permissions to restrict.
              </p>
            )}
            <div className="space-y-3 max-h-52 overflow-y-auto border border-neutral-100 rounded-lg p-3">
              {Object.entries(PERMISSION_GROUPS).map(([group, perms]) => (
                <div key={group}>
                  <div className="flex items-center gap-2 mb-1">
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
            <p className="text-xs text-neutral-400 mt-1">{permissions.length} permission(s) assigned</p>
          </div>
        )}

        {/* Actions */}
        <div className="border-t border-neutral-200 pt-4">
          {user.isBanned ? (
            <div className="bg-success-light border border-success/20 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <Unlock size={20} className="text-success shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-medium text-neutral-900">Unban User</h4>
                  <p className="text-sm text-neutral-600 mt-1">
                    This user is currently banned. Unbanning will restore their
                    access to the platform.
                  </p>
                  <Button
                    size="sm"
                    className="mt-3"
                    onClick={onUnban}
                    isLoading={actionLoading}
                    leftIcon={<Unlock size={14} />}
                  >
                    Unban User
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-error-light border border-error/20 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <AlertCircle size={20} className="text-error shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h4 className="font-medium text-neutral-900">Ban User</h4>
                  <p className="text-sm text-neutral-600 mt-1">
                    Banning will prevent this user from accessing the platform.
                    This action can be reversed.
                  </p>
                  <Button
                    size="sm"
                    variant="danger"
                    className="mt-3"
                    onClick={onBan}
                    isLoading={actionLoading}
                    leftIcon={<Ban size={14} />}
                  >
                    Ban User
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
