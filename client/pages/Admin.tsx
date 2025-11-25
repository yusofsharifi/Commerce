import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import UserManager from "@/components/admin/UserManager";
import RoleManager from "@/components/admin/RoleManager";
import DepartmentManager from "@/components/admin/DepartmentManager";
import WorkflowManager from "@/components/admin/WorkflowManager";
import SalesManager from "@/components/admin/SalesManager";
import InventoryManager from "@/components/admin/InventoryManager";
import AccountingManager from "@/components/admin/AccountingManager";
import InvoiceManager from "@/components/admin/InvoiceManager";
import TreasuryManager from "@/components/admin/TreasuryManager";
import DeliveryManager from "@/components/admin/DeliveryManager";
import ReportsManager from "@/components/admin/ReportsManager";
import ReportsCharts from "@/components/admin/ReportsCharts";
import CustomerManager from "@/components/admin/CustomerManager";
import ContractManager from "@/components/admin/ContractManager";
import CampaignManager from "@/components/admin/CampaignManager";
import PricingListManager from "@/components/admin/PricingListManager";
import EmployeeManager from "@/components/admin/EmployeeManager";
import AttendanceManager from "@/components/admin/AttendanceManager";
import LeaveManager from "@/components/admin/LeaveManager";
import PayrollManager from "@/components/admin/PayrollManager";
import PerformanceManager from "@/components/admin/PerformanceManager";
import BenefitsManager from "@/components/admin/BenefitsManager";
import HRReports from "@/components/admin/HRReports";

export default function Admin() {
  const [summary, setSummary] = useState<any>(null);

  useEffect(() => {
    fetchSummary();
  }, []);

  async function fetchSummary() {
    try {
      const s = await apiFetch("/api/admin/summary");
      setSummary(s);
    } catch (e) {
      console.error(e);
    }
  }

  return (
    <div className="space-y-6 text-right pb-12">
      <div>
        <h1 className="text-3xl font-bold">پنل مدیریت جامع</h1>
        <p className="text-muted-foreground mt-2">
          مدیریت تمام بخش‌های کسب‌وکار
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="p-4">
          <div className="text-sm text-muted-foreground">درآمد کل</div>
          <div className="mt-2 text-2xl font-bold">
            {summary?.revenue
              ? new Intl.NumberFormat("fa-IR").format(summary.revenue)
              : "-"}
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-sm text-muted-foreground">سفارش‌ها</div>
          <div className="mt-2 text-2xl font-bold">{summary?.orders || 0}</div>
        </Card>
        <Card className="p-4">
          <div className="text-sm text-muted-foreground">مشتریان</div>
          <div className="mt-2 text-2xl font-bold">
            {summary?.customers || 0}
          </div>
        </Card>
      </div>

      <ReportsCharts />

      <Tabs defaultValue="users" className="w-full">
        <TabsList className="grid grid-cols-3 md:grid-cols-22 w-full gap-1 h-auto p-1">
          <TabsTrigger value="users">کاربران</TabsTrigger>
          <TabsTrigger value="roles">نقش‌ها</TabsTrigger>
          <TabsTrigger value="departments">بخش‌ها</TabsTrigger>
          <TabsTrigger value="workflows">فرآیندها</TabsTrigger>
          <TabsTrigger value="reports">گزارشات</TabsTrigger>
          <TabsTrigger value="sales">فروش</TabsTrigger>
          <TabsTrigger value="inventory">انبار</TabsTrigger>
          <TabsTrigger value="accounting">حسابداری</TabsTrigger>
          <TabsTrigger value="treasury">خزانه</TabsTrigger>
          <TabsTrigger value="delivery">توزیع</TabsTrigger>
          <TabsTrigger value="products">محصولات</TabsTrigger>
          <TabsTrigger value="customers">مشتریان</TabsTrigger>
          <TabsTrigger value="contracts">قرارداد‌ها</TabsTrigger>
          <TabsTrigger value="campaigns">کمپین‌ها</TabsTrigger>
          <TabsTrigger value="pricing">قیمت‌ها</TabsTrigger>
          <TabsTrigger value="employees">کارکنان</TabsTrigger>
          <TabsTrigger value="attendance">حضور</TabsTrigger>
          <TabsTrigger value="leaves">مرخصی</TabsTrigger>
          <TabsTrigger value="payroll">حقوق</TabsTrigger>
          <TabsTrigger value="performance">ارزیابی</TabsTrigger>
          <TabsTrigger value="benefits">مزایا</TabsTrigger>
          <TabsTrigger value="hrreports">گزارش HR</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="mt-6">
          <UserManager />
        </TabsContent>

        <TabsContent value="roles" className="mt-6">
          <RoleManager />
        </TabsContent>

        <TabsContent value="departments" className="mt-6">
          <DepartmentManager />
        </TabsContent>

        <TabsContent value="workflows" className="mt-6">
          <WorkflowManager />
        </TabsContent>

        <TabsContent value="reports" className="mt-6">
          <ReportsManager />
        </TabsContent>

        <TabsContent value="sales" className="mt-6">
          <SalesManager />
        </TabsContent>

        <TabsContent value="inventory" className="mt-6">
          <InventoryManager />
        </TabsContent>

        <TabsContent value="accounting" className="mt-6">
          <AccountingManager />
        </TabsContent>

        <TabsContent value="treasury" className="mt-6">
          <TreasuryManager />
        </TabsContent>

        <TabsContent value="delivery" className="mt-6">
          <DeliveryManager />
        </TabsContent>

        <TabsContent value="products" className="mt-6">
          <ProductsTab />
        </TabsContent>

        <TabsContent value="customers" className="mt-6">
          <CustomerManager />
        </TabsContent>

        <TabsContent value="contracts" className="mt-6">
          <ContractManager />
        </TabsContent>

        <TabsContent value="campaigns" className="mt-6">
          <CampaignManager />
        </TabsContent>

        <TabsContent value="pricing" className="mt-6">
          <PricingListManager />
        </TabsContent>

        <TabsContent value="employees" className="mt-6">
          <EmployeeManager />
        </TabsContent>

        <TabsContent value="attendance" className="mt-6">
          <AttendanceManager />
        </TabsContent>

        <TabsContent value="leaves" className="mt-6">
          <LeaveManager />
        </TabsContent>

        <TabsContent value="payroll" className="mt-6">
          <PayrollManager />
        </TabsContent>

        <TabsContent value="performance" className="mt-6">
          <PerformanceManager />
        </TabsContent>

        <TabsContent value="benefits" className="mt-6">
          <BenefitsManager />
        </TabsContent>

        <TabsContent value="hrreports" className="mt-6">
          <HRReports />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function ProductsTab() {
  const [products, setProducts] = useState<any[]>([]);
  const [editing, setEditing] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    try {
      const res = await apiFetch("/api/admin/products");
      setProducts(res.products || []);
    } catch (e) {
      console.error(e);
    }
  }

  async function saveProduct(e: any) {
    e.preventDefault();
    const form = new FormData(e.target);
    const payload: any = Object.fromEntries(form as any);
    try {
      setLoading(true);
      if (editing) {
        await apiFetch(`/api/admin/products/${editing.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch("/api/admin/products", {
          method: "POST",
          body: JSON.stringify(payload),
        });
      }
      await fetchProducts();
      setEditing(null);
    } catch (err) {
      alert("خطا");
    } finally {
      setLoading(false);
    }
  }

  async function delProduct(id: string) {
    if (!confirm("حذف شود؟")) return;
    try {
      await apiFetch(`/api/admin/products/${id}`, { method: "DELETE" });
      fetchProducts();
    } catch (e) {
      console.error(e);
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">مدیریت محصولات</h2>
        <button
          className="bg-primary text-primary-foreground px-4 py-2 rounded-md"
          onClick={() =>
            setEditing({
              title: "",
              price: 0,
              description: "",
              currency: "IRR",
              image: "",
              rating: 4.5,
              categoryId: "",
            })
          }
        >
          افزودن محصول
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {products.map((p) => (
          <div key={p.id} className="rounded-lg border bg-card p-3">
            <div className="flex items-center gap-3">
              <img
                src={p.image}
                alt={p.title}
                className="h-16 w-16 rounded-md object-cover"
              />
              <div className="flex-1">
                <div className="font-semibold">{p.title}</div>
                <div className="text-sm text-muted-foreground">
                  {new Intl.NumberFormat("fa-IR").format(p.price)}
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <button
                  className="bg-secondary text-secondary-foreground px-2 py-1 text-sm rounded"
                  onClick={() => setEditing(p)}
                >
                  ویرایش
                </button>
                <button
                  className="bg-destructive text-destructive-foreground px-2 py-1 text-sm rounded"
                  onClick={() => delProduct(p.id)}
                >
                  حذف
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="mt-4 rounded-lg border bg-background p-4">
          <form onSubmit={saveProduct} className="space-y-3">
            <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
              <div className="text-right">
                <label className="block text-sm font-medium mb-1">عنوان</label>
                <input
                  className="w-full border rounded px-2 py-1"
                  name="title"
                  defaultValue={editing.title}
                />
              </div>
              <div className="text-right">
                <label className="block text-sm font-medium mb-1">قیمت</label>
                <input
                  className="w-full border rounded px-2 py-1"
                  name="price"
                  type="number"
                  defaultValue={editing.price}
                />
              </div>
            </div>
            <div className="text-right">
              <label className="block text-sm font-medium mb-1">توضیحات</label>
              <input
                className="w-full border rounded px-2 py-1"
                name="description"
                defaultValue={editing.description}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                className="border rounded px-2 py-1"
                name="image"
                value={editing.image}
                onChange={(e: any) =>
                  setEditing({ ...editing, image: e.target.value })
                }
                placeholder="image url"
              />
              <input
                className="border rounded px-2 py-1"
                name="currency"
                defaultValue={editing.currency || "IRR"}
              />
            </div>

            <div className="text-right">
              <label className="block text-sm font-medium mb-1">
                آپلود تصویر
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  try {
                    const token = localStorage.getItem("token");
                    const fd = new FormData();
                    fd.append("file", file);
                    const res = await fetch("/api/admin/upload", {
                      method: "POST",
                      headers: token
                        ? { Authorization: `Bearer ${token}` }
                        : undefined,
                      body: fd,
                    });
                    if (!res.ok) throw new Error("upload failed");
                    const data = await res.json();
                    setEditing({ ...editing, image: data.url });
                  } catch (err) {
                    alert("بارگذاری تصویر موفقیت آمیز نبود");
                  }
                }}
              />
              {editing.image && (
                <img
                  src={editing.image}
                  alt="preview"
                  className="mt-2 h-20 w-20 rounded-md object-cover"
                />
              )}
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                className="bg-secondary text-secondary-foreground px-4 py-2 rounded"
                onClick={() => setEditing(null)}
              >
                لغو
              </button>
              <button
                type="submit"
                disabled={loading}
                className="bg-primary text-primary-foreground px-4 py-2 rounded disabled:opacity-50"
              >
                {loading ? "در حال ذخیره..." : "ذخیره"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
