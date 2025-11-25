import { RequestHandler } from "express";
import prisma from "../prisma";

export const listAccounts: RequestHandler = async (req, res) => {
  try {
    const accounts = await prisma.account.findMany({
      include: { entries: { take: 5, orderBy: { entryDate: "desc" } } },
    });
    res.json(accounts);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch accounts" });
  }
};

export const createAccount: RequestHandler = async (req, res) => {
  try {
    const { name, type, code } = req.body;
    if (!name || !type || !code) {
      return res.status(400).json({ error: "Missing required fields" });
    }
    const account = await prisma.account.create({
      data: { name, type, code },
    });
    res.status(201).json(account);
  } catch (error) {
    res.status(500).json({ error: "Failed to create account" });
  }
};

export const listJournalEntries: RequestHandler = async (req, res) => {
  try {
    const { accountId, status } = req.query;
    const where = {
      ...(accountId && { accountId: String(accountId) }),
      ...(status && { status: String(status) }),
    };

    const entries = await prisma.journalEntry.findMany({
      where,
      include: { account: true },
      orderBy: { entryDate: "desc" },
    });
    res.json(entries);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch journal entries" });
  }
};

export const createJournalEntry: RequestHandler = async (req, res) => {
  try {
    const { entryDate, description, type, amount, accountId, reference } = req.body;

    if (!entryDate || !description || !type || !amount || !accountId) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const entry = await prisma.journalEntry.create({
      data: {
        entryDate: new Date(entryDate),
        description,
        type,
        amount,
        accountId,
        reference,
        currency: "IRR",
        status: "pending",
      },
      include: { account: true },
    });

    res.status(201).json(entry);
  } catch (error) {
    res.status(500).json({ error: "Failed to create journal entry" });
  }
};

export const verifyJournalEntry: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const entry = await prisma.journalEntry.update({
      where: { id },
      data: { status: "verified" },
      include: { account: true },
    });

    // Update account balance
    const balanceChange = entry.type === "income" ? entry.amount : -entry.amount;
    await prisma.account.update({
      where: { id: entry.accountId },
      data: { balance: { increment: balanceChange } },
    });

    res.json(entry);
  } catch (error) {
    res.status(500).json({ error: "Failed to verify entry" });
  }
};

export const getAccountingReport: RequestHandler = async (req, res) => {
  try {
    const accounts = await prisma.account.findMany();
    const entries = await prisma.journalEntry.findMany({
      where: { status: "verified" },
      include: { account: true },
    });

    const totalIncome = entries
      .filter((e) => e.type === "income")
      .reduce((sum, e) => sum + e.amount, 0);

    const totalExpense = entries
      .filter((e) => e.type === "expense")
      .reduce((sum, e) => sum + e.amount, 0);

    res.json({
      accounts,
      entries,
      totalIncome,
      totalExpense,
      netIncome: totalIncome - totalExpense,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to generate accounting report" });
  }
};
