import "dotenv/config";
import { createRequire } from "module";
import path from "path";

const require = createRequire(import.meta.url);
const express = require("express");
const cors = require("cors");
import { handleDemo } from "./routes/demo";
import { listProducts, listCategories } from "./routes/products";
import { adminSummary } from "./routes/admin";
import { login } from "./routes/auth";
import {
  zarinpalStart,
  zarinpalVerify,
  zibalStart,
  zibalVerify,
} from "./routes/payment";

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Example API routes
  app.get("/api/ping", (_req, res) => {
    const ping = process.env.PING_MESSAGE ?? "ping";
    res.json({ message: ping });
  });

  app.get("/api/demo", handleDemo);

  // E-commerce APIs
  app.get("/api/products", listProducts);
  app.get("/api/categories", listCategories);
  app.get("/api/admin/summary", adminSummary);

  // Auth
  app.post("/api/auth/login", login);

  // Payment placeholders
  app.post("/api/pay/zarinpal/start", zarinpalStart);
  app.post("/api/pay/zarinpal/verify", zarinpalVerify);
  app.post("/api/pay/zibal/start", zibalStart);
  app.post("/api/pay/zibal/verify", zibalVerify);

  // serve uploads static
  app.use(
    "/uploads",
    express.static(path.join(process.cwd(), "public", "uploads")),
  );

  // Admin API (protected)
  import("./middleware/auth").then(({ requireAuth, requireAdmin }) => {
    // Sales API
    app.get("/api/admin/orders", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/sales")
        .then((m) => m.listOrders(req, res).catch(next))
        .catch(next);
    });
    app.get("/api/admin/orders/:id", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/sales")
        .then((m) => m.getOrder(req, res).catch(next))
        .catch(next);
    });
    app.post("/api/admin/orders", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/sales")
        .then((m) => m.createOrder(req, res).catch(next))
        .catch(next);
    });
    app.put("/api/admin/orders/:id/status", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/sales")
        .then((m) => m.updateOrderStatus(req, res).catch(next))
        .catch(next);
    });
    app.delete("/api/admin/orders/:id", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/sales")
        .then((m) => m.deleteOrder(req, res).catch(next))
        .catch(next);
    });
    app.get("/api/admin/sales/stats", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/sales")
        .then((m) => m.getSalesStats(req, res).catch(next))
        .catch(next);
    });

    // Inventory API
    app.get("/api/admin/warehouses", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/inventory")
        .then((m) => m.listWarehouses(req, res).catch(next))
        .catch(next);
    });
    app.post("/api/admin/warehouses", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/inventory")
        .then((m) => m.createWarehouse(req, res).catch(next))
        .catch(next);
    });
    app.get("/api/admin/inventory", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/inventory")
        .then((m) => m.listInventory(req, res).catch(next))
        .catch(next);
    });
    app.put("/api/admin/inventory/:id", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/inventory")
        .then((m) => m.updateInventory(req, res).catch(next))
        .catch(next);
    });
    app.post("/api/admin/inventory", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/inventory")
        .then((m) => m.addToInventory(req, res).catch(next))
        .catch(next);
    });
    app.get("/api/admin/inventory/low-stock", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/inventory")
        .then((m) => m.getLowStockItems(req, res).catch(next))
        .catch(next);
    });

    // Accounting API (Chart of Accounts)
    app.get("/api/admin/accounts", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/accounting-erp")
        .then((m) => m.listChartOfAccounts(req, res).catch(next))
        .catch(next);
    });
    app.post("/api/admin/accounts", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/accounting-erp")
        .then((m) => m.createChartOfAccounts(req, res).catch(next))
        .catch(next);
    });
    app.put("/api/admin/accounts/:id", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/accounting-erp")
        .then((m) => m.updateChartOfAccounts(req, res).catch(next))
        .catch(next);
    });

    // Journal Entries
    app.get("/api/admin/journal-entries", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/accounting-erp")
        .then((m) => m.listJournalEntries(req, res).catch(next))
        .catch(next);
    });
    app.post("/api/admin/journal-entries", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/accounting-erp")
        .then((m) => m.createJournalEntry(req, res).catch(next))
        .catch(next);
    });
    app.put("/api/admin/journal-entries/:id/post", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/accounting-erp")
        .then((m) => m.postJournalEntry(req, res).catch(next))
        .catch(next);
    });

    // Invoices (AR - Accounts Receivable)
    app.get("/api/admin/invoices", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/accounting-erp")
        .then((m) => m.listInvoices(req, res).catch(next))
        .catch(next);
    });
    app.post("/api/admin/invoices", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/accounting-erp")
        .then((m) => m.createInvoice(req, res).catch(next))
        .catch(next);
    });
    app.put("/api/admin/invoices/:id/status", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/accounting-erp")
        .then((m) => m.updateInvoiceStatus(req, res).catch(next))
        .catch(next);
    });

    // Purchase Invoices (AP - Accounts Payable)
    app.get("/api/admin/purchase-invoices", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/accounting-erp")
        .then((m) => m.listPurchaseInvoices(req, res).catch(next))
        .catch(next);
    });
    app.post("/api/admin/purchase-invoices", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/accounting-erp")
        .then((m) => m.createPurchaseInvoice(req, res).catch(next))
        .catch(next);
    });
    app.put("/api/admin/purchase-invoices/:id/status", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/accounting-erp")
        .then((m) => m.updatePurchaseInvoiceStatus(req, res).catch(next))
        .catch(next);
    });

    // Fixed Assets
    app.get("/api/admin/fixed-assets", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/accounting-erp")
        .then((m) => m.listFixedAssets(req, res).catch(next))
        .catch(next);
    });
    app.post("/api/admin/fixed-assets", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/accounting-erp")
        .then((m) => m.createFixedAsset(req, res).catch(next))
        .catch(next);
    });
    app.post("/api/admin/fixed-assets/:id/depreciate", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/accounting-erp")
        .then((m) => m.recordDepreciation(req, res).catch(next))
        .catch(next);
    });

    // Accounting Reports
    app.get("/api/admin/accounting/report", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/accounting-erp")
        .then((m) => m.getAccountingReport(req, res).catch(next))
        .catch(next);
    });
    app.get("/api/admin/accounting/trial-balance", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/accounting-erp")
        .then((m) => m.getTrialBalance(req, res).catch(next))
        .catch(next);
    });

    // Treasury API
    app.get("/api/admin/cash-flows", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/treasury")
        .then((m) => m.listCashFlows(req, res).catch(next))
        .catch(next);
    });
    app.post("/api/admin/cash-flows", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/treasury")
        .then((m) => m.createCashFlow(req, res).catch(next))
        .catch(next);
    });
    app.put("/api/admin/cash-flows/:id", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/treasury")
        .then((m) => m.updateCashFlowStatus(req, res).catch(next))
        .catch(next);
    });
    app.get("/api/admin/cash-balance", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/treasury")
        .then((m) => m.getCashBalance(req, res).catch(next))
        .catch(next);
    });
    app.get("/api/admin/treasury/report", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/treasury")
        .then((m) => m.getCashFlowReport(req, res).catch(next))
        .catch(next);
    });

    // Delivery API
    app.get("/api/admin/deliveries", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/delivery")
        .then((m) => m.listDeliveries(req, res).catch(next))
        .catch(next);
    });
    app.post("/api/admin/deliveries", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/delivery")
        .then((m) => m.createDelivery(req, res).catch(next))
        .catch(next);
    });
    app.put("/api/admin/deliveries/:id", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/delivery")
        .then((m) => m.updateDeliveryStatus(req, res).catch(next))
        .catch(next);
    });
    app.get("/api/admin/deliveries/:trackingNumber/track", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/delivery")
        .then((m) => m.getDeliveryTracking(req, res).catch(next))
        .catch(next);
    });
    app.get("/api/admin/delivery/stats", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/delivery")
        .then((m) => m.getDeliveryStats(req, res).catch(next))
        .catch(next);
    });

    // Core Management API (Users, Roles, Departments, Workflows)
    app.get("/api/admin/users", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/core-management")
        .then((m) => m.listUsers(req, res).catch(next))
        .catch(next);
    });
    app.get("/api/admin/users/:id", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/core-management")
        .then((m) => m.getUser(req, res).catch(next))
        .catch(next);
    });
    app.post("/api/admin/users", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/core-management")
        .then((m) => m.createUser(req, res).catch(next))
        .catch(next);
    });
    app.put("/api/admin/users/:id", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/core-management")
        .then((m) => m.updateUser(req, res).catch(next))
        .catch(next);
    });
    app.delete("/api/admin/users/:id", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/core-management")
        .then((m) => m.deleteUser(req, res).catch(next))
        .catch(next);
    });

    app.get("/api/admin/roles", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/core-management")
        .then((m) => m.listRoles(req, res).catch(next))
        .catch(next);
    });
    app.post("/api/admin/roles", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/core-management")
        .then((m) => m.createRole(req, res).catch(next))
        .catch(next);
    });
    app.put("/api/admin/roles/:id", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/core-management")
        .then((m) => m.updateRole(req, res).catch(next))
        .catch(next);
    });
    app.delete("/api/admin/roles/:id", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/core-management")
        .then((m) => m.deleteRole(req, res).catch(next))
        .catch(next);
    });

    app.get("/api/admin/departments", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/core-management")
        .then((m) => m.listDepartments(req, res).catch(next))
        .catch(next);
    });
    app.post("/api/admin/departments", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/core-management")
        .then((m) => m.createDepartment(req, res).catch(next))
        .catch(next);
    });
    app.put("/api/admin/departments/:id", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/core-management")
        .then((m) => m.updateDepartment(req, res).catch(next))
        .catch(next);
    });
    app.delete("/api/admin/departments/:id", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/core-management")
        .then((m) => m.deleteDepartment(req, res).catch(next))
        .catch(next);
    });

    app.get("/api/admin/workflows", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/core-management")
        .then((m) => m.listWorkflows(req, res).catch(next))
        .catch(next);
    });
    app.post("/api/admin/workflows", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/core-management")
        .then((m) => m.createWorkflow(req, res).catch(next))
        .catch(next);
    });
    app.put("/api/admin/workflows/:id", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/core-management")
        .then((m) => m.updateWorkflow(req, res).catch(next))
        .catch(next);
    });
    app.delete("/api/admin/workflows/:id", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/core-management")
        .then((m) => m.deleteWorkflow(req, res).catch(next))
        .catch(next);
    });

    app.get("/api/admin/activity-logs", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/core-management")
        .then((m) => m.listActivityLogs(req, res).catch(next))
        .catch(next);
    });

    // dynamic import to avoid top-level order issues in ESM
    app.get(
      "/api/admin/products",
      requireAuth,
      requireAdmin,
      (req, res, next) => {
        require("./routes/adminApi")
          .then((m) => m.adminListProducts(req, res).catch(next))
          .catch(next);
      },
    );
    app.post(
      "/api/admin/products",
      requireAuth,
      requireAdmin,
      (req, res, next) => {
        require("./routes/adminApi")
          .then((m) => m.adminCreateProduct(req, res).catch(next))
          .catch(next);
      },
    );
    app.put(
      "/api/admin/products/:id",
      requireAuth,
      requireAdmin,
      (req, res, next) => {
        require("./routes/adminApi")
          .then((m) => m.adminUpdateProduct(req, res).catch(next))
          .catch(next);
      },
    );
    app.delete(
      "/api/admin/products/:id",
      requireAuth,
      requireAdmin,
      (req, res, next) => {
        require("./routes/adminApi")
          .then((m) => m.adminDeleteProduct(req, res).catch(next))
          .catch(next);
      },
    );

    app.get(
      "/api/admin/orders",
      requireAuth,
      requireAdmin,
      (req, res, next) => {
        require("./routes/adminApi")
          .then((m) => m.adminListOrders(req, res).catch(next))
          .catch(next);
      },
    );

    // admin update order
    app.put(
      "/api/admin/orders/:id",
      requireAuth,
      requireAdmin,
      (req, res, next) => {
        require("./routes/orders")
          .then((m) => m.updateOrderStatus(req, res).catch(next))
          .catch(next);
      },
    );

    // admin reports
    app.get("/api/admin/reports/comprehensive", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/reports")
        .then((m) => m.getComprehensiveReport(req, res).catch(next))
        .catch(next);
    });
    app.get("/api/admin/reports/sales", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/reports")
        .then((m) => m.getSalesReport(req, res).catch(next))
        .catch(next);
    });
    app.get("/api/admin/reports/inventory", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/reports")
        .then((m) => m.getInventoryReport(req, res).catch(next))
        .catch(next);
    });
    app.get("/api/admin/reports/financial", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/reports")
        .then((m) => m.getFinancialReport(req, res).catch(next))
        .catch(next);
    });
    app.get("/api/admin/reports/cashflow", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/reports")
        .then((m) => m.getCashFlowReport(req, res).catch(next))
        .catch(next);
    });
    app.get("/api/admin/reports/delivery", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/reports")
        .then((m) => m.getDeliveryReport(req, res).catch(next))
        .catch(next);
    });

    // CRM/Sales API (Customers, Contracts, Sales Orders, Campaigns, Pricing Lists, Interactions)
    app.get("/api/admin/customers", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/crm-sales")
        .then((m) => m.listCustomers(req, res).catch(next))
        .catch(next);
    });
    app.get("/api/admin/customers/:id", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/crm-sales")
        .then((m) => m.getCustomer(req, res).catch(next))
        .catch(next);
    });
    app.post("/api/admin/customers", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/crm-sales")
        .then((m) => m.createCustomer(req, res).catch(next))
        .catch(next);
    });
    app.put("/api/admin/customers/:id", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/crm-sales")
        .then((m) => m.updateCustomer(req, res).catch(next))
        .catch(next);
    });
    app.delete("/api/admin/customers/:id", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/crm-sales")
        .then((m) => m.deleteCustomer(req, res).catch(next))
        .catch(next);
    });

    // Interactions
    app.get("/api/admin/interactions", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/crm-sales")
        .then((m) => m.listInteractions(req, res).catch(next))
        .catch(next);
    });
    app.post("/api/admin/interactions", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/crm-sales")
        .then((m) => m.createInteraction(req, res).catch(next))
        .catch(next);
    });

    // Contracts
    app.get("/api/admin/contracts", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/crm-sales")
        .then((m) => m.listContracts(req, res).catch(next))
        .catch(next);
    });
    app.get("/api/admin/contracts/:id", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/crm-sales")
        .then((m) => m.getContract(req, res).catch(next))
        .catch(next);
    });
    app.post("/api/admin/contracts", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/crm-sales")
        .then((m) => m.createContract(req, res).catch(next))
        .catch(next);
    });
    app.put("/api/admin/contracts/:id", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/crm-sales")
        .then((m) => m.updateContract(req, res).catch(next))
        .catch(next);
    });
    app.put("/api/admin/contracts/:id/status", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/crm-sales")
        .then((m) => m.updateContractStatus(req, res).catch(next))
        .catch(next);
    });
    app.delete("/api/admin/contracts/:id", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/crm-sales")
        .then((m) => m.deleteContract(req, res).catch(next))
        .catch(next);
    });

    // Sales Orders
    app.get("/api/admin/sales-orders", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/crm-sales")
        .then((m) => m.listSalesOrders(req, res).catch(next))
        .catch(next);
    });
    app.get("/api/admin/sales-orders/:id", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/crm-sales")
        .then((m) => m.getSalesOrder(req, res).catch(next))
        .catch(next);
    });
    app.post("/api/admin/sales-orders", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/crm-sales")
        .then((m) => m.createSalesOrder(req, res).catch(next))
        .catch(next);
    });
    app.put("/api/admin/sales-orders/:id", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/crm-sales")
        .then((m) => m.updateSalesOrder(req, res).catch(next))
        .catch(next);
    });
    app.put("/api/admin/sales-orders/:id/status", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/crm-sales")
        .then((m) => m.updateSalesOrderStatus(req, res).catch(next))
        .catch(next);
    });
    app.delete("/api/admin/sales-orders/:id", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/crm-sales")
        .then((m) => m.deleteSalesOrder(req, res).catch(next))
        .catch(next);
    });

    // Pricing Lists
    app.get("/api/admin/pricing-lists", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/crm-sales")
        .then((m) => m.listPricingLists(req, res).catch(next))
        .catch(next);
    });
    app.get("/api/admin/pricing-lists/:id", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/crm-sales")
        .then((m) => m.getPricingList(req, res).catch(next))
        .catch(next);
    });
    app.post("/api/admin/pricing-lists", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/crm-sales")
        .then((m) => m.createPricingList(req, res).catch(next))
        .catch(next);
    });
    app.put("/api/admin/pricing-lists/:id", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/crm-sales")
        .then((m) => m.updatePricingList(req, res).catch(next))
        .catch(next);
    });
    app.delete("/api/admin/pricing-lists/:id", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/crm-sales")
        .then((m) => m.deletePricingList(req, res).catch(next))
        .catch(next);
    });

    // Campaigns
    app.get("/api/admin/campaigns", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/crm-sales")
        .then((m) => m.listCampaigns(req, res).catch(next))
        .catch(next);
    });
    app.get("/api/admin/campaigns/:id", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/crm-sales")
        .then((m) => m.getCampaign(req, res).catch(next))
        .catch(next);
    });
    app.post("/api/admin/campaigns", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/crm-sales")
        .then((m) => m.createCampaign(req, res).catch(next))
        .catch(next);
    });
    app.put("/api/admin/campaigns/:id", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/crm-sales")
        .then((m) => m.updateCampaign(req, res).catch(next))
        .catch(next);
    });
    app.put("/api/admin/campaigns/:id/status", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/crm-sales")
        .then((m) => m.updateCampaignStatus(req, res).catch(next))
        .catch(next);
    });
    app.delete("/api/admin/campaigns/:id", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/crm-sales")
        .then((m) => m.deleteCampaign(req, res).catch(next))
        .catch(next);
    });

    // CRM Summary Report
    app.get("/api/admin/crm/summary", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/crm-sales")
        .then((m) => m.getCRMSummary(req, res).catch(next))
        .catch(next);
    });

    // HR Management API (Employees, Attendance, Leaves, Payroll, Performance, Benefits)
    app.get("/api/hr/employees", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/hr-management")
        .then((m) => m.listEmployees(req, res).catch(next))
        .catch(next);
    });
    app.get("/api/hr/employees/:id", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/hr-management")
        .then((m) => m.getEmployee(req, res).catch(next))
        .catch(next);
    });
    app.post("/api/hr/employees", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/hr-management")
        .then((m) => m.createEmployee(req, res).catch(next))
        .catch(next);
    });
    app.put("/api/hr/employees/:id", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/hr-management")
        .then((m) => m.updateEmployee(req, res).catch(next))
        .catch(next);
    });
    app.delete("/api/hr/employees/:id", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/hr-management")
        .then((m) => m.deleteEmployee(req, res).catch(next))
        .catch(next);
    });

    // Attendance
    app.get("/api/hr/attendance", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/hr-management")
        .then((m) => m.listAttendance(req, res).catch(next))
        .catch(next);
    });
    app.post("/api/hr/attendance", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/hr-management")
        .then((m) => m.recordAttendance(req, res).catch(next))
        .catch(next);
    });
    app.put("/api/hr/attendance/:id", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/hr-management")
        .then((m) => m.updateAttendance(req, res).catch(next))
        .catch(next);
    });

    // Leaves
    app.get("/api/hr/leaves", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/hr-management")
        .then((m) => m.listLeaves(req, res).catch(next))
        .catch(next);
    });
    app.post("/api/hr/leaves/request", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/hr-management")
        .then((m) => m.requestLeave(req, res).catch(next))
        .catch(next);
    });
    app.put("/api/hr/leaves/:id/approve", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/hr-management")
        .then((m) => m.approveLeave(req, res).catch(next))
        .catch(next);
    });
    app.put("/api/hr/leaves/:id/reject", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/hr-management")
        .then((m) => m.rejectLeave(req, res).catch(next))
        .catch(next);
    });
    app.get("/api/hr/leaves/:employeeId/balance", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/hr-management")
        .then((m) => m.getLeaveBalance(req, res).catch(next))
        .catch(next);
    });

    // Payroll
    app.get("/api/hr/payroll", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/hr-management")
        .then((m) => m.listPayroll(req, res).catch(next))
        .catch(next);
    });
    app.post("/api/hr/payroll/calculate", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/hr-management")
        .then((m) => m.calculatePayroll(req, res).catch(next))
        .catch(next);
    });
    app.get("/api/hr/payroll/:id/salary-slip", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/hr-management")
        .then((m) => m.getSalarySLip(req, res).catch(next))
        .catch(next);
    });
    app.put("/api/hr/payroll/:id/status", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/hr-management")
        .then((m) => m.updateSalaryStatus(req, res).catch(next))
        .catch(next);
    });

    // Performance
    app.get("/api/hr/performance", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/hr-management")
        .then((m) => m.listPerformance(req, res).catch(next))
        .catch(next);
    });
    app.post("/api/hr/performance/review", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/hr-management")
        .then((m) => m.createPerformanceReview(req, res).catch(next))
        .catch(next);
    });

    // Benefits
    app.get("/api/hr/benefits", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/hr-management")
        .then((m) => m.listBenefits(req, res).catch(next))
        .catch(next);
    });
    app.post("/api/hr/benefits", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/hr-management")
        .then((m) => m.createBenefit(req, res).catch(next))
        .catch(next);
    });
    app.post("/api/hr/benefits/assign", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/hr-management")
        .then((m) => m.assignBenefit(req, res).catch(next))
        .catch(next);
    });

    // HR Reports
    app.get("/api/hr/reports/summary", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/hr-management")
        .then((m) => m.getHRSummary(req, res).catch(next))
        .catch(next);
    });
    app.get("/api/hr/reports/turnover", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/hr-management")
        .then((m) => m.getTurnoverReport(req, res).catch(next))
        .catch(next);
    });
    app.get("/api/hr/reports/salary", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/hr-management")
        .then((m) => m.getSalaryReport(req, res).catch(next))
        .catch(next);
    });
    app.get("/api/hr/reports/attendance", requireAuth, requireAdmin, (req, res, next) => {
      import("./routes/hr-management")
        .then((m) => m.getAttendanceReport(req, res).catch(next))
        .catch(next);
    });

    // admin upload
    app.post(
      "/api/admin/upload",
      requireAuth,
      requireAdmin,
      (req, res, next) => {
        require("./routes/upload")
          .then((m) => m.uploadFile(req, res).catch(next))
          .catch(next);
      },
    );
    app.get(
      "/api/admin/uploads",
      requireAuth,
      requireAdmin,
      (req, res, next) => {
        require("./routes/upload")
          .then((m) => m.listUploads(req, res).catch(next))
          .catch(next);
      },
    );
    app.delete(
      "/api/admin/uploads/:filename",
      requireAuth,
      requireAdmin,
      (req, res, next) => {
        require("./routes/upload")
          .then((m) => m.deleteUpload(req, res).catch(next))
          .catch(next);
      },
    );
  });

  // Public orders
  app.post("/api/orders", (req, res, next) => {
    require("./routes/orders")
      .then((m) => m.createOrder(req, res).catch(next))
      .catch(next);
  });
  app.get("/api/orders", (req, res, next) => {
    require("./routes/orders")
      .then((m) => m.listOrdersPublic(req, res).catch(next))
      .catch(next);
  });

  return app;
}
