import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type CashFlow = any;

export default function TreasuryManager() {
  const [cashFlows, setCashFlows] = useState<CashFlow[]>([]);
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [newFlow, setNewFlow] = useState({
    date: new Date().toISOString().split("T")[0],
    type: "income",
    amount: 0,
    category: "",
    description: "",
    paymentMethod: "cash",
    reference: "",
  });

  useEffect(() => {
    fetchCashFlows();
    fetchReport();
  }, []);

  async function fetchCashFlows() {
    try {
      setLoading(true);
      const res = await apiFetch("/api/admin/cash-flows");
      setCashFlows(Array.isArray(res) ? res : []);
    } catch (error) {
      console.error("Failed to fetch cash flows:", error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchReport() {
    try {
      const res = await apiFetch("/api/admin/treasury/report");
      setReport(res);
    } catch (error) {
      console.error("Failed to fetch report:", error);
    }
  }

  async function addCashFlow() {
    if (
      !newFlow.description ||
      !newFlow.category ||
      newFlow.amount <= 0
    ) {
      alert("لطفا تمام فیلدها را پر کنید");
      return;
    }
    try {
      await apiFetch("/api/admin/cash-flows", {
        method: "POST",
        body: JSON.stringify(newFlow),
      });
      fetchCashFlows();
      fetchReport();
      setNewFlow({
        date: new Date().toISOString().split("T")[0],
        type: "income",
        amount: 0,
        category: "",
        description: "",
        paymentMethod: "cash",
        reference: "",
      });
    } catch (error) {
      alert("خطا در افزودن جریان نقدی");
    }
  }

  async function confirmCashFlow(id: string) {
    try {
      await apiFetch(`/api/admin/cash-flows/${id}`, {
        method: "PUT",
        body: JSON.stringify({ status: "confirmed" }),
      });
      fetchCashFlows();
      fetchReport();
    } catch (error) {
      alert("خطا در تأیید جریان نقدی");
    }
  }

  const typeColorMap: Record<string, string> = {
    income: "bg-green-100 text-green-800",
    expense: "bg-red-100 text-red-800",
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-4">سیستم خزانه داری</h2>

        {report && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card className="p-4">
              <div className="text-sm text-muted-foreground">موجودی نقدی</div>
              <div className="text-2xl font-bold mt-2 text-blue-600">
                {new Intl.NumberFormat("fa-IR").format(report.currentBalance)}
              </div>
            </Card>
            <Card className="p-4">
              <div className="text-sm text-muted-foreground">کل دریافت</div>
              <div className="text-2xl font-bold mt-2 text-green-600">
                {new Intl.NumberFormat("fa-IR").format(report.income)}
              </div>
            </Card>
            <Card className="p-4">
              <div className="text-sm text-muted-foreground">کل پرداخت</div>
              <div className="text-2xl font-bold mt-2 text-red-600">
                {new Intl.NumberFormat("fa-IR").format(report.expense)}
              </div>
            </Card>
            <Card className="p-4">
              <div className="text-sm text-muted-foreground">خالص جریان</div>
              <div className={`text-2xl font-bold mt-2 ${
                report.netFlow >= 0 ? "text-green-600" : "text-red-600"
              }`}>
                {new Intl.NumberFormat("fa-IR").format(report.netFlow)}
              </div>
            </Card>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="border rounded-lg p-4">
            <h3 className="font-semibold mb-4">تفکیک دسته‌بندی</h3>
            <div className="space-y-2">
              {report?.byCategory && Object.entries(report.byCategory).map(([category, amount]) => (
                <div
                  key={category}
                  className="flex justify-between items-center border-b pb-2"
                >
                  <div className="font-medium">{category}</div>
                  <div className={`text-lg font-bold ${
                    (amount as number) >= 0 ? "text-green-600" : "text-red-600"
                  }`}>
                    {new Intl.NumberFormat("fa-IR").format(amount as number)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="border rounded-lg p-4">
            <h3 className="font-semibold mb-4">ثبت جریان نقدی جدید</h3>
            <div className="space-y-3">
              <Input
                type="date"
                value={newFlow.date}
                onChange={(e) => setNewFlow({ ...newFlow, date: e.target.value })}
              />
              <select
                className="w-full border rounded px-2 py-2"
                value={newFlow.type}
                onChange={(e) => setNewFlow({ ...newFlow, type: e.target.value })}
              >
                <option value="income">دریافت</option>
                <option value="expense">پرداخت</option>
              </select>
              <Input
                placeholder="مبلغ"
                type="number"
                value={newFlow.amount}
                onChange={(e) =>
                  setNewFlow({ ...newFlow, amount: parseInt(e.target.value) })
                }
              />
              <Input
                placeholder="دسته‌بندی"
                value={newFlow.category}
                onChange={(e) =>
                  setNewFlow({ ...newFlow, category: e.target.value })
                }
              />
              <Input
                placeholder="توضیح"
                value={newFlow.description}
                onChange={(e) =>
                  setNewFlow({ ...newFlow, description: e.target.value })
                }
              />
              <select
                className="w-full border rounded px-2 py-2"
                value={newFlow.paymentMethod}
                onChange={(e) =>
                  setNewFlow({ ...newFlow, paymentMethod: e.target.value })
                }
              >
                <option value="cash">نقدی</option>
                <option value="bank">بانکی</option>
                <option value="check">چک</option>
              </select>
              <Button onClick={addCashFlow} className="w-full">
                ثبت جریان
              </Button>
            </div>
          </div>
        </div>

        <div className="border rounded-lg p-4">
          <h3 className="font-semibold mb-4">جریان‌های نقدی اخیر</h3>
          {loading ? (
            <div className="text-center py-8">درحال بارگذاری...</div>
          ) : cashFlows.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              هیچ جریان نقدی موجود نیست
            </div>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {cashFlows.map((flow) => (
                <div
                  key={flow.id}
                  className="flex items-center justify-between border-b pb-3 last:border-b-0"
                >
                  <div className="flex-1">
                    <div className="font-medium">{flow.description}</div>
                    <div className="text-sm text-muted-foreground">
                      {flow.category} • {flow.paymentMethod} •{" "}
                      {new Date(flow.date).toLocaleDateString("fa-IR")}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={typeColorMap[flow.type] || ""}>
                      {new Intl.NumberFormat("fa-IR").format(flow.amount)}
                    </Badge>
                    <Badge
                      className={
                        flow.status === "confirmed"
                          ? "bg-green-100 text-green-800"
                          : "bg-yellow-100 text-yellow-800"
                      }
                    >
                      {flow.status}
                    </Badge>
                    {flow.status !== "confirmed" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => confirmCashFlow(flow.id)}
                      >
                        تأیید
                      </Button>
                    )}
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
