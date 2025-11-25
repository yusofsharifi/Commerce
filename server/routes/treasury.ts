import { RequestHandler } from "express";
import prisma from "../prisma";

export const listCashFlows: RequestHandler = async (req, res) => {
  try {
    const { type, status } = req.query;
    const where = {
      ...(type && { type: String(type) }),
      ...(status && { status: String(status) }),
    };

    const cashFlows = await prisma.cashFlow.findMany({
      where,
      orderBy: { date: "desc" },
    });
    res.json(cashFlows);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch cash flows" });
  }
};

export const createCashFlow: RequestHandler = async (req, res) => {
  try {
    const {
      date,
      type,
      amount,
      category,
      description,
      paymentMethod,
      reference,
    } = req.body;

    if (!date || !type || !amount || !category || !description) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const cashFlow = await prisma.cashFlow.create({
      data: {
        date: new Date(date),
        type,
        amount,
        category,
        description,
        paymentMethod: paymentMethod || "cash",
        reference,
        currency: "IRR",
        status: "pending",
      },
    });

    res.status(201).json(cashFlow);
  } catch (error) {
    res.status(500).json({ error: "Failed to create cash flow" });
  }
};

export const updateCashFlowStatus: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) return res.status(400).json({ error: "Status is required" });

    const cashFlow = await prisma.cashFlow.update({
      where: { id },
      data: { status },
    });

    // Update cash balance if confirmed
    if (status === "confirmed") {
      const balance = await prisma.cashBalance.findUnique({
        where: { currency: "IRR" },
      });

      if (balance) {
        const balanceChange =
          cashFlow.type === "income"
            ? cashFlow.amount
            : -cashFlow.amount;

        await prisma.cashBalance.update({
          where: { id: balance.id },
          data: { balance: balance.balance + balanceChange },
        });
      }
    }

    res.json(cashFlow);
  } catch (error) {
    res.status(500).json({ error: "Failed to update cash flow" });
  }
};

export const getCashBalance: RequestHandler = async (req, res) => {
  try {
    const balance = await prisma.cashBalance.findUnique({
      where: { currency: "IRR" },
    });
    res.json(balance || { currency: "IRR", balance: 0 });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch cash balance" });
  }
};

export const getCashFlowReport: RequestHandler = async (req, res) => {
  try {
    const flows = await prisma.cashFlow.findMany({
      where: { status: "confirmed" },
      orderBy: { date: "desc" },
    });

    const income = flows
      .filter((f) => f.type === "income")
      .reduce((sum, f) => sum + f.amount, 0);

    const expense = flows
      .filter((f) => f.type === "expense")
      .reduce((sum, f) => sum + f.amount, 0);

    const balance = await prisma.cashBalance.findUnique({
      where: { currency: "IRR" },
    });

    // Group by category
    const byCategory = flows.reduce(
      (acc, flow) => {
        if (!acc[flow.category]) acc[flow.category] = 0;
        acc[flow.category] +=
          flow.type === "income" ? flow.amount : -flow.amount;
        return acc;
      },
      {} as Record<string, number>,
    );

    res.json({
      flows,
      income,
      expense,
      netFlow: income - expense,
      currentBalance: balance?.balance || 0,
      byCategory,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to generate cash flow report" });
  }
};
