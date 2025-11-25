import { RequestHandler } from "express";
import prisma from "../prisma";

// ================================
// CUSTOMERS
// ================================

export const listCustomers: RequestHandler = async (req, res) => {
  try {
    const customers = await prisma.customer.findMany({
      include: {
        invoices: true,
        orders: true,
        contracts: true,
        interactions: true,
      },
      orderBy: { createdAt: "desc" },
    });
    res.json({ customers });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch customers" });
  }
};

export const getCustomer: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const customer = await prisma.customer.findUnique({
      where: { id },
      include: {
        invoices: true,
        orders: true,
        contracts: true,
        interactions: true,
      },
    });
    if (!customer) return res.status(404).json({ error: "Customer not found" });
    res.json(customer);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch customer" });
  }
};

export const createCustomer: RequestHandler = async (req, res) => {
  try {
    const {
      code,
      name,
      type,
      email,
      phone,
      address,
      city,
      state,
      country,
      postalCode,
      taxId,
      credit,
      creditLimit,
      category,
    } = req.body;

    const customer = await prisma.customer.create({
      data: {
        code,
        name,
        type,
        email,
        phone,
        address,
        city,
        state,
        country,
        postalCode,
        taxId,
        credit: credit || 0,
        creditLimit: creditLimit || 0,
        category,
      },
    });
    res.status(201).json(customer);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create customer" });
  }
};

export const updateCustomer: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      code,
      name,
      type,
      email,
      phone,
      address,
      city,
      state,
      country,
      postalCode,
      taxId,
      credit,
      creditLimit,
      category,
    } = req.body;

    const customer = await prisma.customer.update({
      where: { id },
      data: {
        code,
        name,
        type,
        email,
        phone,
        address,
        city,
        state,
        country,
        postalCode,
        taxId,
        credit,
        creditLimit,
        category,
      },
    });
    res.json(customer);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update customer" });
  }
};

export const deleteCustomer: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.customer.delete({ where: { id } });
    res.json({ message: "Customer deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to delete customer" });
  }
};

// ================================
// CUSTOMER INTERACTIONS
// ================================

export const listInteractions: RequestHandler = async (req, res) => {
  try {
    const { customerId } = req.query;
    const interactions = await prisma.customerInteraction.findMany({
      where: customerId ? { customerId: customerId as string } : undefined,
      include: { customer: true },
      orderBy: { createdAt: "desc" },
    });
    res.json({ interactions });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch interactions" });
  }
};

export const createInteraction: RequestHandler = async (req, res) => {
  try {
    const { customerId, type, subject, description, nextAction, dueDate, owner } =
      req.body;

    const interaction = await prisma.customerInteraction.create({
      data: {
        customerId,
        type,
        subject,
        description,
        nextAction,
        dueDate: dueDate ? new Date(dueDate) : null,
        owner,
      },
      include: { customer: true },
    });
    res.status(201).json(interaction);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create interaction" });
  }
};

// ================================
// CONTRACTS
// ================================

export const listContracts: RequestHandler = async (req, res) => {
  try {
    const contracts = await prisma.contract.findMany({
      include: { customer: true },
      orderBy: { createdAt: "desc" },
    });
    res.json({ contracts });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch contracts" });
  }
};

export const getContract: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const contract = await prisma.contract.findUnique({
      where: { id },
      include: { customer: true },
    });
    if (!contract) return res.status(404).json({ error: "Contract not found" });
    res.json(contract);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch contract" });
  }
};

export const createContract: RequestHandler = async (req, res) => {
  try {
    const {
      contractNumber,
      customerId,
      title,
      description,
      startDate,
      endDate,
      value,
      currency,
      status,
      autoRenew,
      terms,
    } = req.body;

    const contract = await prisma.contract.create({
      data: {
        contractNumber,
        customerId,
        title,
        description,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        value,
        currency: currency || "IRR",
        status: status || "active",
        autoRenew: autoRenew || false,
        terms,
      },
      include: { customer: true },
    });
    res.status(201).json(contract);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create contract" });
  }
};

export const updateContract: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      contractNumber,
      title,
      description,
      startDate,
      endDate,
      value,
      currency,
      status,
      autoRenew,
      terms,
    } = req.body;

    const contract = await prisma.contract.update({
      where: { id },
      data: {
        contractNumber,
        title,
        description,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : undefined,
        value,
        currency,
        status,
        autoRenew,
        terms,
      },
      include: { customer: true },
    });
    res.json(contract);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update contract" });
  }
};

export const updateContractStatus: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const contract = await prisma.contract.update({
      where: { id },
      data: { status },
      include: { customer: true },
    });
    res.json(contract);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update contract status" });
  }
};

export const deleteContract: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.contract.delete({ where: { id } });
    res.json({ message: "Contract deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to delete contract" });
  }
};

// ================================
// SALES ORDERS
// ================================

export const listSalesOrders: RequestHandler = async (req, res) => {
  try {
    const orders = await prisma.salesOrder.findMany({
      include: {
        customer: true,
        items: true,
      },
      orderBy: { createdAt: "desc" },
    });
    res.json({ orders });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch sales orders" });
  }
};

export const getSalesOrder: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await prisma.salesOrder.findUnique({
      where: { id },
      include: {
        customer: true,
        items: true,
      },
    });
    if (!order) return res.status(404).json({ error: "Sales order not found" });
    res.json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch sales order" });
  }
};

export const createSalesOrder: RequestHandler = async (req, res) => {
  try {
    const {
      orderNumber,
      customerId,
      orderDate,
      dueDate,
      items,
      subtotal,
      tax,
      discount,
      total,
      currency,
      status,
      shippingAddress,
      notes,
    } = req.body;

    const order = await prisma.salesOrder.create({
      data: {
        orderNumber,
        customerId,
        orderDate: new Date(orderDate),
        dueDate: dueDate ? new Date(dueDate) : null,
        subtotal,
        tax,
        discount,
        total,
        currency: currency || "IRR",
        status: status || "draft",
        shippingAddress,
        notes,
        items: items
          ? {
              createMany: {
                data: items.map((item: any) => ({
                  productId: item.productId,
                  quantity: item.quantity,
                  unitPrice: item.unitPrice,
                  discount: item.discount || 0,
                  tax: item.tax || 0,
                  amount: item.amount,
                })),
              },
            }
          : undefined,
      },
      include: {
        customer: true,
        items: true,
      },
    });
    res.status(201).json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create sales order" });
  }
};

export const updateSalesOrder: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      orderNumber,
      orderDate,
      dueDate,
      subtotal,
      tax,
      discount,
      total,
      currency,
      status,
      shippingAddress,
      notes,
    } = req.body;

    const order = await prisma.salesOrder.update({
      where: { id },
      data: {
        orderNumber,
        orderDate: orderDate ? new Date(orderDate) : undefined,
        dueDate: dueDate ? new Date(dueDate) : null,
        subtotal,
        tax,
        discount,
        total,
        currency,
        status,
        shippingAddress,
        notes,
      },
      include: {
        customer: true,
        items: true,
      },
    });
    res.json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update sales order" });
  }
};

export const updateSalesOrderStatus: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const order = await prisma.salesOrder.update({
      where: { id },
      data: { status },
      include: {
        customer: true,
        items: true,
      },
    });
    res.json(order);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update sales order status" });
  }
};

export const deleteSalesOrder: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.salesOrder.delete({ where: { id } });
    res.json({ message: "Sales order deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to delete sales order" });
  }
};

// ================================
// PRICING LISTS
// ================================

export const listPricingLists: RequestHandler = async (req, res) => {
  try {
    const lists = await prisma.pricingList.findMany({
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });
    res.json({ lists });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch pricing lists" });
  }
};

export const getPricingList: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const list = await prisma.pricingList.findUnique({
      where: { id },
      include: { items: true },
    });
    if (!list) return res.status(404).json({ error: "Pricing list not found" });
    res.json(list);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch pricing list" });
  }
};

export const createPricingList: RequestHandler = async (req, res) => {
  try {
    const { name, validFrom, validTo, items, isActive } = req.body;

    const list = await prisma.pricingList.create({
      data: {
        name,
        validFrom: new Date(validFrom),
        validTo: validTo ? new Date(validTo) : null,
        isActive: isActive !== false,
        items: items
          ? {
              createMany: {
                data: items.map((item: any) => ({
                  productId: item.productId,
                  unitPrice: item.unitPrice,
                  currency: item.currency || "IRR",
                  minQuantity: item.minQuantity || 1,
                  discount: item.discount || 0,
                })),
              },
            }
          : undefined,
      },
      include: { items: true },
    });
    res.status(201).json(list);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create pricing list" });
  }
};

export const updatePricingList: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, validFrom, validTo, isActive } = req.body;

    const list = await prisma.pricingList.update({
      where: { id },
      data: {
        name,
        validFrom: validFrom ? new Date(validFrom) : undefined,
        validTo: validTo ? new Date(validTo) : null,
        isActive,
      },
      include: { items: true },
    });
    res.json(list);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update pricing list" });
  }
};

export const deletePricingList: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.pricingList.delete({ where: { id } });
    res.json({ message: "Pricing list deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to delete pricing list" });
  }
};

// ================================
// CAMPAIGNS
// ================================

export const listCampaigns: RequestHandler = async (req, res) => {
  try {
    const campaigns = await prisma.campaign.findMany({
      orderBy: { createdAt: "desc" },
    });
    res.json({ campaigns });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch campaigns" });
  }
};

export const getCampaign: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const campaign = await prisma.campaign.findUnique({
      where: { id },
    });
    if (!campaign) return res.status(404).json({ error: "Campaign not found" });
    res.json(campaign);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch campaign" });
  }
};

export const createCampaign: RequestHandler = async (req, res) => {
  try {
    const {
      name,
      type,
      startDate,
      endDate,
      targetGroup,
      content,
      status,
    } = req.body;

    const campaign = await prisma.campaign.create({
      data: {
        name,
        type,
        startDate: new Date(startDate),
        endDate: endDate ? new Date(endDate) : null,
        targetGroup: targetGroup ? JSON.stringify(targetGroup) : null,
        content,
        status: status || "draft",
      },
    });
    res.status(201).json(campaign);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create campaign" });
  }
};

export const updateCampaign: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      type,
      startDate,
      endDate,
      targetGroup,
      content,
      status,
      sentCount,
      openRate,
      clickRate,
    } = req.body;

    const campaign = await prisma.campaign.update({
      where: { id },
      data: {
        name,
        type,
        startDate: startDate ? new Date(startDate) : undefined,
        endDate: endDate ? new Date(endDate) : null,
        targetGroup: targetGroup ? JSON.stringify(targetGroup) : undefined,
        content,
        status,
        sentCount,
        openRate,
        clickRate,
      },
    });
    res.json(campaign);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update campaign" });
  }
};

export const updateCampaignStatus: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const campaign = await prisma.campaign.update({
      where: { id },
      data: { status },
    });
    res.json(campaign);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to update campaign status" });
  }
};

export const deleteCampaign: RequestHandler = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.campaign.delete({ where: { id } });
    res.json({ message: "Campaign deleted" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to delete campaign" });
  }
};

// ================================
// CRM SUMMARY REPORT
// ================================

export const getCRMSummary: RequestHandler = async (req, res) => {
  try {
    const totalCustomers = await prisma.customer.count();
    const totalContracts = await prisma.contract.count();
    const totalCampaigns = await prisma.campaign.count();
    const activeContracts = await prisma.contract.count({
      where: { status: "active" },
    });
    const activeCampaigns = await prisma.campaign.count({
      where: { status: "active" },
    });

    const recentInteractions = await prisma.customerInteraction.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      include: { customer: true },
    });

    const topCustomers = await prisma.customer.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        invoices: true,
        orders: true,
      },
    });

    res.json({
      totalCustomers,
      totalContracts,
      totalCampaigns,
      activeContracts,
      activeCampaigns,
      recentInteractions,
      topCustomers,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch CRM summary" });
  }
};
