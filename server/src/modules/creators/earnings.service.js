import { Order } from '../orders/order.model.js';
import { CreatorProfile } from './creator.model.js';
import { Template } from '../templates/template.model.js';
import { Withdrawal } from '../withdrawals/withdrawal.model.js';
import { ServiceOrder } from '../services/service.model.js';
import { AppError } from '../../middleware/errorHandler.js';

export class EarningsService {
  /**
   * Get creator's earnings summary (templates + services).
   */
  async getEarningsSummary(userId) {
    const profile = await CreatorProfile.findOne({ userId });
    if (!profile) throw new AppError('Creator profile not found', 404);

    // Fetch template orders and paid service orders in parallel
    const [orders, paidServiceOrders] = await Promise.all([
      Order.find({ status: 'paid', 'items.creatorId': userId }).lean(),
      ServiceOrder.find({ creatorId: userId, isPaid: true }).lean(),
    ]);

    // ── Template earnings ────────────────────────────────────────────
    let templateEarningsTotal = 0;
    let totalPlatformFees = 0;
    let totalSales = 0;

    for (const order of orders) {
      for (const item of order.items) {
        if (item.creatorId?.toString() === userId.toString()) {
          templateEarningsTotal += item.creatorPayout || 0;
          totalPlatformFees += item.platformFee || 0;
          totalSales++;
        }
      }
    }

    // ── Service earnings ─────────────────────────────────────────────
    let serviceEarningsTotal = 0;
    for (const so of paidServiceOrders) {
      serviceEarningsTotal += so.creatorPayout || 0;
    }

    const totalEarnings = templateEarningsTotal + serviceEarningsTotal;

    // ── Monthly earnings breakdown (last 12 months) ──────────────────
    const monthlyBreakdown = [];
    const now = new Date();
    let thisMonthEarnings = 0;
    let lastMonthEarnings = 0;

    for (let i = 11; i >= 0; i--) {
      const monthStart = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const monthEnd = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59);

      let monthTotal = 0;
      let monthSales = 0;

      for (const order of orders) {
        const orderDate = new Date(order.paidAt || order.createdAt);
        if (orderDate >= monthStart && orderDate <= monthEnd) {
          for (const item of order.items) {
            if (item.creatorId?.toString() === userId.toString()) {
              monthTotal += item.creatorPayout || 0;
              monthSales++;
            }
          }
        }
      }

      for (const so of paidServiceOrders) {
        const soDate = new Date(so.paidAt || so.createdAt);
        if (soDate >= monthStart && soDate <= monthEnd) {
          monthTotal += so.creatorPayout || 0;
          monthSales++;
        }
      }

      const rounded = Math.round(monthTotal * 100) / 100;
      if (i === 0) thisMonthEarnings = rounded;
      if (i === 1) lastMonthEarnings = rounded;

      monthlyBreakdown.push({
        month: monthStart.toISOString().slice(0, 7),
        earnings: rounded,
        orderCount: monthSales,
      });
    }

    // ── Top earning templates ────────────────────────────────────────
    const templateEarningsMap = {};
    for (const order of orders) {
      for (const item of order.items) {
        if (item.creatorId?.toString() === userId.toString() && item.templateId) {
          const tid = item.templateId.toString();
          if (!templateEarningsMap[tid]) {
            templateEarningsMap[tid] = { templateId: tid, title: item.title, earnings: 0, sales: 0 };
          }
          templateEarningsMap[tid].earnings += item.creatorPayout || 0;
          templateEarningsMap[tid].sales++;
        }
      }
    }

    const topTemplates = Object.values(templateEarningsMap)
      .sort((a, b) => b.earnings - a.earnings)
      .slice(0, 10)
      .map(t => ({ ...t, earnings: Math.round(t.earnings * 100) / 100 }));

    const withdrawnAgg = await Withdrawal.aggregate([
      { $match: { creatorId: userId, status: { $in: ['pending', 'approved', 'processing', 'completed'] } } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);
    const totalWithdrawn = withdrawnAgg[0]?.total || 0;
    const availableBalance = Math.max(0, totalEarnings - totalWithdrawn);

    return {
      totalEarnings: Math.round(totalEarnings * 100) / 100,
      totalPlatformFees: Math.round(totalPlatformFees * 100) / 100,
      totalSales,
      totalWithdrawn: Math.round(totalWithdrawn * 100) / 100,
      availableBalance: Math.round(availableBalance * 100) / 100,
      thisMonthEarnings,
      lastMonthEarnings,
      monthlyBreakdown,
      topTemplates,
    };
  }

  /**
   * Get recent transactions for a creator.
   */
  async getTransactions(userId, { page = 1, limit = 20 } = {}) {
    const skip = (page - 1) * limit;

    const filter = {
      status: { $in: ['paid', 'refunded'] },
      'items.creatorId': userId,
    };

    const orders = await Order.find(filter)
      .sort({ paidAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('buyerId', 'name')
      .lean();

    const total = await Order.countDocuments(filter);

    const transactions = orders.map(order => {
      const creatorItems = order.items.filter(
        i => i.creatorId?.toString() === userId.toString()
      );
      const amount = creatorItems.reduce((sum, i) => sum + (i.price || 0), 0);
      const platformFee = creatorItems.reduce((sum, i) => sum + (i.platformFee || 0), 0);
      const creatorPayout = creatorItems.reduce((sum, i) => sum + (i.creatorPayout || 0), 0);
      const templateTitle = creatorItems.length === 1
        ? creatorItems[0].title
        : creatorItems.map(i => i.title).join(', ');

      return {
        _id: order._id,
        orderNumber: order.orderNumber,
        templateTitle,
        amount: Math.round(amount * 100) / 100,
        platformFee: Math.round(platformFee * 100) / 100,
        creatorPayout: Math.round(creatorPayout * 100) / 100,
        status: order.status === 'refunded' ? 'refunded' : 'completed',
        createdAt: order.paidAt || order.createdAt,
      };
    });

    return {
      transactions,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    };
  }

  /**
   * Get detailed analytics: per-template and per-service breakdown
   * with today / this-month / all-time splits.
   */
  async getAnalytics(userId) {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    // ── Template analytics ──────────────────────────────────────────
    const [paidOrders, myTemplates] = await Promise.all([
      Order.find({ status: 'paid', 'items.creatorId': userId }).lean(),
      Template.find({ creatorId: userId }).select('_id title thumbnail slug stats').lean(),
    ]);

    // Build template map from DB first (includes templates with 0 sales)
    const templateMap = {};
    for (const t of myTemplates) {
      const tid = t._id.toString();
      templateMap[tid] = {
        templateId: tid,
        title: t.title,
        thumbnail: t.thumbnail,
        slug: t.slug,
        views: t.stats?.views || 0,
        today: { sales: 0, revenue: 0 },
        thisMonth: { sales: 0, revenue: 0 },
        allTime: { sales: 0, revenue: 0 },
      };
    }

    // Overlay order data
    for (const order of paidOrders) {
      const orderDate = new Date(order.paidAt || order.createdAt);
      const isToday = orderDate >= todayStart;
      const isMonth = orderDate >= monthStart;

      for (const item of order.items) {
        if (item.creatorId?.toString() !== userId.toString()) continue;
        const tid = item.templateId?.toString();
        if (!tid || !templateMap[tid]) continue;

        const payout = item.creatorPayout || 0;
        templateMap[tid].allTime.sales++;
        templateMap[tid].allTime.revenue += payout;
        if (isMonth) { templateMap[tid].thisMonth.sales++; templateMap[tid].thisMonth.revenue += payout; }
        if (isToday) { templateMap[tid].today.sales++;    templateMap[tid].today.revenue   += payout; }
      }
    }

    // Round revenue
    const templates = Object.values(templateMap).map(t => ({
      ...t,
      today:     { ...t.today,     revenue: Math.round(t.today.revenue     * 100) / 100 },
      thisMonth: { ...t.thisMonth, revenue: Math.round(t.thisMonth.revenue * 100) / 100 },
      allTime:   { ...t.allTime,   revenue: Math.round(t.allTime.revenue   * 100) / 100 },
    }));

    // ── Service analytics ───────────────────────────────────────────
    const serviceOrders = await ServiceOrder.find({
      creatorId: userId,
      status: { $in: ['completed', 'delivered'] },
    }).select('packageId packageName price completedAt createdAt').lean();

    const serviceMap = {};
    for (const so of serviceOrders) {
      const sid = so.packageId?.toString() || 'generic';
      const name = so.packageName || 'Custom Request';
      if (!serviceMap[sid]) {
        serviceMap[sid] = {
          serviceId: sid,
          name,
          today:     { orders: 0, revenue: 0 },
          thisMonth: { orders: 0, revenue: 0 },
          allTime:   { orders: 0, revenue: 0 },
        };
      }
      const orderDate = new Date(so.completedAt || so.createdAt);
      const isToday = orderDate >= todayStart;
      const isMonth = orderDate >= monthStart;
      const rev = so.price || 0;

      serviceMap[sid].allTime.orders++;
      serviceMap[sid].allTime.revenue += rev;
      if (isMonth) { serviceMap[sid].thisMonth.orders++; serviceMap[sid].thisMonth.revenue += rev; }
      if (isToday) { serviceMap[sid].today.orders++;    serviceMap[sid].today.revenue   += rev; }
    }

    const services = Object.values(serviceMap).map(s => ({
      ...s,
      today:     { ...s.today,     revenue: Math.round(s.today.revenue     * 100) / 100 },
      thisMonth: { ...s.thisMonth, revenue: Math.round(s.thisMonth.revenue * 100) / 100 },
      allTime:   { ...s.allTime,   revenue: Math.round(s.allTime.revenue   * 100) / 100 },
    }));

    return { templates, services };
  }
}
