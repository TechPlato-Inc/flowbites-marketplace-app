"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api/client";
import { Button, Badge, Modal, Input } from "@/design-system";
import { formatDate } from "@/lib/utils/format";
import { showToast } from "@/design-system/Toast";
import {
  CheckCircle,
  XCircle,
  Shield,
  RefreshCw,
  User,
  FileText,
} from "lucide-react";

// Admin-side refund has populated orderId and buyerId objects
interface AdminRefund {
  _id: string;
  orderId: {
    _id: string;
    orderNumber: string;
    total: number;
    items: Array<{ title: string; price: number }>;
  };
  buyerId: {
    _id: string;
    name: string;
    email: string;
  };
  amount: number;
  reason: string;
  status: "requested" | "rejected" | "processed";
  adminNote?: string;
  processedBy?: { _id: string; name: string };
  processedAt?: string;
  createdAt: string;
  updatedAt: string;
}

const STATUS_TABS = [
  { key: "requested", label: "Pending" },
  { key: "processed", label: "Approved" },
  { key: "rejected", label: "Rejected" },
  { key: "all", label: "All" },
];

const STATUS_BADGE: Record<string, "warning" | "success" | "error" | "neutral"> = {
  requested: "warning",
  processed: "success",
  rejected: "error",
};

const STATUS_LABEL: Record<string, string> = {
  requested: "Pending",
  processed: "Approved",
  rejected: "Rejected",
};

export function RefundManagement() {
  const [refunds, setRefunds] = useState<AdminRefund[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("requested");

  const [actionModalOpen, setActionModalOpen] = useState(false);
  const [selectedRefund, setSelectedRefund] = useState<AdminRefund | null>(null);
  const [actionType, setActionType] = useState<"approve" | "reject" | null>(null);
  const [adminNote, setAdminNote] = useState("");
  const [processing, setProcessing] = useState(false);

  const fetchRefunds = async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/refunds/admin", {
        params: { status: statusFilter !== "all" ? statusFilter : undefined },
      });
      setRefunds(data.data.refunds || data.data || []);
    } catch {
      showToast("Failed to load refunds", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRefunds();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const openActionModal = (refund: AdminRefund, action: "approve" | "reject") => {
    setSelectedRefund(refund);
    setActionType(action);
    setAdminNote("");
    setActionModalOpen(true);
  };

  const closeActionModal = () => {
    setActionModalOpen(false);
    setSelectedRefund(null);
    setActionType(null);
    setAdminNote("");
  };

  const handleAction = async () => {
    if (!selectedRefund || !actionType) return;
    if (actionType === "reject" && !adminNote.trim()) {
      showToast("Please provide a reason for rejection", "error");
      return;
    }

    setProcessing(true);
    try {
      const endpoint =
        actionType === "approve"
          ? `/refunds/admin/${selectedRefund._id}/approve`
          : `/refunds/admin/${selectedRefund._id}/reject`;

      await api.post(endpoint, actionType === "reject" ? { adminNote: adminNote.trim() } : {});

      showToast(
        `Refund ${actionType === "approve" ? "approved" : "rejected"} successfully`,
        "success",
      );
      closeActionModal();
      fetchRefunds();
    } catch (err: any) {
      showToast(err?.response?.data?.error || `Failed to ${actionType} refund`, "error");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-neutral-900">
            Refund Management
          </h2>
          <p className="text-sm text-neutral-500 mt-1">
            Review and process customer refund requests
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchRefunds} leftIcon={<RefreshCw size={14} />}>
          Refresh
        </Button>
      </div>

      {/* Status Tabs */}
      <div className="flex gap-1 bg-neutral-100 p-1 rounded-lg w-fit">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setStatusFilter(tab.key)}
            className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${
              statusFilter === tab.key
                ? "bg-white text-neutral-900 shadow-sm"
                : "text-neutral-500 hover:text-neutral-700"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Loading */}
      {loading && refunds.length === 0 && (
        <div className="min-h-[40vh] flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {/* Empty */}
      {!loading && refunds.length === 0 && (
        <div className="bg-white border border-neutral-200 rounded-xl p-12 text-center">
          <Shield size={48} className="text-neutral-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-neutral-700 mb-1">
            No refund requests
          </h3>
          <p className="text-sm text-neutral-500">
            No refunds with status &quot;{STATUS_LABEL[statusFilter] ?? statusFilter}&quot; at this time.
          </p>
        </div>
      )}

      {/* Table */}
      {refunds.length > 0 && (
        <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-neutral-50 border-b border-neutral-200">
                <tr>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Order</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Buyer</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Amount</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Reason</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Date</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Status</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {refunds.map((refund) => {
                  const order = refund.orderId;
                  const buyer = refund.buyerId;
                  return (
                    <tr key={refund._id} className="hover:bg-neutral-50">
                      {/* Order */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5">
                          <FileText size={13} className="text-neutral-400 shrink-0" />
                          <span className="text-sm font-mono text-neutral-700">
                            {order?.orderNumber ?? `#${refund._id.slice(-6)}`}
                          </span>
                        </div>
                        {order?.total != null && (
                          <span className="text-xs text-neutral-400">
                            Order total: ${order.total.toFixed(2)}
                          </span>
                        )}
                      </td>

                      {/* Buyer */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-neutral-200 flex items-center justify-center shrink-0">
                            <User size={13} className="text-neutral-500" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-neutral-800">
                              {buyer?.name ?? "Unknown"}
                            </p>
                            <p className="text-xs text-neutral-400">{buyer?.email ?? ""}</p>
                          </div>
                        </div>
                      </td>

                      {/* Amount */}
                      <td className="px-4 py-3">
                        <span className="text-sm font-semibold text-neutral-900">
                          ${refund.amount.toFixed(2)}
                        </span>
                      </td>

                      {/* Reason */}
                      <td className="px-4 py-3 max-w-xs">
                        <p className="text-sm text-neutral-600 truncate" title={refund.reason}>
                          {refund.reason}
                        </p>
                        {refund.adminNote && (
                          <p className="text-xs text-error mt-0.5 truncate" title={refund.adminNote}>
                            Note: {refund.adminNote}
                          </p>
                        )}
                      </td>

                      {/* Date */}
                      <td className="px-4 py-3">
                        <span className="text-sm text-neutral-500">
                          {formatDate(refund.createdAt)}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-4 py-3">
                        <Badge
                          variant={STATUS_BADGE[refund.status] ?? "neutral"}
                          size="sm"
                        >
                          {STATUS_LABEL[refund.status] ?? refund.status}
                        </Badge>
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-3">
                        {refund.status === "requested" && (
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              leftIcon={<CheckCircle size={14} />}
                              onClick={() => openActionModal(refund, "approve")}
                            >
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              leftIcon={<XCircle size={14} />}
                              onClick={() => openActionModal(refund, "reject")}
                            >
                              Reject
                            </Button>
                          </div>
                        )}
                        {refund.status === "processed" && refund.processedBy && (
                          <span className="text-xs text-neutral-400">
                            By {refund.processedBy.name}
                          </span>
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

      {/* Action Modal */}
      <Modal
        isOpen={actionModalOpen}
        onClose={closeActionModal}
        title={actionType === "approve" ? "Approve Refund" : "Reject Refund"}
        size="sm"
        footer={
          <div className="flex gap-3">
            <Button variant="ghost" onClick={closeActionModal}>
              Cancel
            </Button>
            <Button
              onClick={handleAction}
              isLoading={processing}
              variant={actionType === "reject" ? "danger" : "primary"}
            >
              {actionType === "approve" ? "Approve & Process" : "Reject Refund"}
            </Button>
          </div>
        }
      >
        <div className="space-y-4">
          {selectedRefund && (
            <div className="bg-neutral-50 rounded-lg p-3 text-sm space-y-1">
              <p>
                <span className="text-neutral-500">Order:</span>{" "}
                <span className="font-medium">{selectedRefund.orderId?.orderNumber}</span>
              </p>
              <p>
                <span className="text-neutral-500">Buyer:</span>{" "}
                <span className="font-medium">{selectedRefund.buyerId?.name}</span>
              </p>
              <p>
                <span className="text-neutral-500">Refund amount:</span>{" "}
                <span className="font-semibold text-neutral-900">${selectedRefund.amount.toFixed(2)}</span>
              </p>
            </div>
          )}

          <p className="text-sm text-neutral-600">
            {actionType === "approve"
              ? "This will process the refund and deactivate the buyer's license. This action cannot be undone."
              : "Please provide a reason for rejecting this refund request."}
          </p>

          {actionType === "reject" && (
            <div>
              <label className="block text-sm font-medium text-neutral-700 mb-1.5">
                Rejection Reason <span className="text-error">*</span>
              </label>
              <Input
                placeholder="Explain why the refund is being rejected..."
                value={adminNote}
                onChange={(e) => setAdminNote(e.target.value)}
              />
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
