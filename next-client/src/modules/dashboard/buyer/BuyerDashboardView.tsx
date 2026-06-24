"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { api, getUploadUrl } from "@/lib/api/client";
import { useAuthStore } from "@/stores/authStore";
import {
  DashboardSidebar,
  type NavItem,
} from "@/components/layout/DashboardSidebar";
import { Button, Badge, Card } from "@/design-system";
import { COMBINED_STATUS_BADGE } from "@/lib/constants";
import type { Order, License, ServiceOrder, Template } from "@/types";
import { RefundRequestModal } from "./components/RefundRequestModal";
import type { Refund } from "./services/refunds.service";
import { checkRefundStatus } from "./services/refunds.service";
import { WishlistView } from "@/modules/wishlists/components/WishlistView";
import { NotificationList } from "@/modules/notifications/components/NotificationList";
import { TicketList } from "@/modules/tickets/components/TicketList";
import { ConversationList } from "@/modules/messages/components/ConversationList";
import { BuyerSettingsView } from "./components/BuyerSettingsView";
import { ServiceOrderChat } from "@/modules/services/components/ServiceOrderChat";
import { FollowingList } from "./components/FollowingList";
import {
  Package,
  FileText,
  MessageSquare,
  Wrench,
  LayoutDashboard,
  ShoppingBag,
  Key,
  Search,
  ExternalLink,
  Copy,
  Palette,
  FileDown,
  RefreshCcw,
  Heart,
  Users,
  Ticket,
  Settings,
  Receipt,
  DollarSign,
  Bell,
} from "lucide-react";

type View =
  | "overview"
  | "templates"
  | "orders"
  | "transactions"
  | "services"
  | "wishlist"
  | "following"
  | "notifications"
  | "tickets"
  | "messages"
  | "settings";

const getDeliveryLabel = (template: Template) => {
  const platform = template.platform;
  const deliveryType = template.deliveryType;
  if (platform === "webflow" || deliveryType === "clone_link")
    return "Clone to Webflow";
  if (platform === "framer" || deliveryType === "remix_link")
    return "Remix in Framer";
  if (platform === "wix")
    return template.templateFile ? "Download Files" : "Request Files";
  return "Access Template";
};

const getDeliveryIcon = (template: Template) => {
  if (template.platform === "webflow") return <Copy size={14} />;
  if (template.platform === "framer") return <Palette size={14} />;
  return <FileDown size={14} />;
};

const getAccessLabel = (template: Template) => {
  if (template.platform === "webflow") return "clones";
  if (template.platform === "framer") return "remixes";
  return "accesses";
};

const VALID_VIEWS: View[] = ['overview', 'templates', 'orders', 'transactions', 'services', 'wishlist', 'following', 'notifications', 'tickets', 'messages', 'settings'];

export function BuyerDashboardView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoading: authLoading } = useAuthStore();

  const getInitialView = (): View => {
    const tab = searchParams.get('tab') as View;
    return VALID_VIEWS.includes(tab) ? tab : 'overview';
  };

  const [activeView, setActiveView] = useState<View>(getInitialView);

  // Sync tab from URL on back/forward navigation
  useEffect(() => {
    const tab = searchParams.get('tab') as View;
    setActiveView(VALID_VIEWS.includes(tab) ? tab : 'overview');
  }, [searchParams]);

  const changeView = (view: View) => {
    setActiveView(view);
    const url = view === 'overview' ? '/dashboard/buyer' : `/dashboard/buyer?tab=${view}`;
    router.replace(url, { scroll: false });
  };
  const [orders, setOrders] = useState<Order[]>([]);
  const [licenses, setLicenses] = useState<License[]>([]);
  const [serviceOrders, setServiceOrders] = useState<ServiceOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [refundModalOpen, setRefundModalOpen] = useState(false);
  const [selectedServiceOrderId, setSelectedServiceOrderId] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [refundStatuses, setRefundStatuses] = useState<
    Record<string, Refund | null>
  >({});

  // Role guard: redirect creators/admins to their own dashboard
  useEffect(() => {
    if (!authLoading && user) {
      if (user.role === "creator") router.replace("/dashboard/creator");
      else if (user.role === "admin") router.replace("/dashboard/admin");
    }
  }, [authLoading, user, router]);

  useEffect(() => {
    (async () => {
      try {
        const [ordersRes, licensesRes, serviceOrdersRes] = await Promise.all([
          api.get("/orders/my-orders"),
          api.get("/downloads/licenses/my-licenses"),
          api.get("/services/orders/my-orders"),
        ]);
        const fetchedOrders: Order[] = ordersRes.data.data ?? [];
        setOrders(fetchedOrders);
        setLicenses(licensesRes.data.data ?? []);
        setServiceOrders(serviceOrdersRes.data.data ?? []);

        // Check refund status for paid orders
        const refundChecks: Record<string, Refund | null> = {};
        await Promise.all(
          fetchedOrders
            .filter((o) => o.status === "paid")
            .map(async (o) => {
              refundChecks[o._id] = await checkRefundStatus(o._id);
            }),
        );
        setRefundStatuses(refundChecks);
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleAccess = async (license: License) => {
    const template = license.templateId;
    const platform = template.platform;
    const deliveryUrl = template.deliveryUrl;

    if ((platform === "webflow" || platform === "framer") && deliveryUrl) {
      try {
        await api.post("/downloads/token", { templateId: template._id });
      } catch (error) {
        console.error("Failed to record download:", error);
      }
      window.open(deliveryUrl, "_blank");
      return;
    }

    try {
      const { data } = await api.post("/downloads/token", {
        templateId: template._id,
      });
      window.location.href = data.data.downloadUrl;
    } catch (error) {
      console.error("Access failed:", error);
      alert("Failed to access template. Please try again.");
    }
  };

  const activeServiceOrders = serviceOrders.filter((o) =>
    [
      "requested",
      "accepted",
      "in_progress",
      "revision_requested",
      "delivered",
    ].includes(o.status),
  ).length;

  const totalSpent = orders.reduce(
    (sum, o) => sum + (o.status === "paid" ? o.total : 0),
    0,
  );

  const navItems: NavItem[] = [
    {
      label: "Overview",
      icon: LayoutDashboard,
      onClick: () => changeView("overview"),
      isActive: activeView === "overview",
      section: "main",
    },
    {
      label: "Purchased Items",
      icon: FileText,
      onClick: () => changeView("templates"),
      isActive: activeView === "templates",
      section: "Library",
    },
    {
      label: "Order History",
      icon: ShoppingBag,
      onClick: () => changeView("orders"),
      isActive: activeView === "orders",
      section: "Library",
    },
    {
      label: "Transactions",
      icon: Receipt,
      onClick: () => changeView("transactions"),
      isActive: activeView === "transactions",
      section: "Library",
    },
    {
      label: "Wishlist",
      icon: Heart,
      onClick: () => changeView("wishlist"),
      isActive: activeView === "wishlist",
      section: "Library",
    },
    {
      label: "Following",
      icon: Users,
      onClick: () => changeView("following"),
      isActive: activeView === "following",
      section: "Library",
    },
    {
      label: "Service Orders",
      icon: Wrench,
      onClick: () => changeView("services"),
      isActive: activeView === "services",
      badge: activeServiceOrders,
      section: "Services",
    },
    {
      label: "Notifications",
      icon: Bell,
      onClick: () => changeView("notifications"),
      isActive: activeView === "notifications",
      section: "Support",
    },
    {
      label: "Support Tickets",
      icon: Ticket,
      onClick: () => changeView("tickets"),
      isActive: activeView === "tickets",
      section: "Support",
    },
    {
      label: "Messages",
      icon: MessageSquare,
      onClick: () => changeView("messages"),
      isActive: activeView === "messages",
      section: "Support",
    },
    {
      label: "Settings",
      icon: Settings,
      onClick: () => changeView("settings"),
      isActive: activeView === "settings",
      section: "Support",
    },
  ];

  const statusBadge = (status: string) =>
    COMBINED_STATUS_BADGE[status] || "neutral";

  const filteredLicenses = licenses.filter(
    (l) =>
      !searchQuery ||
      l.templateId.title.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-primary-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-neutral-500 text-sm">Loading dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <DashboardSidebar
      title="My Dashboard"
      subtitle="Your templates & orders"
      navItems={navItems}
      headerActions={
        <Link href="/templates">
          <Button
            size="sm"
            variant="outline"
            leftIcon={<ShoppingBag size={14} />}
          >
            Shop Templates
          </Button>
        </Link>
      }
    >
      {/* Overview */}
      {activeView === "overview" && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              onClick={() => changeView("templates")}
              className="bg-white border border-neutral-200 rounded-xl p-5 text-left hover:border-primary-200 hover:shadow-sm transition-all"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-neutral-500">
                  Purchased
                </span>
                <div className="w-9 h-9 bg-primary-50 rounded-lg flex items-center justify-center">
                  <FileText size={18} className="text-primary-500" />
                </div>
              </div>
              <div className="text-2xl font-bold text-neutral-900">
                {licenses.length}
              </div>
              <p className="text-xs text-neutral-400 mt-1">Items in library</p>
            </button>
            <button
              onClick={() => changeView("templates")}
              className="bg-white border border-neutral-200 rounded-xl p-5 text-left hover:border-green-200 hover:shadow-sm transition-all"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-neutral-500">
                  Downloads
                </span>
                <div className="w-9 h-9 bg-green-50 rounded-lg flex items-center justify-center">
                  <FileDown size={18} className="text-green-600" />
                </div>
              </div>
              <div className="text-2xl font-bold text-neutral-900">
                {licenses.reduce((sum, l) => sum + l.downloadCount, 0)}
              </div>
              <p className="text-xs text-neutral-400 mt-1">
                Total downloads used
              </p>
            </button>
            <button
              onClick={() => changeView("orders")}
              className="bg-white border border-neutral-200 rounded-xl p-5 text-left hover:border-blue-200 hover:shadow-sm transition-all"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-neutral-500">
                  Orders
                </span>
                <div className="w-9 h-9 bg-blue-50 rounded-lg flex items-center justify-center">
                  <ShoppingBag size={18} className="text-blue-600" />
                </div>
              </div>
              <div className="text-2xl font-bold text-neutral-900">
                {orders.length}
              </div>
              <p className="text-xs text-neutral-400 mt-1">
                ${totalSpent} total spent
              </p>
            </button>
            <button
              onClick={() => changeView("services")}
              className="bg-white border border-neutral-200 rounded-xl p-5 text-left hover:border-amber-200 hover:shadow-sm transition-all"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium text-neutral-500">
                  Active Services
                </span>
                <div className="w-9 h-9 bg-amber-50 rounded-lg flex items-center justify-center">
                  <Wrench size={18} className="text-amber-600" />
                </div>
              </div>
              <div className="text-2xl font-bold text-neutral-900">
                {activeServiceOrders}
              </div>
              <p className="text-xs text-neutral-400 mt-1">In progress</p>
            </button>
          </div>

          {/* Purchased Templates */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-neutral-900">
                Purchased Templates
              </h3>
              {licenses.length > 0 && (
                <button
                  onClick={() => changeView("templates")}
                  className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                >
                  View all
                </button>
              )}
            </div>
            {licenses.length === 0 ? (
              <div className="bg-white border border-neutral-200 rounded-xl p-12 text-center">
                <Package size={48} className="text-neutral-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-neutral-700 mb-1">
                  No purchases yet
                </h3>
                <p className="text-sm text-neutral-500 mb-6">
                  Templates you purchase will appear here
                </p>
                <Link href="/templates">
                  <Button size="sm">Shop Templates</Button>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                {licenses.slice(0, 6).map((license) => (
                  <Card key={license._id} hover={false} className="!rounded-xl">
                    <Card.Image
                      src={getUploadUrl(
                        `images/${license.templateId.thumbnail}`,
                      )}
                      alt={license.templateId.title}
                      badge={
                        <Badge variant="success" size="sm">
                          {license.templateId.platform === "webflow"
                            ? "Webflow"
                            : license.templateId.platform === "framer"
                              ? "Framer"
                              : "Wix"}
                        </Badge>
                      }
                    />
                    <Card.Content className="!p-4">
                      <h4 className="font-semibold text-neutral-900 truncate mb-1">
                        {license.templateId.title}
                      </h4>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-xs text-neutral-400">
                          Purchased{" "}
                          {new Date(license.createdAt).toLocaleDateString()}
                        </span>
                        <span className="text-xs font-medium text-neutral-600">
                          {license.downloadCount}/{license.maxDownloads}{" "}
                          {getAccessLabel(license.templateId)}
                        </span>
                      </div>
                      <div className="w-full bg-neutral-100 rounded-full h-1 mb-3">
                        <div
                          className="bg-primary-500 h-1 rounded-full transition-all"
                          style={{
                            width: `${Math.min((license.downloadCount / license.maxDownloads) * 100, 100)}%`,
                          }}
                        />
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="w-full"
                        leftIcon={getDeliveryIcon(license.templateId)}
                        onClick={() => handleAccess(license)}
                        disabled={license.downloadCount >= license.maxDownloads}
                      >
                        {getDeliveryLabel(license.templateId)}
                      </Button>
                    </Card.Content>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Recent Service Orders */}
          {serviceOrders.length > 0 && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-neutral-900">
                  Service Orders
                </h3>
                <button
                  onClick={() => changeView("services")}
                  className="text-sm text-primary-600 hover:text-primary-700 font-medium"
                >
                  View all
                </button>
              </div>
              <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
                {serviceOrders.slice(0, 5).map((order, idx) => {
                  const creator =
                    typeof order.creatorId === "object"
                      ? order.creatorId
                      : null;
                  return (
                    <Link
                      key={order._id}
                      href={`/service-orders/${order._id}`}
                      className={`flex items-center justify-between p-4 hover:bg-neutral-50 transition-colors ${idx > 0 ? "border-t border-neutral-100" : ""}`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 bg-neutral-100 rounded-lg flex items-center justify-center shrink-0">
                          <Wrench size={18} className="text-neutral-400" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-neutral-900 truncate">
                            {order.packageName}
                          </p>
                          <p className="text-xs text-neutral-500">
                            {creator?.name || "Creator"}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <Badge size="sm" variant={statusBadge(order.status)}>
                          {order.status.replace(/_/g, " ")}
                        </Badge>
                        <span className="text-sm font-semibold text-neutral-900">
                          ${order.price}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* My Templates */}
      {activeView === "templates" && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-xl font-display font-bold text-neutral-900">
              Purchased Items
            </h2>
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400"
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search templates..."
                className="pl-9 pr-4 py-2 text-sm border border-neutral-200 rounded-lg bg-white focus:border-primary-500 focus:ring-1 focus:ring-primary-500 focus:outline-none w-full sm:w-64"
              />
            </div>
          </div>

          {filteredLicenses.length === 0 ? (
            <div className="bg-white border border-neutral-200 rounded-xl p-12 text-center">
              <Package size={48} className="text-neutral-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-neutral-700 mb-1">
                {licenses.length === 0
                  ? "No purchases yet"
                  : "No results found"}
              </h3>
              <p className="text-sm text-neutral-500 mb-6">
                {licenses.length === 0
                  ? "Templates you purchase will appear here"
                  : "Try adjusting your search"}
              </p>
              {licenses.length === 0 && (
                <Link href="/templates">
                  <Button>Shop Templates</Button>
                </Link>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {filteredLicenses.map((license) => (
                <Card key={license._id} hover={false} className="!rounded-xl">
                  <Card.Image
                    src={getUploadUrl(`images/${license.templateId.thumbnail}`)}
                    alt={license.templateId.title}
                    badge={
                      <Badge variant="success" size="sm">
                        {license.templateId.platform === "webflow"
                          ? "Webflow"
                          : license.templateId.platform === "framer"
                            ? "Framer"
                            : "Wix"}
                      </Badge>
                    }
                  />
                  <Card.Content className="!p-4">
                    <h4 className="font-semibold text-neutral-900 truncate mb-1">
                      {license.templateId.title}
                    </h4>
                    <div className="flex items-center gap-2 text-xs text-neutral-500 mb-3">
                      <Key size={12} />
                      <span className="font-mono">
                        {license.licenseKey.slice(0, 16)}...
                      </span>
                    </div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm text-neutral-600">
                        {getAccessLabel(license.templateId)}:{" "}
                        {license.downloadCount}/{license.maxDownloads}
                      </span>
                      <span className="text-xs text-neutral-400">
                        {new Date(license.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="w-full bg-neutral-100 rounded-full h-1.5 mb-3">
                      <div
                        className="bg-primary-500 h-1.5 rounded-full transition-all"
                        style={{
                          width: `${Math.min((license.downloadCount / license.maxDownloads) * 100, 100)}%`,
                        }}
                      />
                    </div>
                    <Button
                      size="sm"
                      className="w-full"
                      leftIcon={getDeliveryIcon(license.templateId)}
                      onClick={() => handleAccess(license)}
                      disabled={license.downloadCount >= license.maxDownloads}
                    >
                      {license.downloadCount >= license.maxDownloads
                        ? "Limit Reached"
                        : getDeliveryLabel(license.templateId)}
                    </Button>
                  </Card.Content>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Purchase History */}
      {activeView === "orders" && (
        <div className="space-y-6">
          <h2 className="text-xl font-display font-bold text-neutral-900">
            Order History
          </h2>
          {orders.length === 0 ? (
            <div className="bg-white border border-neutral-200 rounded-xl p-12 text-center">
              <ShoppingBag
                size={48}
                className="text-neutral-300 mx-auto mb-4"
              />
              <h3 className="text-lg font-semibold text-neutral-700 mb-1">
                No purchases yet
              </h3>
              <p className="text-sm text-neutral-500 mb-6">
                Your purchase history will appear here
              </p>
              <Link href="/templates">
                <Button size="sm">Browse Templates</Button>
              </Link>
            </div>
          ) : (
            <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
              {orders.map((order, idx) => {
                const refund = refundStatuses[order._id];
                const purchasedAt = (order as any).paidAt || order.createdAt;
                const isWithin14Days =
                  new Date().getTime() - new Date(purchasedAt).getTime() <
                  14 * 24 * 60 * 60 * 1000;
                const canRequestRefund =
                  order.status === "paid" && !refund && isWithin14Days;

                return (
                  <div
                    key={order._id}
                    className={`p-4 ${idx > 0 ? "border-t border-neutral-100" : ""}`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 bg-neutral-100 rounded-lg flex items-center justify-center shrink-0">
                          <ShoppingBag size={18} className="text-neutral-400" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-neutral-900">
                            {(order.items ?? []).length} item
                            {(order.items ?? []).length > 1 ? "s" : ""}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-xs text-neutral-500 font-mono">
                              {order.orderNumber}
                            </span>
                            <span className="text-xs text-neutral-400">
                              {new Date(order.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <Badge size="sm" variant={statusBadge(order.status)}>
                          {order.status}
                        </Badge>
                        {refund && (
                          <Badge
                            size="sm"
                            variant={
                              refund.status === "processed"
                                ? "success"
                                : refund.status === "rejected"
                                  ? "error"
                                  : "warning"
                            }
                          >
                            Refund:{" "}
                            {refund.status === "processed"
                              ? "Approved"
                              : refund.status === "requested"
                                ? "Pending"
                                : refund.status === "rejected"
                                  ? "Rejected"
                                  : refund.status}
                          </Badge>
                        )}
                        {order.status === "refunded" || (refund && refund.status === "processed") ? (
                          <div className="text-right">
                            <span className="text-sm text-neutral-400 line-through">
                              ${Number(order.total).toFixed(2)}
                            </span>
                            <span className="text-xs text-success ml-1.5 font-medium">
                              Refunded
                            </span>
                          </div>
                        ) : (
                          <span className="text-sm font-semibold text-neutral-900">
                            ${Number(order.total).toFixed(2)}
                          </span>
                        )}
                      </div>
                    </div>
                    {(order.items ?? []).length > 0 && (
                      <div className="mt-2 ml-[52px]">
                        <div className="flex flex-wrap gap-1.5">
                          {(order.items ?? []).map((item, i) => (
                            <span
                              key={i}
                              className="text-xs bg-neutral-100 text-neutral-600 px-2 py-0.5 rounded"
                            >
                              {item.title}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    {canRequestRefund && (
                      <div className="mt-3 ml-[52px]">
                        <Button
                          size="sm"
                          variant="ghost"
                          leftIcon={<RefreshCcw size={14} />}
                          onClick={() => {
                            setSelectedOrder(order);
                            setRefundModalOpen(true);
                          }}
                        >
                          Request Refund
                        </Button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Refund Request Modal */}
          <RefundRequestModal
            isOpen={refundModalOpen}
            onClose={() => {
              setRefundModalOpen(false);
              setSelectedOrder(null);
            }}
            order={selectedOrder}
            onSuccess={() => {
              // Refresh refund statuses after successful request
              if (selectedOrder) {
                setRefundStatuses((prev) => ({
                  ...prev,
                  [selectedOrder._id]: {
                    _id: "temp",
                    orderId: selectedOrder._id,
                    amount: selectedOrder.total,
                    reason: "",
                    status: "requested",
                    buyerId: "",
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString(),
                  },
                }));
              }
            }}
          />
        </div>
      )}

      {/* Transactions */}
      {activeView === "transactions" && (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-display font-bold text-neutral-900">
              Transaction History
            </h2>
            <p className="text-sm text-neutral-500 mt-1">
              All your payments and refunds
            </p>
          </div>

          {orders.length === 0 ? (
            <div className="bg-white border border-neutral-200 rounded-xl p-12 text-center">
              <Receipt size={48} className="text-neutral-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-neutral-700 mb-1">
                No transactions yet
              </h3>
              <p className="text-sm text-neutral-500">
                Your payment history will appear here once you make a purchase.
              </p>
            </div>
          ) : (
            <>
              {/* Summary cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white border border-neutral-200 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <DollarSign size={16} className="text-success" />
                    <span className="text-sm text-neutral-500">Total Spent</span>
                  </div>
                  <p className="text-xl font-bold text-neutral-900">
                    ${orders.filter(o => o.status === "paid").reduce((s, o) => s + o.total, 0).toFixed(2)}
                  </p>
                </div>
                <div className="bg-white border border-neutral-200 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <RefreshCcw size={16} className="text-info" />
                    <span className="text-sm text-neutral-500">Refunded</span>
                  </div>
                  <p className="text-xl font-bold text-neutral-900">
                    ${orders.filter(o => o.status === "refunded").reduce((s, o) => s + o.total, 0).toFixed(2)}
                  </p>
                </div>
                <div className="bg-white border border-neutral-200 rounded-xl p-4">
                  <div className="flex items-center gap-2 mb-1">
                    <ShoppingBag size={16} className="text-primary-500" />
                    <span className="text-sm text-neutral-500">Total Orders</span>
                  </div>
                  <p className="text-xl font-bold text-neutral-900">{orders.length}</p>
                </div>
              </div>

              {/* Transaction table */}
              <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-neutral-50 border-b border-neutral-200">
                      <tr>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Order</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Items</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Date</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Payment</th>
                        <th className="text-right px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Amount</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-neutral-500 uppercase tracking-wider">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {orders.map((order) => {
                        const refund = refundStatuses[order._id];
                        const isRefunded = order.status === "refunded" || (refund && refund.status === "processed");
                        return (
                          <tr key={order._id} className="hover:bg-neutral-50">
                            <td className="px-4 py-3">
                              <span className="text-sm font-mono text-neutral-700">{order.orderNumber}</span>
                            </td>
                            <td className="px-4 py-3">
                              {(order.items ?? []).map((item, i) => (
                                <p key={i} className="text-sm text-neutral-700">{item.title}</p>
                              ))}
                            </td>
                            <td className="px-4 py-3">
                              <span className="text-sm text-neutral-500">
                                {new Date(order.paidAt || order.createdAt).toLocaleDateString()}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <span className="text-sm text-neutral-500 capitalize">
                                {order.paymentMethod === "mock" ? "Demo" : order.paymentMethod || "—"}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-right">
                              {isRefunded ? (
                                <div>
                                  <span className="text-sm text-neutral-400 line-through">${Number(order.total).toFixed(2)}</span>
                                  <p className="text-xs text-success font-medium">Refunded</p>
                                </div>
                              ) : (
                                <span className="text-sm font-semibold text-neutral-900">${Number(order.total).toFixed(2)}</span>
                              )}
                            </td>
                            <td className="px-4 py-3">
                              <Badge size="sm" variant={statusBadge(order.status)}>
                                {order.status}
                              </Badge>
                              {refund && refund.status === "requested" && (
                                <Badge size="sm" variant="warning" className="ml-1">
                                  Refund Pending
                                </Badge>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {/* Service Orders */}
      {activeView === "services" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-display font-bold text-neutral-900">
              Service Orders
            </h2>
            <Link href="/services">
              <Button size="sm" variant="outline">Browse Services</Button>
            </Link>
          </div>

          <div className="flex border border-neutral-200 rounded-xl bg-white overflow-hidden" style={{ height: "calc(100vh - 220px)", minHeight: "500px" }}>
            {/* Left: Order List */}
            <div className={`${selectedServiceOrderId ? "hidden md:flex" : "flex"} flex-col w-full md:w-[340px] border-r border-neutral-200 shrink-0 overflow-hidden`}>
              <div className="flex-1 overflow-y-auto">
                {serviceOrders.length === 0 ? (
                  <div className="p-8 text-center">
                    <Wrench size={32} className="text-neutral-300 mx-auto mb-2" />
                    <p className="text-sm text-neutral-500 mb-3">No service orders</p>
                    <Link href="/services"><Button size="sm" variant="outline">Browse Services</Button></Link>
                  </div>
                ) : (
                  serviceOrders.map((order, idx) => {
                    const creator = typeof order.creatorId === "object" ? order.creatorId : null;
                    const isSelected = selectedServiceOrderId === order._id;
                    return (
                      <div
                        key={order._id}
                        onClick={() => setSelectedServiceOrderId(order._id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => { if (e.key === "Enter") setSelectedServiceOrderId(order._id); }}
                        className={`w-full text-left p-3 hover:bg-neutral-50 transition-colors cursor-pointer ${
                          idx > 0 ? "border-t border-neutral-100" : ""
                        } ${isSelected ? "bg-primary-50" : ""}`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 mb-0.5">
                              <p className="text-sm font-semibold text-neutral-900 truncate">{order.packageName}</p>
                              {order.isGenericRequest && <Badge size="sm" variant="warning">Custom</Badge>}
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-neutral-500">{creator?.name || "Creator"}</span>
                              <Badge size="sm" variant={statusBadge(order.status)}>{order.status.replace(/_/g, " ")}</Badge>
                            </div>
                          </div>
                          <span className="text-sm font-semibold text-neutral-700 shrink-0">${order.price}</span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right: Order Detail */}
            <div className={`${selectedServiceOrderId ? "flex" : "hidden md:flex"} flex-col flex-1 min-w-0 overflow-hidden`}>
              {selectedServiceOrderId ? (
                <ServiceOrderChat orderId={selectedServiceOrderId} embedded onBack={() => setSelectedServiceOrderId(null)} />
              ) : (
                <div className="flex-1 flex items-center justify-center text-center p-8">
                  <div>
                    <Wrench size={48} className="text-neutral-200 mx-auto mb-3" />
                    <h3 className="text-lg font-semibold text-neutral-500 mb-1">Select an order</h3>
                    <p className="text-sm text-neutral-400">Choose a service order to view details and chat</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Wishlist */}
      {activeView === "wishlist" && <WishlistView />}

      {/* Following */}
      {activeView === "following" && <FollowingList />}

      {/* Notifications */}
      {activeView === "notifications" && <NotificationList embedded />}

      {/* Support Tickets */}
      {activeView === "tickets" && <TicketList embedded />}

      {/* Messages */}
      {activeView === "messages" && <ConversationList embedded />}

      {/* Settings */}
      {activeView === "settings" && <BuyerSettingsView />}
    </DashboardSidebar>
  );
}
