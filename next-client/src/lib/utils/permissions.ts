import type { User } from "@/types";

export const PERMISSIONS = {
  VIEW_DASHBOARD: "view_dashboard",
  MANAGE_OPERATIONS: "manage_operations",
  MANAGE_USERS: "manage_users",
  MODERATE_TEMPLATES: "moderate_templates",
  MANAGE_TEMPLATE_ORDERS: "manage_template_orders",
  MANAGE_SERVICE_ORDERS: "manage_service_orders",
  RESOLVE_DISPUTES: "resolve_disputes",
  MANAGE_REFUNDS: "manage_refunds",
  MODERATE_REVIEWS: "moderate_reviews",
  MANAGE_COUPONS: "manage_coupons",
  MANAGE_TICKETS: "manage_tickets",
  MANAGE_REPORTS: "manage_reports",
  MANAGE_WITHDRAWALS: "manage_withdrawals",
  MANAGE_TEMPLATES: "manage_templates",
  MANAGE_CREATORS: "manage_creators",
  MANAGE_BLOG: "manage_blog",
  MANAGE_UI_SHOTS: "manage_ui_shots",
  MANAGE_CAREERS: "manage_careers",
  VIEW_NOTIFICATIONS: "view_notifications",
  VIEW_MESSAGES: "view_messages",
  MANAGE_APP_CONFIG: "manage_app_config",
} as const;

export type Permission = (typeof PERMISSIONS)[keyof typeof PERMISSIONS];

export const PERMISSION_LABELS: Record<string, string> = {
  [PERMISSIONS.VIEW_DASHBOARD]: "View Dashboard",
  [PERMISSIONS.MANAGE_OPERATIONS]: "Manage Operations",
  [PERMISSIONS.MANAGE_USERS]: "Manage Users",
  [PERMISSIONS.MODERATE_TEMPLATES]: "Moderate Templates",
  [PERMISSIONS.MANAGE_TEMPLATE_ORDERS]: "Manage Template Orders",
  [PERMISSIONS.MANAGE_SERVICE_ORDERS]: "Manage Service Orders",
  [PERMISSIONS.RESOLVE_DISPUTES]: "Resolve Disputes",
  [PERMISSIONS.MANAGE_REFUNDS]: "Manage Refunds",
  [PERMISSIONS.MODERATE_REVIEWS]: "Moderate Reviews",
  [PERMISSIONS.MANAGE_COUPONS]: "Manage Coupons",
  [PERMISSIONS.MANAGE_TICKETS]: "Manage Tickets",
  [PERMISSIONS.MANAGE_REPORTS]: "Manage Reports",
  [PERMISSIONS.MANAGE_WITHDRAWALS]: "Manage Withdrawals",
  [PERMISSIONS.MANAGE_TEMPLATES]: "Manage Templates",
  [PERMISSIONS.MANAGE_CREATORS]: "Manage Creators",
  [PERMISSIONS.MANAGE_BLOG]: "Manage Blog",
  [PERMISSIONS.MANAGE_UI_SHOTS]: "Manage UI Shots",
  [PERMISSIONS.MANAGE_CAREERS]: "Manage Careers",
  [PERMISSIONS.VIEW_NOTIFICATIONS]: "View Notifications",
  [PERMISSIONS.VIEW_MESSAGES]: "View Messages",
  [PERMISSIONS.MANAGE_APP_CONFIG]: "Manage App Config",
};

export const PERMISSION_GROUPS: Record<string, string[]> = {
  Main: [
    PERMISSIONS.VIEW_DASHBOARD,
    PERMISSIONS.MANAGE_OPERATIONS,
    PERMISSIONS.MANAGE_USERS,
  ],
  Moderation: [
    PERMISSIONS.MODERATE_TEMPLATES,
    PERMISSIONS.MANAGE_TEMPLATE_ORDERS,
    PERMISSIONS.MANAGE_SERVICE_ORDERS,
    PERMISSIONS.RESOLVE_DISPUTES,
    PERMISSIONS.MANAGE_REFUNDS,
    PERMISSIONS.MODERATE_REVIEWS,
    PERMISSIONS.MANAGE_COUPONS,
    PERMISSIONS.MANAGE_TICKETS,
    PERMISSIONS.MANAGE_REPORTS,
    PERMISSIONS.MANAGE_WITHDRAWALS,
  ],
  Content: [
    PERMISSIONS.MANAGE_TEMPLATES,
    PERMISSIONS.MANAGE_CREATORS,
    PERMISSIONS.MANAGE_BLOG,
    PERMISSIONS.MANAGE_UI_SHOTS,
    PERMISSIONS.MANAGE_CAREERS,
  ],
  Support: [PERMISSIONS.VIEW_NOTIFICATIONS, PERMISSIONS.VIEW_MESSAGES],
  System: [PERMISSIONS.MANAGE_APP_CONFIG],
};

export function hasPermission(
  user: User | null,
  permission: string,
): boolean {
  if (!user) return false;
  if (user.role === "super_admin") return true;
  if (user.role === "admin") {
    if (!user.permissions || user.permissions.length === 0) return true;
    return user.permissions.includes(permission);
  }
  if (!user.permissions || user.permissions.length === 0) return false;
  return user.permissions.includes(permission);
}
