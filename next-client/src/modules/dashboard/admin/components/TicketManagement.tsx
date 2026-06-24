"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api/client";
import { Button, Badge } from "@/design-system";
import {
  Search,
  AlertCircle,
  UserCheck,
  CheckCircle,
  MessageSquare,
  Clock,
  Ticket,
} from "lucide-react";
import { useAuthStore } from "@/stores/authStore";
import { TicketDetail } from "@/modules/tickets/components/TicketDetail";

interface Ticket {
  _id: string;
  subject: string;
  category: string;
  status: "open" | "in_progress" | "waiting_on_user" | "resolved" | "closed";
  priority: "low" | "medium" | "high" | "urgent";
  userId: {
    _id: string;
    name: string;
    email: string;
  };
  assignedTo?: {
    _id: string;
    name: string;
  };
  lastUpdated: string;
  messageCount: number;
  createdAt: string;
}

interface TicketStats {
  total: number;
  open: number;
  byStatus: Record<string, number>;
  byCategory: Record<string, number>;
}

const statusConfig: Record<
  string,
  {
    label: string;
    variant: "success" | "warning" | "error" | "info" | "neutral";
  }
> = {
  open: { label: "Open", variant: "success" },
  in_progress: { label: "In Progress", variant: "warning" },
  waiting_on_user: { label: "Waiting on User", variant: "info" },
  resolved: { label: "Resolved", variant: "neutral" },
  closed: { label: "Closed", variant: "neutral" },
};

const priorityConfig: Record<string, { label: string; color: string }> = {
  low: { label: "Low", color: "text-neutral-500" },
  medium: { label: "Medium", color: "text-info" },
  high: { label: "High", color: "text-warning" },
  urgent: { label: "Urgent", color: "text-error" },
};

const categoryLabels: Record<string, string> = {
  general: "General",
  billing: "Billing",
  technical: "Technical",
  account: "Account",
  report: "Report",
  other: "Other",
};

function formatTimeAgo(date: string): string {
  const now = new Date();
  const then = new Date(date);
  const diff = now.getTime() - then.getTime();
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days < 30) return `${days}d ago`;
  return then.toLocaleDateString();
}

export function TicketManagement() {
  const { user } = useAuthStore();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [stats, setStats] = useState<TicketStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [categoryFilter, setCategoryFilter] = useState<string>("");
  const [priorityFilter, setPriorityFilter] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);

  const fetchTickets = async (pageNum: number = 1) => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.append("page", pageNum.toString());
      params.append("limit", "20");
      if (statusFilter) params.append("status", statusFilter);
      if (categoryFilter) params.append("category", categoryFilter);
      if (priorityFilter) params.append("priority", priorityFilter);

      const { data } = await api.get(`/tickets/admin/all?${params.toString()}`);
      if (pageNum === 1) {
        setTickets(data.data.tickets);
      } else {
        setTickets((prev) => [...prev, ...data.data.tickets]);
      }
      setPage(pageNum);
      setHasMore(data.data.pagination?.hasMore || false);
      setError(null);
    } catch (err) {
      setError("Failed to load tickets");
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const { data } = await api.get("/tickets/admin/stats");
      setStats(data.data);
    } catch (err) {
      console.error("Failed to load stats");
    }
  };

  useEffect(() => {
    fetchTickets(1);
    fetchStats();
  }, [statusFilter, categoryFilter, priorityFilter]);

  const handleAssign = async (ticketId: string) => {
    try {
      await api.post(`/tickets/admin/${ticketId}/assign`, { assignToId: user?._id });
      fetchTickets(1);
      fetchStats();
    } catch (err) {
      setError("Failed to assign ticket");
    }
  };

  const handleResolve = async (ticketId: string) => {
    try {
      await api.post(`/tickets/admin/${ticketId}/resolve`);
      fetchTickets(1);
      fetchStats();
    } catch (err) {
      setError("Failed to resolve ticket");
    }
  };

  const filteredTickets = tickets.filter(
    (ticket) =>
      ticket.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.userId.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.userId.email.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  if (loading && tickets.length === 0) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-error-light border border-error/20 rounded-xl p-8 text-center">
        <AlertCircle size={48} className="text-error mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-neutral-700 mb-1">
          Failed to load tickets
        </h3>
        <p className="text-sm text-neutral-500 mb-4">{error}</p>
        <Button onClick={() => fetchTickets(1)}>Try Again</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white border border-neutral-200 rounded-xl p-4">
            <p className="text-sm text-neutral-500 mb-1">Total Tickets</p>
            <p className="text-2xl font-bold text-neutral-900">{stats.total}</p>
          </div>
          <div className="bg-white border border-neutral-200 rounded-xl p-4">
            <p className="text-sm text-neutral-500 mb-1">Open</p>
            <p className="text-2xl font-bold text-success">{stats.open}</p>
          </div>
          <div className="bg-white border border-neutral-200 rounded-xl p-4">
            <p className="text-sm text-neutral-500 mb-1">In Progress</p>
            <p className="text-2xl font-bold text-warning">
              {stats.byStatus?.in_progress || 0}
            </p>
          </div>
          <div className="bg-white border border-neutral-200 rounded-xl p-4">
            <p className="text-sm text-neutral-500 mb-1">Waiting on User</p>
            <p className="text-2xl font-bold text-info">
              {stats.byStatus?.waiting_on_user || 0}
            </p>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
            size={18}
          />
          <input
            type="text"
            placeholder="Search tickets..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm border border-neutral-200 rounded-lg bg-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500 focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-sm border border-neutral-200 rounded-lg bg-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500 focus:outline-none"
        >
          <option value="">All Statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="waiting_on_user">Waiting on User</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 text-sm border border-neutral-200 rounded-lg bg-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500 focus:outline-none"
        >
          <option value="">All Categories</option>
          {Object.entries(categoryLabels).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
        <select
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
          className="px-3 py-2 text-sm border border-neutral-200 rounded-lg bg-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500 focus:outline-none"
        >
          <option value="">All Priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="urgent">Urgent</option>
        </select>
      </div>

      {/* Split Panel */}
      <div className="flex border border-neutral-200 rounded-xl bg-white" style={{ height: "calc(100vh - 360px)", minHeight: "400px" }}>
        {/* Left: Ticket List */}
        <div className={`${selectedTicketId ? "hidden md:flex" : "flex"} flex-col w-full md:w-[380px] border-r border-neutral-200 shrink-0`}>
          <div className="flex-1 overflow-y-auto">
            {filteredTickets.length === 0 ? (
              <div className="p-8 text-center">
                <MessageSquare size={32} className="text-neutral-300 mx-auto mb-2" />
                <p className="text-sm text-neutral-500">No tickets found</p>
              </div>
            ) : (
              <>
                {filteredTickets.map((ticket, index) => {
                  const status = statusConfig[ticket.status];
                  const priority = priorityConfig[ticket.priority];
                  const isSelected = selectedTicketId === ticket._id;
                  return (
                    <div
                      key={ticket._id}
                      onClick={() => setSelectedTicketId(ticket._id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => { if (e.key === "Enter") setSelectedTicketId(ticket._id); }}
                      className={`w-full text-left p-3 hover:bg-neutral-50 transition-colors cursor-pointer ${
                        index > 0 ? "border-t border-neutral-100" : ""
                      } ${isSelected ? "bg-primary-50" : ""}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="text-sm font-semibold text-neutral-900 truncate">{ticket.subject}</h3>
                            <Badge variant={status.variant} size="sm">{status.label}</Badge>
                          </div>
                          <p className="text-xs text-neutral-500">{ticket.userId.name}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs bg-neutral-100 px-1.5 py-0.5 rounded">{categoryLabels[ticket.category] || ticket.category}</span>
                            <span className={`text-xs ${priority.color}`}>{priority.label}</span>
                            {!ticket.assignedTo && ticket.status === "open" && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="!px-2 !py-0.5 !text-xs !h-auto"
                                onClick={(e) => { e.stopPropagation(); handleAssign(ticket._id); }}
                                leftIcon={<UserCheck size={12} />}
                              >
                                Assign
                              </Button>
                            )}
                          </div>
                        </div>
                        <span className="text-[11px] text-neutral-400 shrink-0">{formatTimeAgo(ticket.lastUpdated)}</span>
                      </div>
                    </div>
                  );
                })}
                {hasMore && (
                  <div className="p-3 text-center">
                    <Button variant="outline" size="sm" onClick={() => fetchTickets(page + 1)} isLoading={loading}>Load More</Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* Right: Ticket Detail */}
        <div className={`${selectedTicketId ? "flex" : "hidden md:flex"} flex-col flex-1 min-w-0`}>
          {selectedTicketId ? (
            <TicketDetail ticketId={selectedTicketId} embedded onBack={() => setSelectedTicketId(null)} />
          ) : (
            <div className="flex-1 flex items-center justify-center text-center p-8">
              <div>
                <Ticket size={48} className="text-neutral-200 mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-neutral-500 mb-1">Select a ticket</h3>
                <p className="text-sm text-neutral-400">Choose a ticket to view the conversation</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
