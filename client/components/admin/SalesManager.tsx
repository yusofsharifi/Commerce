import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Order = any;

export default function SalesManager() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchOrders();
    fetchStats();
  }, []);

  async function fetchOrders() {
    try {
      setLoading(true);
      const res = await apiFetch("/api/admin/orders");
      setOrders(Array.isArray(res) ? res : []);
    } catch (error) {
      console.error("Failed to fetch orders:", error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchStats() {
    try {
      const res = await apiFetch("/api/admin/sales/stats");
      setStats(res);
    } catch (error) {
      console.error("Failed to fetch sales stats:", error);
    }
  }

  async function updateOrderStatus(orderId: string, status: string) {
    try {
      await apiFetch(`/api/admin/orders/${orderId}/status`, {
        method: "PUT",
        body: JSON.stringify({ status }),
      });
      fetchOrders();
    } catch (error) {
      alert("خطا در بروزرسانی سفارش");
    }
  }

  const statusColorMap: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-800",
    paid: "bg-green-100 text-green-800",
    shipped: "bg-blue-100 text-blue-800",
    delivered: "bg-emerald-100 text-emerald-800",
    cancelled: "bg-red-100 text-red-800",
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-4">سیستم فروش و سفارشات</h2>

        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card className="p-4">
              <div className="text-sm text-muted-foreground">کل سفارش‌ها</div>
              <div className="text-2xl font-bold mt-2">{stats.totalOrders}</div>
            </Card>
            <Card className="p-4">
              <div className="text-sm text-muted-foreground">سفارش‌های پرداخت شده</div>
              <div className="text-2xl font-bold mt-2">{stats.paidOrders}</div>
            </Card>
            <Card className="p-4">
              <div className="text-sm text-muted-foreground">کل درآمد</div>
              <div className="text-2xl font-bold mt-2">
                {new Intl.NumberFormat("fa-IR").format(stats.totalRevenue)}
              </div>
            </Card>
          </div>
        )}

        <div className="border rounded-lg p-4">
          <h3 className="font-semibold mb-4">لیست سفارش‌ها</h3>
          {loading ? (
            <div className="text-center py-8">درحال بارگذاری...</div>
          ) : orders.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">هیچ سفارشی موجود نیست</div>
          ) : (
            <div className="space-y-3">
              {orders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between border-b pb-3 last:border-b-0"
                >
                  <div className="flex-1">
                    <div className="font-medium">سفارش: {order.orderNumber}</div>
                    <div className="text-sm text-muted-foreground">
                      مبلغ: {new Intl.NumberFormat("fa-IR").format(order.total)} ریال
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {new Date(order.createdAt).toLocaleString("fa-IR")}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={statusColorMap[order.status] || ""}>
                      {order.status}
                    </Badge>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateOrderStatus(order.id, "paid")}
                      >
                        پرداخت
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateOrderStatus(order.id, "shipped")}
                      >
                        ارسال
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
