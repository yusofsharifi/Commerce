import { RequestHandler } from "express";
import prisma from "../prisma";

export const listWarehouses: RequestHandler = async (req, res) => {
  try {
    const warehouses = await prisma.warehouse.findMany({
      include: { inventory: true },
    });
    res.json(warehouses);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch warehouses" });
  }
};

export const createWarehouse: RequestHandler = async (req, res) => {
  try {
    const { name, location } = req.body;
    if (!name || !location) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    const warehouse = await prisma.warehouse.create({
      data: { name, location },
    });
    res.status(201).json(warehouse);
  } catch (error) {
    res.status(500).json({ error: "Failed to create warehouse" });
  }
};

export const listInventory: RequestHandler = async (req, res) => {
  try {
    const { warehouseId } = req.query;
    const where = warehouseId ? { warehouseId: String(warehouseId) } : undefined;
    
    const inventory = await prisma.inventoryItem.findMany({
      where,
      orderBy: { updatedAt: "desc" },
    });
    res.json(inventory);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch inventory" });
  }
};

export const updateInventory: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { quantity, minLevel, maxLevel, location } = req.body;

    const inventory = await prisma.inventoryItem.update({
      where: { id },
      data: {
        ...(quantity !== undefined && { quantity }),
        ...(minLevel !== undefined && { minLevel }),
        ...(maxLevel !== undefined && { maxLevel }),
        ...(location !== undefined && { location }),
      },
    });
    res.json(inventory);
  } catch (error) {
    res.status(500).json({ error: "Failed to update inventory" });
  }
};

export const addToInventory: RequestHandler = async (req, res) => {
  try {
    const { productId, warehouseId, quantity, minLevel, maxLevel, location } = req.body;

    if (!productId || !warehouseId || quantity === undefined) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const existing = await prisma.inventoryItem.findUnique({
      where: { productId_warehouseId: { productId, warehouseId } },
    });

    if (existing) {
      const updated = await prisma.inventoryItem.update({
        where: { id: existing.id },
        data: { quantity: existing.quantity + quantity },
      });
      return res.json(updated);
    }

    const item = await prisma.inventoryItem.create({
      data: {
        productId,
        warehouseId,
        quantity,
        minLevel: minLevel || 10,
        maxLevel: maxLevel || 1000,
        location,
      },
    });
    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ error: "Failed to add inventory" });
  }
};

export const getLowStockItems: RequestHandler = async (req, res) => {
  try {
    const lowStock = await prisma.inventoryItem.findMany({
      where: {
        quantity: {
          lt: prisma.inventoryItem.fields.minLevel,
        },
      },
      orderBy: { quantity: "asc" },
    });
    res.json(lowStock);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch low stock items" });
  }
};
