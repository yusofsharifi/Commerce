import { RequestHandler } from "express";
import prisma from "../prisma";

export const getComprehensiveReport: RequestHandler = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    // Date range filter
    const where = {
      createdAt: {
        ...(startDate && { gte: new Date(String(startDate)) }),
        ...(endDate && { lte: new Date(String(endDate)) }),
      },
    };

    // Sales data
    const totalOrders = await prisma.order.count({ where });
    const totalRevenue = await prisma.order.aggregate({
      _sum: { total: true },
      where: { ...where, status: "paid" },
    });

    const ordersByStatus = await prisma.order.groupBy({
      by: ["status"],
      _count: true,
      where,
    });

    // Inventory data
    const lowStockItems = await prisma.inventoryItem.findMany({
      where: {
        quantity: {
          lt: prisma.inventoryItem.fields.minLevel,
        },
      },
    });

    const totalInventoryValue = await prisma.inventoryItem.aggregate({
      _sum: { quantity: true },
    });

    // Accounting data
    const verifiedEntries = await prisma.journalEntry.findMany({
      where: {
        status: "verified",
        entryDate: {
          ...(startDate && { gte: new Date(String(startDate)) }),
          ...(endDate && { lte: new Date(String(endDate)) }),
        },
      },
      include: { account: true },
    });

    const totalIncome = verifiedEntries
      .filter((e) => e.type === "income")
      .reduce((sum, e) => sum + e.amount, 0);

    const totalExpense = verifiedEntries
      .filter((e) => e.type === "expense")
      .reduce((sum, e) => sum + e.amount, 0);

    // Cash flow data
    const confirmedFlows = await prisma.cashFlow.findMany({
      where: {
        status: "confirmed",
        date: {
          ...(startDate && { gte: new Date(String(startDate)) }),
          ...(endDate && { lte: new Date(String(endDate)) }),
        },
      },
    });

    const cashIncome = confirmedFlows
      .filter((f) => f.type === "income")
      .reduce((sum, f) => sum + f.amount, 0);

    const cashExpense = confirmedFlows
      .filter((f) => f.type === "expense")
      .reduce((sum, f) => sum + f.amount, 0);

    // Delivery data
    const deliveryStats = await prisma.delivery.groupBy({
      by: ["status"],
      _count: true,
    });

    // Trend data (last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const dailyOrders = await prisma.order.groupBy({
      by: ["createdAt"],
      _count: true,
      _sum: { total: true },
      where: { createdAt: { gte: thirtyDaysAgo } },
    });

    res.json({
      summary: {
        totalOrders,
        totalRevenue: totalRevenue._sum.total || 0,
        totalIncome,
        totalExpense,
        netProfit: totalIncome - totalExpense,
        cashBalance: cashIncome - cashExpense,
      },
      orderStatus: ordersByStatus,
      deliveryStatus: deliveryStats,
      inventoryAlerts: {
        lowStockCount: lowStockItems.length,
        totalInventoryItems: totalInventoryValue._sum.quantity || 0,
        lowStockItems,
      },
      financials: {
        income: totalIncome,
        expense: totalExpense,
        netProfit: totalIncome - totalExpense,
      },
      cashFlow: {
        income: cashIncome,
        expense: cashExpense,
        netFlow: cashIncome - cashExpense,
      },
      trends: dailyOrders,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to generate comprehensive report" });
  }
};

export const getSalesReport: RequestHandler = async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });

    const byStatus = orders.reduce(
      (acc, order) => {
        acc[order.status] = (acc[order.status] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    const totalByStatus = orders.reduce(
      (acc, order) => {
        acc[order.status] = (acc[order.status] || 0) + order.total;
        return acc;
      },
      {} as Record<string, number>,
    );

    res.json({
      totalOrders: orders.length,
      orders,
      byStatus,
      totalByStatus,
      avgOrderValue:
        orders.length > 0 ? orders.reduce((sum, o) => sum + o.total, 0) / orders.length : 0,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch sales report" });
  }
};

export const getInventoryReport: RequestHandler = async (req, res) => {
  try {
    const items = await prisma.inventoryItem.findMany();

    const lowStock = items.filter((item) => item.quantity < item.minLevel);
    const overStock = items.filter((item) => item.quantity > item.maxLevel);
    const healthy = items.filter(
      (item) => item.quantity >= item.minLevel && item.quantity <= item.maxLevel,
    );

    const totalValue = items.reduce((sum, item) => sum + item.quantity, 0);

    res.json({
      total: items.length,
      totalValue,
      lowStock: {
        count: lowStock.length,
        items: lowStock,
      },
      overStock: {
        count: overStock.length,
        items: overStock,
      },
      healthy: {
        count: healthy.length,
      },
      alerts: [...lowStock, ...overStock],
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch inventory report" });
  }
};

export const getFinancialReport: RequestHandler = async (req, res) => {
  try {
    const entries = await prisma.journalEntry.findMany({
      where: { status: "verified" },
      include: { account: true },
    });

    const accounts = await prisma.account.findMany({
      include: { entries: { where: { status: "verified" } } },
    });

    const byType = entries.reduce(
      (acc, entry) => {
        acc[entry.type] = (acc[entry.type] || 0) + entry.amount;
        return acc;
      },
      {} as Record<string, number>,
    );

    const byAccount = entries.reduce(
      (acc, entry) => {
        const accountName = entry.account.name;
        acc[accountName] = (acc[accountName] || 0) + entry.amount;
        return acc;
      },
      {} as Record<string, number>,
    );

    res.json({
      accounts,
      entries,
      summary: {
        totalIncome: byType.income || 0,
        totalExpense: byType.expense || 0,
        netProfit: (byType.income || 0) - (byType.expense || 0),
      },
      byType,
      byAccount,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch financial report" });
  }
};

export const getCashFlowReport: RequestHandler = async (req, res) => {
  try {
    const flows = await prisma.cashFlow.findMany({
      where: { status: "confirmed" },
      orderBy: { date: "desc" },
    });

    const balance = await prisma.cashBalance.findUnique({
      where: { currency: "IRR" },
    });

    const byCategory = flows.reduce(
      (acc, flow) => {
        const key = flow.category;
        if (!acc[key]) acc[key] = { income: 0, expense: 0 };
        if (flow.type === "income") {
          acc[key].income += flow.amount;
        } else {
          acc[key].expense += flow.amount;
        }
        return acc;
      },
      {} as Record<string, { income: number; expense: number }>,
    );

    const byPaymentMethod = flows.reduce(
      (acc, flow) => {
        acc[flow.paymentMethod] = (acc[flow.paymentMethod] || 0) + flow.amount;
        return acc;
      },
      {} as Record<string, number>,
    );

    res.json({
      currentBalance: balance?.balance || 0,
      flows,
      summary: {
        totalIncome: flows.filter((f) => f.type === "income").reduce((sum, f) => sum + f.amount, 0),
        totalExpense: flows.filter((f) => f.type === "expense").reduce((sum, f) => sum + f.amount, 0),
      },
      byCategory,
      byPaymentMethod,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch cash flow report" });
  }
};

export const getDeliveryReport: RequestHandler = async (req, res) => {
  try {
    const deliveries = await prisma.delivery.findMany();

    const byStatus = deliveries.reduce(
      (acc, delivery) => {
        acc[delivery.status] = (acc[delivery.status] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    const byShipper = deliveries.reduce(
      (acc, delivery) => {
        acc[delivery.shipper] = (acc[delivery.shipper] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );

    const avgDeliveryTime = deliveries
      .filter((d) => d.actualDate && d.createdAt)
      .reduce((sum, d) => {
        const time = new Date(d.actualDate!).getTime() - new Date(d.createdAt).getTime();
        return sum + time;
      }, 0);

    res.json({
      totalDeliveries: deliveries.length,
      byStatus,
      byShipper,
      avgDeliveryTimeMs: deliveries.length > 0 ? avgDeliveryTime / deliveries.length : 0,
      successRate:
        deliveries.length > 0
          ? ((deliveries.filter((d) => d.status === "delivered").length / deliveries.length) * 100)
          : 0,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch delivery report" });
  }
};
