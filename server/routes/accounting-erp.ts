import { RequestHandler } from "express";
import prisma from "../prisma";

// ================================
// Chart of Accounts (General Ledger)
// ================================

export const listChartOfAccounts: RequestHandler = async (req, res) => {
  try {
    const accounts = await prisma.chartOfAccounts.findMany({
      include: { entries: { take: 3, orderBy: { createdAt: "desc" } } },
      orderBy: { code: "asc" },
    });
    res.json(accounts);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch accounts" });
  }
};

export const createChartOfAccounts: RequestHandler = async (req, res) => {
  try {
    const { name, code, type, category, parent } = req.body;

    if (!name || !code || !type || !category) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const account = await prisma.chartOfAccounts.create({
      data: { name, code, type, category, parent },
    });

    res.status(201).json(account);
  } catch (error) {
    if ((error as any).code === "P2002") {
      return res.status(409).json({ error: "Account code already exists" });
    }
    res.status(500).json({ error: "Failed to create account" });
  }
};

export const updateChartOfAccounts: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, type, category, parent } = req.body;

    const account = await prisma.chartOfAccounts.update({
      where: { id },
      data: { name, type, category, parent },
    });

    res.json(account);
  } catch (error) {
    if ((error as any).code === "P2025") {
      return res.status(404).json({ error: "Account not found" });
    }
    res.status(500).json({ error: "Failed to update account" });
  }
};

// ================================
// Journal Entries
// ================================

export const listJournalEntries: RequestHandler = async (req, res) => {
  try {
    const { accountId, status, startDate, endDate } = req.query;
    const where: any = {};

    if (accountId) where.accountId = String(accountId);
    if (status) where.status = String(status);

    if (startDate && endDate) {
      where.entryDate = {
        gte: new Date(String(startDate)),
        lte: new Date(String(endDate)),
      };
    }

    const entries = await prisma.journalEntry.findMany({
      where,
      include: { account: true },
      orderBy: { entryDate: "desc" },
      take: 100,
    });

    res.json(entries);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch journal entries" });
  }
};

export const createJournalEntry: RequestHandler = async (req, res) => {
  try {
    const {
      entryDate,
      description,
      type,
      debit,
      credit,
      accountId,
      reference,
    } = req.body;

    if (!entryDate || !description || !accountId) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    if ((debit || 0) === 0 && (credit || 0) === 0) {
      return res
        .status(400)
        .json({ error: "Either debit or credit must be greater than 0" });
    }

    const entry = await prisma.journalEntry.create({
      data: {
        entryNumber: `JE-${Date.now()}`,
        entryDate: new Date(entryDate),
        description,
        type: type || "adjustment",
        debit: debit || 0,
        credit: credit || 0,
        accountId,
        reference,
        status: "draft",
      },
      include: { account: true },
    });

    res.status(201).json(entry);
  } catch (error) {
    res.status(500).json({ error: "Failed to create journal entry" });
  }
};

export const postJournalEntry: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;

    const entry = await prisma.journalEntry.update({
      where: { id },
      data: { status: "posted", postedBy: (req as any).user?.id },
      include: { account: true },
    });

    res.json(entry);
  } catch (error) {
    if ((error as any).code === "P2025") {
      return res.status(404).json({ error: "Journal entry not found" });
    }
    res.status(500).json({ error: "Failed to post journal entry" });
  }
};

// ================================
// Invoices (AR - Accounts Receivable)
// ================================

export const listInvoices: RequestHandler = async (req, res) => {
  try {
    const { customerId, status } = req.query;
    const where: any = {};

    if (customerId) where.customerId = String(customerId);
    if (status) where.status = String(status);

    const invoices = await prisma.invoice.findMany({
      where,
      include: { customer: true, items: true },
      orderBy: { createdAt: "desc" },
    });

    res.json(invoices);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch invoices" });
  }
};

export const createInvoice: RequestHandler = async (req, res) => {
  try {
    const {
      customerId,
      issueDate,
      dueDate,
      items,
      discount,
      tax,
      notes,
    } = req.body;

    if (!customerId || !issueDate || !items || items.length === 0) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const subtotal = items.reduce((sum: number, item: any) => sum + item.amount, 0);
    const total = subtotal - (discount || 0) + (tax || 0);

    const invoice = await prisma.invoice.create({
      data: {
        invoiceNumber: `INV-${Date.now()}`,
        customerId,
        issueDate: new Date(issueDate),
        dueDate: new Date(dueDate),
        items: {
          create: items.map((item: any) => ({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            discount: item.discount || 0,
            tax: item.tax || 0,
            amount: item.amount,
            description: item.description,
          })),
        },
        subtotal,
        discount: discount || 0,
        tax: tax || 0,
        total,
        notes,
        status: "draft",
      },
      include: { customer: true, items: true },
    });

    res.status(201).json(invoice);
  } catch (error) {
    res.status(500).json({ error: "Failed to create invoice" });
  }
};

export const updateInvoiceStatus: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!["draft", "issued", "paid", "cancelled"].includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const invoice = await prisma.invoice.update({
      where: { id },
      data: { status },
      include: { customer: true, items: true },
    });

    res.json(invoice);
  } catch (error) {
    if ((error as any).code === "P2025") {
      return res.status(404).json({ error: "Invoice not found" });
    }
    res.status(500).json({ error: "Failed to update invoice" });
  }
};

// ================================
// Purchase Invoices (AP - Accounts Payable)
// ================================

export const listPurchaseInvoices: RequestHandler = async (req, res) => {
  try {
    const { supplierId, status } = req.query;
    const where: any = {};

    if (supplierId) where.supplierId = String(supplierId);
    if (status) where.status = String(status);

    const invoices = await prisma.purchaseInvoice.findMany({
      where,
      include: { supplier: true, items: true },
      orderBy: { createdAt: "desc" },
    });

    res.json(invoices);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch purchase invoices" });
  }
};

export const createPurchaseInvoice: RequestHandler = async (req, res) => {
  try {
    const {
      supplierId,
      invoiceDate,
      dueDate,
      items,
      discount,
      tax,
      notes,
    } = req.body;

    if (!supplierId || !invoiceDate || !items || items.length === 0) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const subtotal = items.reduce((sum: number, item: any) => sum + item.amount, 0);
    const total = subtotal - (discount || 0) + (tax || 0);

    const invoice = await prisma.purchaseInvoice.create({
      data: {
        poNumber: `PI-${Date.now()}`,
        supplierId,
        invoiceDate: new Date(invoiceDate),
        dueDate: new Date(dueDate),
        items: {
          create: items.map((item: any) => ({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            tax: item.tax || 0,
            amount: item.amount,
            description: item.description,
          })),
        },
        subtotal,
        discount: discount || 0,
        tax: tax || 0,
        total,
        notes,
        status: "draft",
      },
      include: { supplier: true, items: true },
    });

    res.status(201).json(invoice);
  } catch (error) {
    res.status(500).json({ error: "Failed to create purchase invoice" });
  }
};

export const updatePurchaseInvoiceStatus: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!["draft", "received", "approved", "paid"].includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const invoice = await prisma.purchaseInvoice.update({
      where: { id },
      data: { status },
      include: { supplier: true, items: true },
    });

    res.json(invoice);
  } catch (error) {
    if ((error as any).code === "P2025") {
      return res.status(404).json({ error: "Purchase invoice not found" });
    }
    res.status(500).json({ error: "Failed to update purchase invoice" });
  }
};

// ================================
// Fixed Assets
// ================================

export const listFixedAssets: RequestHandler = async (req, res) => {
  try {
    const { status, category } = req.query;
    const where: any = {};

    if (status) where.status = String(status);
    if (category) where.category = String(category);

    const assets = await prisma.fixedAsset.findMany({
      where,
      orderBy: { createdAt: "desc" },
    });

    res.json(assets);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch fixed assets" });
  }
};

export const createFixedAsset: RequestHandler = async (req, res) => {
  try {
    const {
      name,
      category,
      purchaseDate,
      purchaseCost,
      depreciationMonths,
      location,
      serialNumber,
    } = req.body;

    if (
      !name ||
      !category ||
      !purchaseDate ||
      !purchaseCost ||
      !depreciationMonths
    ) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const monthlyDepreciation = Math.round(purchaseCost / depreciationMonths);

    const asset = await prisma.fixedAsset.create({
      data: {
        assetCode: `FA-${Date.now()}`,
        name,
        category,
        purchaseDate: new Date(purchaseDate),
        purchaseCost,
        currentValue: purchaseCost,
        depreciationMonths,
        monthlyDepreciation,
        location,
        serialNumber,
        status: "active",
      },
    });

    res.status(201).json(asset);
  } catch (error) {
    res.status(500).json({ error: "Failed to create fixed asset" });
  }
};

export const recordDepreciation: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;

    const asset = await prisma.fixedAsset.findUnique({ where: { id } });
    if (!asset) {
      return res.status(404).json({ error: "Asset not found" });
    }

    const monthsDepreciated = Math.floor(
      (Date.now() - new Date(asset.purchaseDate).getTime()) / (30 * 24 * 60 * 60 * 1000)
    );
    const totalDepreciation = asset.monthlyDepreciation * monthsDepreciated;
    const currentValue = Math.max(0, asset.purchaseCost - totalDepreciation);

    const updated = await prisma.fixedAsset.update({
      where: { id },
      data: {
        totalDepreciation,
        currentValue,
      },
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: "Failed to record depreciation" });
  }
};

// ================================
// Accounting Reports
// ================================

export const getAccountingReport: RequestHandler = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const entries = await prisma.journalEntry.findMany({
      where: {
        status: "posted",
        ...(startDate && endDate && {
          entryDate: {
            gte: new Date(String(startDate)),
            lte: new Date(String(endDate)),
          },
        }),
      },
      include: { account: true },
    });

    const totalDebit = entries.reduce((sum, e) => sum + e.debit, 0);
    const totalCredit = entries.reduce((sum, e) => sum + e.credit, 0);

    const accounts = await prisma.chartOfAccounts.findMany();
    const invoices = await prisma.invoice.findMany({
      where: { status: "paid" },
    });
    const purchaseInvoices = await prisma.purchaseInvoice.findMany({
      where: { status: "paid" },
    });

    res.json({
      totalDebit,
      totalCredit,
      difference: totalDebit - totalCredit,
      journalEntries: entries.length,
      accounts: accounts.length,
      invoicesPaid: invoices.reduce((sum, i) => sum + i.total, 0),
      expensesPaid: purchaseInvoices.reduce((sum, i) => sum + i.total, 0),
      entries,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to generate accounting report" });
  }
};

export const getTrialBalance: RequestHandler = async (req, res) => {
  try {
    const accounts = await prisma.chartOfAccounts.findMany();
    const entries = await prisma.journalEntry.findMany({
      where: { status: "posted" },
    });

    const balances = accounts.map((account) => {
      const accountEntries = entries.filter((e) => e.accountId === account.id);
      const debit = accountEntries.reduce((sum, e) => sum + e.debit, 0);
      const credit = accountEntries.reduce((sum, e) => sum + e.credit, 0);
      const balance = debit - credit;

      return {
        code: account.code,
        name: account.name,
        type: account.type,
        debit,
        credit,
        balance,
      };
    });

    const totalDebit = balances.reduce((sum, b) => sum + b.debit, 0);
    const totalCredit = balances.reduce((sum, b) => sum + b.credit, 0);

    res.json({
      balances,
      totalDebit,
      totalCredit,
      difference: totalDebit - totalCredit,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to generate trial balance" });
  }
};
