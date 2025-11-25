import { RequestHandler } from "express";
import prisma from "../prisma";

export const listDeliveries: RequestHandler = async (req, res) => {
  try {
    const { status } = req.query;
    const where = status ? { status: String(status) } : undefined;

    const deliveries = await prisma.delivery.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });
    res.json(deliveries);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch deliveries" });
  }
};

export const createDelivery: RequestHandler = async (req, res) => {
  try {
    const { orderId, shipper, estimatedDate, notes } = req.body;

    if (!orderId || !shipper) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // Generate tracking number
    const trackingNumber = `TRK-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    const delivery = await prisma.delivery.create({
      data: {
        orderId,
        trackingNumber,
        shipper,
        estimatedDate: estimatedDate ? new Date(estimatedDate) : undefined,
        notes,
        status: "pending",
      },
    });

    res.status(201).json(delivery);
  } catch (error) {
    res.status(500).json({ error: "Failed to create delivery" });
  }
};

export const updateDeliveryStatus: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, location, notes } = req.body;

    if (!status) return res.status(400).json({ error: "Status is required" });

    const delivery = await prisma.delivery.update({
      where: { id },
      data: {
        status,
        ...(location && { location }),
        ...(notes && { notes }),
        ...(status === "delivered" && { actualDate: new Date() }),
      },
    });

    // Add tracking event
    if (location || notes) {
      await prisma.deliveryTracking.create({
        data: {
          deliveryId: id,
          timestamp: new Date(),
          status,
          location: location || "",
          notes,
        },
      });
    }

    res.json(delivery);
  } catch (error) {
    res.status(500).json({ error: "Failed to update delivery" });
  }
};

export const getDeliveryTracking: RequestHandler = async (req, res) => {
  try {
    const { trackingNumber } = req.params;

    const delivery = await prisma.delivery.findUnique({
      where: { trackingNumber },
    });

    if (!delivery) {
      return res.status(404).json({ error: "Delivery not found" });
    }

    const tracking = await prisma.deliveryTracking.findMany({
      where: { deliveryId: delivery.id },
      orderBy: { timestamp: "asc" },
    });

    res.json({ delivery, tracking });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch tracking" });
  }
};

export const getDeliveryStats: RequestHandler = async (req, res) => {
  try {
    const total = await prisma.delivery.count();
    const pending = await prisma.delivery.count({
      where: { status: "pending" },
    });
    const inTransit = await prisma.delivery.count({
      where: { status: "in_transit" },
    });
    const delivered = await prisma.delivery.count({
      where: { status: "delivered" },
    });
    const failed = await prisma.delivery.count({
      where: { status: "failed" },
    });

    const recentDeliveries = await prisma.delivery.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
    });

    res.json({
      total,
      pending,
      inTransit,
      delivered,
      failed,
      recentDeliveries,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch delivery stats" });
  }
};
