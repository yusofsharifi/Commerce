import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Delivery = any;

export default function DeliveryManager() {
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [newDelivery, setNewDelivery] = useState({
    orderId: "",
    shipper: "",
    estimatedDate: "",
    notes: "",
  });
  const [trackingNumber, setTrackingNumber] = useState("");
  const [trackingData, setTrackingData] = useState<any>(null);

  useEffect(() => {
    fetchDeliveries();
    fetchStats();
  }, []);

  async function fetchDeliveries() {
    try {
      setLoading(true);
      const res = await apiFetch("/api/admin/deliveries");
      setDeliveries(Array.isArray(res) ? res : []);
    } catch (error) {
      console.error("Failed to fetch deliveries:", error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchStats() {
    try {
      const res = await apiFetch("/api/admin/delivery/stats");
      setStats(res);
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    }
  }

  async function createDelivery() {
    if (!newDelivery.orderId || !newDelivery.shipper) {
      alert("لطفا تمام فیلدها را پر کنید");
      return;
    }
    try {
      await apiFetch("/api/admin/deliveries", {
        method: "POST",
        body: JSON.stringify(newDelivery),
      });
      fetchDeliveries();
      fetchStats();
      setNewDelivery({
        orderId: "",
        shipper: "",
        estimatedDate: "",
        notes: "",
      });
    } catch (error) {
      alert("خطا در ایجاد تحو��ل");
    }
  }

  async function updateDeliveryStatus(deliveryId: string, status: string) {
    try {
      await apiFetch(`/api/admin/deliveries/${deliveryId}`, {
        method: "PUT",
        body: JSON.stringify({ status }),
      });
      fetchDeliveries();
      fetchStats();
    } catch (error) {
      alert("خطا در بروزرسانی وضعیت");
    }
  }

  async function trackDelivery() {
    if (!trackingNumber) {
      alert("لطفا شماره ردیابی وارد کنید");
      return;
    }
    try {
      const res = await apiFetch(
        `/api/admin/deliveries/${trackingNumber}/track`
      );
      setTrackingData(res);
    } catch (error) {
      alert("ردیابی موفقیت‌آمیز نبود");
    }
  }

  const statusColorMap: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-800",
    in_transit: "bg-blue-100 text-blue-800",
    delivered: "bg-green-100 text-green-800",
    failed: "bg-red-100 text-red-800",
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-4">سیستم توزیع و تحویل</h2>

        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card className="p-4">
              <div className="text-sm text-muted-foreground">کل تحویل‌ها</div>
              <div className="text-2xl font-bold mt-2">{stats.total}</div>
            </Card>
            <Card className="p-4">
              <div className="text-sm text-muted-foreground">در انتظار</div>
              <div className="text-2xl font-bold mt-2 text-yellow-600">
                {stats.pending}
              </div>
            </Card>
            <Card className="p-4">
              <div className="text-sm text-muted-foreground">در حال حمل</div>
              <div className="text-2xl font-bold mt-2 text-blue-600">
                {stats.inTransit}
              </div>
            </Card>
            <Card className="p-4">
              <div className="text-sm text-muted-foreground">تحویل شده</div>
              <div className="text-2xl font-bold mt-2 text-green-600">
                {stats.delivered}
              </div>
            </Card>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="border rounded-lg p-4">
            <h3 className="font-semibold mb-4">ایجاد تحویل جدید</h3>
            <div className="space-y-3">
              <Input
                placeholder="شناسه سفارش"
                value={newDelivery.orderId}
                onChange={(e) =>
                  setNewDelivery({ ...newDelivery, orderId: e.target.value })
                }
              />
              <Input
                placeholder="شرکت حمل‌ونقل"
                value={newDelivery.shipper}
                onChange={(e) =>
                  setNewDelivery({ ...newDelivery, shipper: e.target.value })
                }
              />
              <Input
                type="date"
                value={newDelivery.estimatedDate}
                onChange={(e) =>
                  setNewDelivery({
                    ...newDelivery,
                    estimatedDate: e.target.value,
                  })
                }
              />
              <Input
                placeholder="یادداشت"
                value={newDelivery.notes}
                onChange={(e) =>
                  setNewDelivery({ ...newDelivery, notes: e.target.value })
                }
              />
              <Button onClick={createDelivery} className="w-full">
                ایجاد تحویل
              </Button>
            </div>
          </div>

          <div className="border rounded-lg p-4">
            <h3 className="font-semibold mb-4">ردیابی تحویل</h3>
            <div className="space-y-3">
              <div className="flex gap-2">
                <Input
                  placeholder="شماره ردیابی"
                  value={trackingNumber}
                  onChange={(e) => setTrackingNumber(e.target.value)}
                />
                <Button onClick={trackDelivery} className="px-4">
                  جستجو
                </Button>
              </div>
              {trackingData && (
                <div className="border-t pt-3 mt-3">
                  <div className="mb-3">
                    <div className="font-medium">
                      سفارش: {trackingData.delivery.orderId}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      شرکت: {trackingData.delivery.shipper}
                    </div>
                    <Badge className={statusColorMap[trackingData.delivery.status] || ""}>
                      {trackingData.delivery.status}
                    </Badge>
                  </div>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {trackingData.tracking.map((t: any, idx: number) => (
                      <div key={idx} className="text-sm border-l-2 border-primary pl-3">
                        <div className="font-medium">
                          {new Date(t.timestamp).toLocaleString("fa-IR")}
                        </div>
                        <div className="text-muted-foreground">{t.status}</div>
                        {t.location && (
                          <div className="text-muted-foreground">📍 {t.location}</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="border rounded-lg p-4">
          <h3 className="font-semibold mb-4">لیست تحویل‌ها</h3>
          {loading ? (
            <div className="text-center py-8">درحال بارگذاری...</div>
          ) : deliveries.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              هیچ تحویلی موجود نیست
            </div>
          ) : (
            <div className="space-y-3">
              {deliveries.map((delivery) => (
                <div
                  key={delivery.id}
                  className="flex items-center justify-between border-b pb-3 last:border-b-0"
                >
                  <div className="flex-1">
                    <div className="font-medium">
                      ردیابی: {delivery.trackingNumber}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      سفارش: {delivery.orderId} | شرکت: {delivery.shipper}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {delivery.estimatedDate &&
                        `تاریخ تخمینی: ${new Date(delivery.estimatedDate).toLocaleDateString("fa-IR")}`}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={statusColorMap[delivery.status] || ""}>
                      {delivery.status}
                    </Badge>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          updateDeliveryStatus(delivery.id, "in_transit")
                        }
                      >
                        درحال حمل
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          updateDeliveryStatus(delivery.id, "delivered")
                        }
                      >
                        تحویل شد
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
