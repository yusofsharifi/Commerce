import { RequestHandler } from "express";
import prisma from "../prisma";

export const listOrders: RequestHandler = async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch orders" });
  }
};

export const getOrder: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });
    if (!order) return res.status(404).json({ error: "Order not found" });
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch order" });
  }
};

export const createOrder: RequestHandler = async (req, res) => {
  try {
    const { orderNumber, customerId, items, paymentMethod, notes } = req.body;

    if (!orderNumber || !items || items.length === 0) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const total = items.reduce((sum: number, item: any) => sum + item.subtotal, 0);

    const order = await prisma.order.create({
      data: {
        orderNumber,
        customerId,
        paymentMethod,
        notes,
        total,
        currency: "IRR",
        status: "pending",
        items: {
          create: items.map((item: any) => ({
            productId: item.productId,
            quantity: item.quantity,
            price: item.price,
            subtotal: item.subtotal,
          })),
        },
      },
      include: { items: true },
    });
    res.status(201).json(order);
  } catch (error) {
    res.status(500).json({ error: "Failed to create order" });
  }
};

export const updateOrderStatus: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) return res.status(400).json({ error: "Status is required" });

    const order = await prisma.order.update({
      where: { id },
      data: { status },
      include: { items: true },
    });
    res.json(order);
  } catch (error) {
    res.status(500).json({ error: "Failed to update order" });
  }
};

export const deleteOrder: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.order.delete({ where: { id } });
    res.json({ message: "Order deleted" });
  } catch (error) {
    res.status(500).json({ error: "Failed to delete order" });
  }
};

export const getSalesStats: RequestHandler = async (req, res) => {
  try {
    const totalOrders = await prisma.order.count();
    const paidOrders = await prisma.order.count({
      where: { status: "paid" },
    });
    const totalRevenue = await prisma.order.aggregate({
      _sum: { total: true },
      where: { status: "paid" },
    });

    const recentOrders = await prisma.order.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      include: { items: true },
    });

    res.json({
      totalOrders,
      paidOrders,
      totalRevenue: totalRevenue._sum.total || 0,
      recentOrders,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch sales stats" });
  }
};
