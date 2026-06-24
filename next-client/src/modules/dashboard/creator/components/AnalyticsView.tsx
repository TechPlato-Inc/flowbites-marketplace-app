"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, getUploadUrl } from "@/lib/api/client";
import { Badge } from "@/design-system";
import {
  Eye,
  ShoppingCart,
  DollarSign,
  TrendingUp,
  Wrench,
  BarChart3,
  ArrowUpRight,
  Loader2,
  RefreshCw,
} from "lucide-react";

type Period = "today" | "thisMonth" | "allTime";

interface TemplateStat {
  templateId: string;
  title: string;
  thumbnail: string;
  slug: string;
  views: number;
  today: { sales: number; revenue: number };
  thisMonth: { sales: number; revenue: number };
  allTime: { sales: number; revenue: number };
}

interface ServiceStat {
  serviceId: string;
  name: string;
  today: { orders: number; revenue: number };
  thisMonth: { orders: number; revenue: number };
  allTime: { orders: number; revenue: number };
}

interface Analytics {
  templates: TemplateStat[];
  services: ServiceStat[];
}

const PERIOD_LABELS: Record<Period, string> = {
  today: "Today",
  thisMonth: "This Month",
  allTime: "All Time",
};

function fmt(n: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(n);
}

function num(n: number) {
  return n.toLocaleString();
}

export function AnalyticsView() {
  const [period, setPeriod] = useState<Period>("allTime");
  const [data, setData] = useState<Analytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError("");
      const { data: res } = await api.get("/earnings/analytics");
      setData(res.data);
    } catch {
      setError("Failed to load analytics");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[40vh] flex items-center justify-center">
        <Loader2 size={32} className="text-primary-500 animate-spin" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="bg-error-light border border-error/20 rounded-xl p-8 text-center">
        <p className="text-neutral-600 mb-4">{error || "No data"}</p>
        <button
          onClick={fetchAnalytics}
          className="flex items-center gap-2 mx-auto text-sm text-primary-600 hover:text-primary-700"
        >
          <RefreshCw size={14} /> Retry
        </button>
      </div>
    );
  }

  // Compute summary for selected period
  const totalViews = data.templates.reduce((s, t) => s + t.views, 0);
  const totalSales = data.templates.reduce(
    (s, t) => s + t[period].sales,
    0,
  );
  const templateRevenue = data.templates.reduce(
    (s, t) => s + t[period].revenue,
    0,
  );
  const serviceOrders = data.services.reduce(
    (s, sv) => s + sv[period].orders,
    0,
  );
  const serviceRevenue = data.services.reduce(
    (s, sv) => s + sv[period].revenue,
    0,
  );
  const totalRevenue = templateRevenue + serviceRevenue;
  const convRate =
    totalViews > 0 ? ((totalSales / totalViews) * 100).toFixed(1) : "0.0";

  const sortedTemplates = [...data.templates].sort(
    (a, b) => b[period].revenue - a[period].revenue,
  );
  const sortedServices = [...data.services].sort(
    (a, b) => b[period].revenue - a[period].revenue,
  );

  return (
    <div className="space-y-8">
      {/* Header + Period Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-neutral-900">Analytics</h2>
          <p className="text-sm text-neutral-500 mt-0.5">
            Track your performance across templates and services
          </p>
        </div>

        {/* Period pills */}
        <div className="flex gap-1 bg-neutral-100 p-1 rounded-lg self-start sm:self-auto">
          {(["today", "thisMonth", "allTime"] as Period[]).map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-all ${
                period === p
                  ? "bg-white text-neutral-900 shadow-sm"
                  : "text-neutral-500 hover:text-neutral-700"
              }`}
            >
              {PERIOD_LABELS[p]}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-neutral-200 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-neutral-500 uppercase tracking-wide">
              Impressions
            </span>
            <div className="w-8 h-8 bg-purple-50 rounded-lg flex items-center justify-center">
              <Eye size={15} className="text-purple-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-neutral-900">{num(totalViews)}</p>
          <p className="text-xs text-neutral-400 mt-1">Template page views</p>
        </div>

        <div className="bg-white border border-neutral-200 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-neutral-500 uppercase tracking-wide">
              Template Sales
            </span>
            <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center justify-center">
              <ShoppingCart size={15} className="text-primary-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-neutral-900">{num(totalSales)}</p>
          <p className="text-xs text-neutral-400 mt-1">{PERIOD_LABELS[period]}</p>
        </div>

        <div className="bg-white border border-neutral-200 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-neutral-500 uppercase tracking-wide">
              Service Orders
            </span>
            <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center">
              <Wrench size={15} className="text-amber-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-neutral-900">{num(serviceOrders)}</p>
          <p className="text-xs text-neutral-400 mt-1">{PERIOD_LABELS[period]}</p>
        </div>

        <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl p-4 text-white">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-emerald-100 uppercase tracking-wide">
              Total Revenue
            </span>
            <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
              <DollarSign size={15} className="text-white" />
            </div>
          </div>
          <p className="text-2xl font-bold">{fmt(totalRevenue)}</p>
          <p className="text-xs text-emerald-100 mt-1">{PERIOD_LABELS[period]}</p>
        </div>
      </div>

      {/* Conversion Rate Banner */}
      {period === "allTime" && totalViews > 0 && (
        <div className="bg-primary-50 border border-primary-100 rounded-xl px-5 py-3 flex items-center gap-3">
          <TrendingUp size={18} className="text-primary-500 shrink-0" />
          <p className="text-sm text-primary-700">
            <span className="font-semibold">{convRate}% conversion rate</span>
            {" — "}
            {num(totalSales)} sales from {num(totalViews)} impressions
          </p>
        </div>
      )}

      {/* ── Template Analytics ── */}
      <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-100">
          <div className="flex items-center gap-2">
            <BarChart3 size={18} className="text-neutral-500" />
            <h3 className="font-semibold text-neutral-900">Template Performance</h3>
            <Badge variant="neutral" size="sm">{data.templates.length}</Badge>
          </div>
          <span className="text-xs text-neutral-400">{PERIOD_LABELS[period]}</span>
        </div>

        {sortedTemplates.length === 0 ? (
          <div className="p-10 text-center">
            <BarChart3 size={40} className="text-neutral-200 mx-auto mb-3" />
            <p className="text-sm text-neutral-500">No templates yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-neutral-50 border-b border-neutral-100">
                <tr>
                  <th className="text-left text-xs font-medium text-neutral-400 uppercase px-5 py-3">
                    Template
                  </th>
                  <th className="text-right text-xs font-medium text-neutral-400 uppercase px-4 py-3">
                    Impressions
                  </th>
                  <th className="text-right text-xs font-medium text-neutral-400 uppercase px-4 py-3">
                    Sales
                  </th>
                  <th className="text-right text-xs font-medium text-neutral-400 uppercase px-4 py-3">
                    Conv %
                  </th>
                  <th className="text-right text-xs font-medium text-neutral-400 uppercase px-5 py-3">
                    Revenue
                  </th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {sortedTemplates.map((t, idx) => {
                  const sales = t[period].sales;
                  const revenue = t[period].revenue;
                  const conv =
                    t.views > 0
                      ? ((sales / t.views) * 100).toFixed(1)
                      : "—";
                  return (
                    <tr
                      key={t.templateId}
                      className={`hover:bg-neutral-50 transition-colors ${idx > 0 ? "border-t border-neutral-100" : ""}`}
                    >
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-8 bg-neutral-100 rounded overflow-hidden shrink-0">
                            {t.thumbnail ? (
                              <img
                                src={getUploadUrl(`images/${t.thumbnail}`)}
                                alt=""
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full bg-neutral-200" />
                            )}
                          </div>
                          <span className="text-sm font-medium text-neutral-900 truncate max-w-[200px]">
                            {t.title}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="text-sm text-neutral-700 flex items-center justify-end gap-1">
                          <Eye size={13} className="text-neutral-400" />
                          {num(t.views)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span className="text-sm text-neutral-700">
                          {num(sales)}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <span
                          className={`text-sm font-medium ${Number(conv) > 5 ? "text-success" : "text-neutral-500"}`}
                        >
                          {conv !== "—" ? `${conv}%` : "—"}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <span className="text-sm font-semibold text-neutral-900">
                          {fmt(revenue)}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          href={`/templates/${t.slug}`}
                          target="_blank"
                          className="text-primary-500 hover:text-primary-700 transition-colors"
                        >
                          <ArrowUpRight size={16} />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              {/* Footer totals */}
              <tfoot className="bg-neutral-50 border-t border-neutral-200">
                <tr>
                  <td className="px-5 py-3 text-sm font-semibold text-neutral-700">
                    Total
                  </td>
                  <td className="px-4 py-3 text-right text-sm font-semibold text-neutral-700">
                    {num(totalViews)}
                  </td>
                  <td className="px-4 py-3 text-right text-sm font-semibold text-neutral-700">
                    {num(totalSales)}
                  </td>
                  <td className="px-4 py-3 text-right text-sm font-semibold text-neutral-700">
                    {convRate}%
                  </td>
                  <td className="px-5 py-3 text-right text-sm font-semibold text-success">
                    {fmt(templateRevenue)}
                  </td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      {/* ── Service Analytics ── */}
      <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-100">
          <div className="flex items-center gap-2">
            <Wrench size={18} className="text-neutral-500" />
            <h3 className="font-semibold text-neutral-900">Service Performance</h3>
            <Badge variant="neutral" size="sm">{data.services.length}</Badge>
          </div>
          <span className="text-xs text-neutral-400">{PERIOD_LABELS[period]}</span>
        </div>

        {sortedServices.length === 0 ? (
          <div className="p-10 text-center">
            <Wrench size={40} className="text-neutral-200 mx-auto mb-3" />
            <p className="text-sm text-neutral-500">No completed service orders yet</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-neutral-50 border-b border-neutral-100">
                <tr>
                  <th className="text-left text-xs font-medium text-neutral-400 uppercase px-5 py-3">
                    Service
                  </th>
                  <th className="text-right text-xs font-medium text-neutral-400 uppercase px-4 py-3">
                    Orders
                  </th>
                  <th className="text-right text-xs font-medium text-neutral-400 uppercase px-5 py-3">
                    Revenue
                  </th>
                </tr>
              </thead>
              <tbody>
                {sortedServices.map((sv, idx) => (
                  <tr
                    key={sv.serviceId}
                    className={`hover:bg-neutral-50 transition-colors ${idx > 0 ? "border-t border-neutral-100" : ""}`}
                  >
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-amber-50 rounded-lg flex items-center justify-center shrink-0">
                          <Wrench size={15} className="text-amber-500" />
                        </div>
                        <span className="text-sm font-medium text-neutral-900">
                          {sv.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <span className="text-sm text-neutral-700">
                        {num(sv[period].orders)}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <span className="text-sm font-semibold text-neutral-900">
                        {fmt(sv[period].revenue)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-neutral-50 border-t border-neutral-200">
                <tr>
                  <td className="px-5 py-3 text-sm font-semibold text-neutral-700">
                    Total
                  </td>
                  <td className="px-4 py-3 text-right text-sm font-semibold text-neutral-700">
                    {num(serviceOrders)}
                  </td>
                  <td className="px-5 py-3 text-right text-sm font-semibold text-success">
                    {fmt(serviceRevenue)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
