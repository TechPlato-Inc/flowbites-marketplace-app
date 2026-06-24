"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api/client";
import { Button, Badge } from "@/design-system";
import {
  DashboardSidebar,
  type NavItem,
} from "@/components/layout/DashboardSidebar";
import {
  ArrowLeft,
  Send,
  Lock,
  AlertCircle,
  MessageSquare,
  LayoutDashboard,
  FileText,
  ShoppingBag,
  Heart,
  Users,
  Wrench,
  Ticket,
  TrendingUp,
  ClipboardList,
  Wallet,
} from "lucide-react";
import { useAuthStore } from "@/stores/authStore";

interface Message {
  _id: string;
  senderId: {
    _id: string;
    name: string;
    avatar: string | null;
  };
  message: string;
  isStaffReply: boolean;
  createdAt: string;
}

interface Ticket {
  _id: string;
  subject: string;
  category: string;
  status: "open" | "in_progress" | "waiting_on_user" | "resolved" | "closed";
  priority: "low" | "medium" | "high" | "urgent";
  messages: Message[];
  createdAt: string;
  updatedAt: string;
}

interface TicketDetailProps {
  ticketId: string;
  embedded?: boolean;
  onBack?: () => void;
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
  waiting_on_user: { label: "Waiting on You", variant: "info" },
  resolved: { label: "Resolved", variant: "neutral" },
  closed: { label: "Closed", variant: "neutral" },
};

const categoryLabels: Record<string, string> = {
  billing: "Billing",
  technical: "Technical",
  account: "Account",
  template: "Template",
  refund: "Refund",
  other: "Other",
};

function formatDate(date: string): string {
  return new Date(date).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function TicketDetail({ ticketId, embedded = false, onBack }: TicketDetailProps) {
  const router = useRouter();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [replyMessage, setReplyMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [closing, setClosing] = useState(false);

  const fetchTicket = async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`/tickets/${ticketId}`);
      setTicket(data.data);
      setError(null);
    } catch (err) {
      setError("Failed to load ticket");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTicket();
  }, [ticketId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [ticket?.messages]);

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyMessage.trim() || sending) return;

    try {
      setSending(true);
      await api.post(`/tickets/${ticketId}/reply`, {
        message: replyMessage.trim(),
      });
      setReplyMessage("");
      fetchTicket();
    } catch (err) {
      setError("Failed to send reply");
    } finally {
      setSending(false);
    }
  };

  const handleCloseTicket = async () => {
    if (closing) return;
    try {
      setClosing(true);
      await api.post(`/tickets/${ticketId}/close`);
      fetchTicket();
    } catch (err) {
      setError("Failed to close ticket");
    } finally {
      setClosing(false);
    }
  };

  const { user } = useAuthStore();
  const isCreator = user?.role === "creator";

  const sidebarTitle = isCreator ? "Creator Studio" : "My Dashboard";
  const sidebarSubtitle = isCreator
    ? "Manage your templates & services"
    : "Your templates & orders";
  const navItems: NavItem[] = isCreator
    ? [
        {
          label: "Overview",
          icon: LayoutDashboard,
          path: "/dashboard/creator",
          section: "main",
        },
        {
          label: "Templates",
          icon: FileText,
          path: "/dashboard/creator",
          section: "Manage",
        },
        {
          label: "Services",
          icon: Wrench,
          path: "/dashboard/creator",
          section: "Manage",
        },
        {
          label: "Orders",
          icon: ClipboardList,
          path: "/dashboard/creator",
          section: "Manage",
        },
        {
          label: "Earnings",
          icon: Wallet,
          path: "/dashboard/creator",
          section: "Insights",
        },
        {
          label: "Analytics",
          icon: TrendingUp,
          path: "/dashboard/creator",
          section: "Insights",
        },
        {
          label: "Support Tickets",
          icon: Ticket,
          path: "/dashboard/tickets",
          isActive: true,
          section: "Support",
        },
      ]
    : [
        {
          label: "Overview",
          icon: LayoutDashboard,
          path: "/dashboard/buyer",
          section: "main",
        },
        {
          label: "Purchased Items",
          icon: FileText,
          path: "/dashboard/buyer",
          section: "Library",
        },
        {
          label: "Order History",
          icon: ShoppingBag,
          path: "/dashboard/buyer",
          section: "Library",
        },
        {
          label: "Wishlist",
          icon: Heart,
          path: "/dashboard/buyer",
          section: "Library",
        },
        {
          label: "Following",
          icon: Users,
          path: "/dashboard/buyer",
          section: "Library",
        },
        {
          label: "Service Orders",
          icon: Wrench,
          path: "/dashboard/buyer",
          section: "Services",
        },
        {
          label: "Support Tickets",
          icon: Ticket,
          path: "/dashboard/tickets",
          isActive: true,
          section: "Support",
        },
      ];

  const handleBack = () => {
    if (onBack) onBack();
    else router.push("/dashboard/tickets");
  };

  const wrapContent = (content: React.ReactNode) =>
    embedded ? content : (
      <DashboardSidebar title={sidebarTitle} subtitle={sidebarSubtitle} navItems={navItems}>
        {content}
      </DashboardSidebar>
    );

  if (loading) {
    return wrapContent(
      <div className="min-h-[40vh] flex items-center justify-center">
        <div className="w-8 h-8 border-3 border-primary-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !ticket) {
    return wrapContent(
      <div className="bg-error-light border border-error/20 rounded-xl p-8 text-center">
        <AlertCircle size={48} className="text-error mx-auto mb-4" />
        <h3 className="text-lg font-semibold text-neutral-700 mb-1">Failed to load ticket</h3>
        <Button onClick={handleBack} className="mt-4">Back to Tickets</Button>
      </div>
    );
  }

  const status = statusConfig[ticket.status];
  const isClosed = ticket.status === "closed" || ticket.status === "resolved";

  if (embedded) {
    return (
      <div className="flex flex-col h-full min-w-0">
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between p-3 border-b border-neutral-200">
          <div className="flex items-center gap-2 min-w-0">
            <button onClick={handleBack} className="p-1.5 text-neutral-500 hover:text-neutral-900 hover:bg-neutral-100 rounded-lg transition-colors md:hidden">
              <ArrowLeft size={18} />
            </button>
            <div className="min-w-0">
              <h3 className="font-semibold text-neutral-900 text-sm truncate">{ticket.subject}</h3>
              <div className="flex items-center gap-2 mt-0.5">
                <Badge variant={status.variant} size="sm">{status.label}</Badge>
                <span className="text-xs text-neutral-400">{categoryLabels[ticket.category] || ticket.category}</span>
              </div>
            </div>
          </div>
          {!isClosed && (
            <Button variant="outline" size="sm" leftIcon={<Lock size={14} />} onClick={handleCloseTicket} isLoading={closing}>
              Close
            </Button>
          )}
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-neutral-50">
          {(ticket.messages ?? []).map((msg) => {
            const isStaff = msg.isStaffReply;
            const senderName = typeof msg.senderId === "object" ? msg.senderId.name : "User";
            return (
              <div key={msg._id} className={`flex ${isStaff ? "justify-start" : "justify-end"}`}>
                <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${
                  isStaff
                    ? "bg-white border border-neutral-200 rounded-bl-md"
                    : "bg-primary-500 text-white rounded-br-md"
                }`}>
                  <div className={`flex items-center gap-2 mb-1 text-xs ${isStaff ? "text-neutral-400" : "text-primary-100"}`}>
                    <span className="font-medium">{isStaff ? senderName : "You"}</span>
                    {isStaff && <Badge variant="info" size="sm">Staff</Badge>}
                  </div>
                  <p className={`text-sm whitespace-pre-wrap ${isStaff ? "text-neutral-700" : "text-white"}`}>{msg.message}</p>
                  <p className={`text-xs mt-1 ${isStaff ? "text-neutral-400" : "text-primary-100"}`}>
                    {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                  </p>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* Reply */}
        {!isClosed ? (
          <form onSubmit={handleSendReply} className="shrink-0 p-3 border-t border-neutral-200 bg-white">
            <div className="flex items-center gap-2">
              <textarea
                value={replyMessage}
                onChange={(e) => setReplyMessage(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSendReply(e); } }}
                placeholder="Type your reply..."
                rows={1}
                className="flex-1 min-w-0 px-3 py-2 border border-neutral-200 rounded-xl bg-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500 focus:outline-none resize-none max-h-24 text-sm"
                style={{ minHeight: "40px" }}
              />
              <Button type="submit" leftIcon={<Send size={16} />} isLoading={sending} disabled={!replyMessage.trim()} className="shrink-0">
                Send
              </Button>
            </div>
          </form>
        ) : (
          <div className="shrink-0 p-3 border-t border-neutral-200 text-center">
            <p className="text-sm text-neutral-500 flex items-center justify-center gap-2">
              <Lock size={14} /> This ticket is closed.
            </p>
          </div>
        )}
      </div>
    );
  }

  return wrapContent(
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Button variant="ghost" leftIcon={<ArrowLeft size={16} />} onClick={handleBack}>Back to Tickets</Button>
          {!isClosed && (
            <Button variant="outline" leftIcon={<Lock size={16} />} onClick={handleCloseTicket} isLoading={closing}>Close Ticket</Button>
          )}
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl p-5">
          <h1 className="text-xl font-display font-bold text-neutral-900 mb-3">{ticket.subject}</h1>
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant={status.variant}>{status.label}</Badge>
            <span className="bg-neutral-100 px-2 py-0.5 rounded text-xs font-medium text-neutral-600">{categoryLabels[ticket.category] || ticket.category}</span>
            <span className="text-sm text-neutral-400">Created {formatDate(ticket.createdAt)}</span>
          </div>
        </div>
        <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-neutral-100">
            <h2 className="text-base font-semibold text-neutral-900 flex items-center gap-2">
              <MessageSquare size={18} className="text-neutral-400" />
              Conversation
            </h2>
          </div>
          <div className="p-5 space-y-4 max-h-[500px] overflow-y-auto">
            {(ticket.messages ?? []).map((msg) => {
              const isStaff = msg.isStaffReply;
              const senderName = typeof msg.senderId === "object" ? msg.senderId.name : "User";
              return (
                <div key={msg._id} className={`flex ${isStaff ? "justify-start" : "justify-end"}`}>
                  <div className={`max-w-[80%] rounded-2xl px-4 py-3 ${isStaff ? "bg-neutral-50 border border-neutral-100 rounded-tl-sm" : "bg-primary-50 border border-primary-100 rounded-tr-sm"}`}>
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="font-medium text-sm text-neutral-900">{isStaff ? senderName : "You"}</span>
                      {isStaff && <Badge variant="info" size="sm">Staff</Badge>}
                      <span className="text-xs text-neutral-400">{formatDate(msg.createdAt)}</span>
                    </div>
                    <p className="text-sm text-neutral-700 whitespace-pre-wrap leading-relaxed">{msg.message}</p>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>
          {!isClosed ? (
            <form onSubmit={handleSendReply} className="border-t border-neutral-100 p-4">
              <div className="flex gap-3">
                <textarea value={replyMessage} onChange={(e) => setReplyMessage(e.target.value)} placeholder="Type your reply..." rows={3} className="flex-1 px-3 py-2 border border-neutral-200 rounded-lg bg-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500 focus:outline-none resize-none text-sm" />
                <Button type="submit" leftIcon={<Send size={16} />} isLoading={sending} disabled={!replyMessage.trim()} className="self-end">Send</Button>
              </div>
            </form>
          ) : (
            <div className="border-t border-neutral-100 p-4 text-center">
              <p className="text-sm text-neutral-500 flex items-center justify-center gap-2"><Lock size={14} /> This ticket is closed.</p>
            </div>
          )}
        </div>
      </div>
  );
}
