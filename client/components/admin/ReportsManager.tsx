import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

type ReportData = any;

export default function ReportsManager() {
  const [report, setReport] = useState<ReportData>(null);
  const [salesReport, setSalesReport] = useState<any>(null);
  const [inventoryReport, setInventoryReport] = useState<any>(null);
  const [financialReport, setFinancialReport] = useState<any>(null);
  const [cashflowReport, setCashflowReport] = useState<any>(null);
  const [deliveryReport, setDeliveryReport] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchAllReports();
  }, []);

  async function fetchAllReports() {
    try {
      setLoading(true);
      const [comp, sales, inv, fin, cf, del] = await Promise.all([
        apiFetch("/api/admin/reports/comprehensive"),
        apiFetch("/api/admin/reports/sales"),
        apiFetch("/api/admin/reports/inventory"),
        apiFetch("/api/admin/reports/financial"),
        apiFetch("/api/admin/reports/cashflow"),
        apiFetch("/api/admin/reports/delivery"),
      ]);
      setReport(comp);
      setSalesReport(sales);
      setInventoryReport(inv);
      setFinancialReport(fin);
      setCashflowReport(cf);
      setDeliveryReport(del);
    } catch (error) {
      console.error("Failed to fetch reports:", error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <div className="text-center py-12">درحال بارگذاری گزارشات...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-4">گزارشات مدیریتی جامع</h2>
        <p className="text-muted-foreground mb-6">
          آمار و تحلیل جامع تمام بخش‌های کسب‌وکار
        </p>
      </div>

      {report && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-4 bg-gradient-to-br from-blue-50 to-blue-100">
            <div className="text-sm text-blue-700 font-medium">کل سفارش‌ها</div>
            <div className="text-3xl font-bold text-blue-900 mt-2">
              {report.summary.totalOrders}
            </div>
          </Card>
          <Card className="p-4 bg-gradient-to-br from-green-50 to-green-100">
            <div className="text-sm text-green-700 font-medium">کل درآمد</div>
            <div className="text-3xl font-bold text-green-900 mt-2">
              {new Intl.NumberFormat("fa-IR", {
                notation: "compact",
                maximumFractionDigits: 1,
              }).format(report.summary.totalRevenue)}
            </div>
          </Card>
          <Card className="p-4 bg-gradient-to-br from-purple-50 to-purple-100">
            <div className="text-sm text-purple-700 font-medium">درآمد خالص</div>
            <div className="text-3xl font-bold text-purple-900 mt-2">
              {new Intl.NumberFormat("fa-IR", {
                notation: "compact",
                maximumFractionDigits: 1,
              }).format(report.summary.netProfit)}
            </div>
          </Card>
          <Card className="p-4 bg-gradient-to-br from-amber-50 to-amber-100">
            <div className="text-sm text-amber-700 font-medium">موجودی نقدی</div>
            <div className="text-3xl font-bold text-amber-900 mt-2">
              {new Intl.NumberFormat("fa-IR", {
                notation: "compact",
                maximumFractionDigits: 1,
              }).format(report.summary.cashBalance)}
            </div>
          </Card>
        </div>
      )}

      {report?.inventoryAlerts?.lowStockCount > 0 && (
        <Card className="p-4 bg-red-50 border-red-200">
          <div className="text-red-900 font-semibold">
            ⚠️ {report.inventoryAlerts.lowStockCount} محصول کم‌موجود است
          </div>
        </Card>
      )}

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid grid-cols-3 md:grid-cols-6 gap-1 w-full">
          <TabsTrigger value="overview">نمای کلی</TabsTrigger>
          <TabsTrigger value="sales">فروش</TabsTrigger>
          <TabsTrigger value="inventory">انبار</TabsTrigger>
          <TabsTrigger value="financial">مالی</TabsTrigger>
          <TabsTrigger value="cashflow">نقدی</TabsTrigger>
          <TabsTrigger value="delivery">توزیع</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="p-6">
              <h3 className="font-semibold mb-4">وضعیت سفارش‌ها</h3>
              <div className="space-y-3">
                {report?.orderStatus?.map((status: any) => (
                  <div key={status.status} className="flex justify-between items-center">
                    <span className="text-sm">{status.status}</span>
                    <Badge>{status._count}</Badge>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-6">
              <h3 className="font-semibold mb-4">وضعیت تحویل‌ها</h3>
              <div className="space-y-3">
                {report?.deliveryStatus?.map((status: any) => (
                  <div key={status.status} className="flex justify-between items-center">
                    <span className="text-sm">{status.status}</span>
                    <Badge>{status._count}</Badge>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <Card className="p-6">
            <h3 className="font-semibold mb-4">خلاصه مالی</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <div className="text-sm text-muted-foreground">کل درآمد</div>
                <div className="text-2xl font-bold text-green-600 mt-1">
                  {new Intl.NumberFormat("fa-IR").format(report?.financials?.income || 0)}
                </div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">کل هزینه</div>
                <div className="text-2xl font-bold text-red-600 mt-1">
                  {new Intl.NumberFormat("fa-IR").format(report?.financials?.expense || 0)}
                </div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">درآمد خالص</div>
                <div
                  className={`text-2xl font-bold mt-1 ${
                    (report?.financials?.netProfit || 0) >= 0
                      ? "text-blue-600"
                      : "text-red-600"
                  }`}
                >
                  {new Intl.NumberFormat("fa-IR").format(
                    report?.financials?.netProfit || 0
                  )}
                </div>
              </div>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="sales" className="space-y-6 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-6">
              <div className="text-sm text-muted-foreground">کل سفارش‌ها</div>
              <div className="text-3xl font-bold mt-2">{salesReport?.totalOrders || 0}</div>
            </Card>
            <Card className="p-6">
              <div className="text-sm text-muted-foreground">میانگین سفارش</div>
              <div className="text-3xl font-bold mt-2">
                {new Intl.NumberFormat("fa-IR", {
                  notation: "compact",
                }).format(salesReport?.avgOrderValue || 0)}
              </div>
            </Card>
            <Card className="p-6">
              <div className="text-sm text-muted-foreground">کل درآمد فروش</div>
              <div className="text-3xl font-bold mt-2 text-green-600">
                {new Intl.NumberFormat("fa-IR", {
                  notation: "compact",
                }).format(
                  Object.values(salesReport?.totalByStatus || {}).reduce(
                    (a: number, b: any) => a + b,
                    0
                  )
                )}
              </div>
            </Card>
          </div>

          <Card className="p-6">
            <h3 className="font-semibold mb-4">تفکیک سفارش‌ها بر حسب وضعیت</h3>
            <div className="space-y-3">
              {Object.entries(salesReport?.byStatus || {}).map(([status, count]) => (
                <div key={status} className="flex justify-between items-center border-b pb-2">
                  <span>{status}</span>
                  <span className="font-bold">{count as number}</span>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="inventory" className="space-y-6 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-6">
              <div className="text-sm text-muted-foreground">کل موجودی</div>
              <div className="text-3xl font-bold mt-2">
                {inventoryReport?.totalValue || 0}
              </div>
            </Card>
            <Card className="p-6 bg-yellow-50">
              <div className="text-sm text-yellow-700 font-medium">کم‌موجود</div>
              <div className="text-3xl font-bold mt-2 text-yellow-900">
                {inventoryReport?.lowStock?.count || 0}
              </div>
            </Card>
            <Card className="p-6 bg-red-50">
              <div className="text-sm text-red-700 font-medium">اضافه‌موجود</div>
              <div className="text-3xl font-bold mt-2 text-red-900">
                {inventoryReport?.overStock?.count || 0}
              </div>
            </Card>
          </div>

          {inventoryReport?.alerts && inventoryReport.alerts.length > 0 && (
            <Card className="p-6">
              <h3 className="font-semibold mb-4">اخطارات موجودی</h3>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {inventoryReport.alerts.map((item: any, idx: number) => (
                  <div key={idx} className="text-sm border-b pb-2 last:border-b-0">
                    <div className="font-medium">محصول {item.productId}</div>
                    <div className="text-muted-foreground">
                      موجود: {item.quantity} (حداقل: {item.minLevel}, حداکثر: {item.maxLevel})
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="financial" className="space-y-6 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-6 bg-green-50">
              <div className="text-sm text-green-700 font-medium">کل درآمد</div>
              <div className="text-3xl font-bold mt-2 text-green-900">
                {new Intl.NumberFormat("fa-IR", {
                  notation: "compact",
                }).format(financialReport?.summary?.totalIncome || 0)}
              </div>
            </Card>
            <Card className="p-6 bg-red-50">
              <div className="text-sm text-red-700 font-medium">کل هزینه</div>
              <div className="text-3xl font-bold mt-2 text-red-900">
                {new Intl.NumberFormat("fa-IR", {
                  notation: "compact",
                }).format(financialReport?.summary?.totalExpense || 0)}
              </div>
            </Card>
            <Card className="p-6 bg-blue-50">
              <div className="text-sm text-blue-700 font-medium">درآمد خالص</div>
              <div className="text-3xl font-bold mt-2 text-blue-900">
                {new Intl.NumberFormat("fa-IR", {
                  notation: "compact",
                }).format(financialReport?.summary?.netProfit || 0)}
              </div>
            </Card>
          </div>

          <Card className="p-6">
            <h3 className="font-semibold mb-4">حساب‌های مالی</h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {financialReport?.accounts?.map((account: any) => (
                <div key={account.id} className="flex justify-between items-center border-b pb-2">
                  <div>
                    <div className="font-medium">{account.name}</div>
                    <div className="text-sm text-muted-foreground">{account.type}</div>
                  </div>
                  <div className="font-bold">
                    {new Intl.NumberFormat("fa-IR").format(account.balance)}
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="cashflow" className="space-y-6 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-6">
              <div className="text-sm text-muted-foreground">موجودی نقدی</div>
              <div className="text-3xl font-bold mt-2">
                {new Intl.NumberFormat("fa-IR", {
                  notation: "compact",
                }).format(cashflowReport?.currentBalance || 0)}
              </div>
            </Card>
            <Card className="p-6 bg-green-50">
              <div className="text-sm text-green-700 font-medium">کل دریافت</div>
              <div className="text-3xl font-bold mt-2 text-green-900">
                {new Intl.NumberFormat("fa-IR", {
                  notation: "compact",
                }).format(cashflowReport?.summary?.totalIncome || 0)}
              </div>
            </Card>
            <Card className="p-6 bg-red-50">
              <div className="text-sm text-red-700 font-medium">کل پرداخت</div>
              <div className="text-3xl font-bold mt-2 text-red-900">
                {new Intl.NumberFormat("fa-IR", {
                  notation: "compact",
                }).format(cashflowReport?.summary?.totalExpense || 0)}
              </div>
            </Card>
          </div>

          <Card className="p-6">
            <h3 className="font-semibold mb-4">دسته‌بندی جریان نقدی</h3>
            <div className="space-y-2">
              {Object.entries(cashflowReport?.byCategory || {}).map(
                ([category, data]: [string, any]) => (
                  <div key={category} className="border-b pb-2">
                    <div className="font-medium">{category}</div>
                    <div className="flex justify-between text-sm mt-1">
                      <span className="text-green-600">
                        دریافت: {new Intl.NumberFormat("fa-IR").format(data.income)}
                      </span>
                      <span className="text-red-600">
                        پرداخت: {new Intl.NumberFormat("fa-IR").format(data.expense)}
                      </span>
                    </div>
                  </div>
                )
              )}
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="delivery" className="space-y-6 mt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="p-6">
              <div className="text-sm text-muted-foreground">کل تحویل‌ها</div>
              <div className="text-3xl font-bold mt-2">{deliveryReport?.totalDeliveries || 0}</div>
            </Card>
            <Card className="p-6 bg-green-50">
              <div className="text-sm text-green-700 font-medium">نرخ موفقیت</div>
              <div className="text-3xl font-bold mt-2 text-green-900">
                {(deliveryReport?.successRate || 0).toFixed(1)}%
              </div>
            </Card>
          </div>

          <Card className="p-6">
            <h3 className="font-semibold mb-4">تفکیک بر حسب شرکت حمل‌ونقل</h3>
            <div className="space-y-2">
              {Object.entries(deliveryReport?.byShipper || {}).map(([shipper, count]) => (
                <div key={shipper} className="flex justify-between items-center border-b pb-2">
                  <span>{shipper}</span>
                  <Badge>{count as number}</Badge>
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
