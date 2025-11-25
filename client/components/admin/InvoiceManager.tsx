import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit2, Trash2, FileText } from "lucide-react";

interface Invoice {
  id: string;
  invoiceNumber: string;
  customerId: string;
  customer?: { name: string };
  issueDate: string;
  dueDate: string;
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  currency: string;
  status: string;
  notes?: string;
  items?: any[];
}

export default function InvoiceManager() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    customerId: "",
    issueDate: new Date().toISOString().split("T")[0],
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
      .toISOString()
      .split("T")[0],
    items: [{ productId: "", quantity: 1, unitPrice: 0, discount: 0, tax: 0 }],
    discount: 0,
    tax: 0,
    notes: "",
  });

  useEffect(() => {
    fetchInvoices();
    fetchCustomers();
  }, []);

  async function fetchInvoices() {
    try {
      setLoading(true);
      const data = await apiFetch("/api/admin/invoices");
      setInvoices(data);
    } catch (error) {
      console.error("Failed to fetch invoices:", error);
      toast({
        title: "خطا",
        description: "خطا در دریافت فاکتورها",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  async function fetchCustomers() {
    try {
      // This would be a separate API endpoint to fetch customers
      const data = await apiFetch("/api/admin/customers");
      setCustomers(data);
    } catch (error) {
      console.error("Failed to fetch customers");
    }
  }

  async function handleSaveInvoice() {
    try {
      if (!formData.customerId || formData.items.length === 0) {
        toast({
          title: "خطا",
          description: "مشتری و حد��قل یک سطر در فاکتور الزامی است",
          variant: "destructive",
        });
        return;
      }

      const items = formData.items.map((item) => ({
        ...item,
        amount: item.quantity * item.unitPrice,
      }));

      const payload = {
        customerId: formData.customerId,
        issueDate: formData.issueDate,
        dueDate: formData.dueDate,
        items,
        discount: formData.discount,
        tax: formData.tax,
        notes: formData.notes,
      };

      if (editingInvoice) {
        await apiFetch(`/api/admin/invoices/${editingInvoice.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        toast({ title: "موفق", description: "فاکتور به‌روز شد" });
      } else {
        await apiFetch("/api/admin/invoices", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast({ title: "موفق", description: "فاکتور جدید ایجاد شد" });
      }
      setIsDialogOpen(false);
      setEditingInvoice(null);
      resetForm();
      fetchInvoices();
    } catch (error) {
      toast({
        title: "خطا",
        description: "خطا در ذخیره فاکتور",
        variant: "destructive",
      });
    }
  }

  async function handleUpdateStatus(id: string, status: string) {
    try {
      await apiFetch(`/api/admin/invoices/${id}/status`, {
        method: "PUT",
        body: JSON.stringify({ status }),
      });
      toast({ title: "موفق", description: "وضعیت فاکتور به‌روز شد" });
      fetchInvoices();
    } catch (error) {
      toast({
        title: "خطا",
        description: "خطا در به‌روزرسانی وضعیت",
        variant: "destructive",
      });
    }
  }

  function resetForm() {
    setFormData({
      customerId: "",
      issueDate: new Date().toISOString().split("T")[0],
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split("T")[0],
      items: [{ productId: "", quantity: 1, unitPrice: 0, discount: 0, tax: 0 }],
      discount: 0,
      tax: 0,
      notes: "",
    });
  }

  function addItem() {
    setFormData({
      ...formData,
      items: [
        ...formData.items,
        { productId: "", quantity: 1, unitPrice: 0, discount: 0, tax: 0 },
      ],
    });
  }

  function removeItem(index: number) {
    setFormData({
      ...formData,
      items: formData.items.filter((_, i) => i !== index),
    });
  }

  function updateItem(index: number, field: string, value: any) {
    const newItems = [...formData.items];
    (newItems[index] as any)[field] = value;
    setFormData({ ...formData, items: newItems });
  }

  const calculateSubtotal = () => {
    return formData.items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  };

  const subtotal = calculateSubtotal();
  const total = subtotal - formData.discount + formData.tax;

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold">مدیریت فاکتورهای فروش</h2>
            <p className="text-muted-foreground mt-1">
              حساب‌های دریافتنی (AR)
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={() => {
                setEditingInvoice(null);
                resetForm();
              }}>
                <Plus className="w-4 h-4 ml-2" />
                فاکتور جدید
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingInvoice ? "ویرایش فاکتور" : "فاکتور جدید"}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">مشتری *</label>
                    <select
                      value={formData.customerId}
                      onChange={(e) =>
                        setFormData({ ...formData, customerId: e.target.value })
                      }
                      className="w-full border rounded px-2 py-2"
                    >
                      <option value="">انتخاب مشتری</option>
                      {customers.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm font-medium">تاریخ صدور *</label>
                    <Input
                      type="date"
                      value={formData.issueDate}
                      onChange={(e) =>
                        setFormData({ ...formData, issueDate: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">تاریخ سر‌رسید</label>
                    <Input
                      type="date"
                      value={formData.dueDate}
                      onChange={(e) =>
                        setFormData({ ...formData, dueDate: e.target.value })
                      }
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium">تخفیف</label>
                    <Input
                      type="number"
                      value={formData.discount}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          discount: parseInt(e.target.value) || 0,
                        })
                      }
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium block mb-2">
                    محصولات *
                  </label>
                  <div className="space-y-2">
                    {formData.items.map((item, index) => (
                      <div key={index} className="flex gap-2">
                        <Input
                          placeholder="ID محصول"
                          value={item.productId}
                          onChange={(e) =>
                            updateItem(index, "productId", e.target.value)
                          }
                          className="flex-1"
                        />
                        <Input
                          type="number"
                          placeholder="تعداد"
                          value={item.quantity}
                          onChange={(e) =>
                            updateItem(
                              index,
                              "quantity",
                              parseInt(e.target.value) || 0
                            )
                          }
                          className="w-20"
                        />
                        <Input
                          type="number"
                          placeholder="قیمت واحد"
                          value={item.unitPrice}
                          onChange={(e) =>
                            updateItem(
                              index,
                              "unitPrice",
                              parseInt(e.target.value) || 0
                            )
                          }
                          className="w-24"
                        />
                        {index > 0 && (
                          <Button
                            variant="destructive"
                            onClick={() => removeItem(index)}
                          >
                            حذف
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                  <Button variant="outline" onClick={addItem} className="w-full mt-2">
                    <Plus className="w-4 h-4 ml-2" />
                    اضافه کردن محصول
                  </Button>
                </div>

                <div className="space-y-2 border-t pt-4">
                  <div className="flex justify-between text-sm">
                    <span>جمع کل:</span>
                    <span>{new Intl.NumberFormat("fa-IR").format(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>تخفیف:</span>
                    <span>{new Intl.NumberFormat("fa-IR").format(formData.discount)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>مالیات:</span>
                    <span>{new Intl.NumberFormat("fa-IR").format(formData.tax)}</span>
                  </div>
                  <div className="flex justify-between font-bold border-t pt-2">
                    <span>کل:</span>
                    <span>{new Intl.NumberFormat("fa-IR").format(total)}</span>
                  </div>
                </div>

                <Button onClick={handleSaveInvoice} className="w-full">
                  ذخیره فاکتور
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {loading ? (
          <div className="text-center py-8">درحال بارگذاری...</div>
        ) : invoices.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            فاکتوری ثبت نشده است
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-right">شماره فاکتور</TableHead>
                  <TableHead className="text-right">مشتری</TableHead>
                  <TableHead className="text-right">تاریخ صدور</TableHead>
                  <TableHead className="text-right">مبلغ کل</TableHead>
                  <TableHead className="text-right">وضعیت</TableHead>
                  <TableHead className="text-right">عملیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoices.map((invoice) => (
                  <TableRow key={invoice.id}>
                    <TableCell className="text-right">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-blue-600" />
                        {invoice.invoiceNumber}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      {invoice.customer?.name || "-"}
                    </TableCell>
                    <TableCell className="text-right">
                      {new Date(invoice.issueDate).toLocaleDateString("fa-IR")}
                    </TableCell>
                    <TableCell className="text-right font-bold">
                      {new Intl.NumberFormat("fa-IR").format(invoice.total)}
                    </TableCell>
                    <TableCell className="text-right">
                      <select
                        value={invoice.status}
                        onChange={(e) =>
                          handleUpdateStatus(invoice.id, e.target.value)
                        }
                        className={`px-2 py-1 rounded text-sm ${
                          invoice.status === "paid"
                            ? "bg-green-100 text-green-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        <option value="draft">پیش‌نویس</option>
                        <option value="issued">صادر شده</option>
                        <option value="paid">پرداخت شده</option>
                        <option value="cancelled">لغو شده</option>
                      </select>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="sm">
                        <Edit2 className="w-4 h-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>
    </div>
  );
}
