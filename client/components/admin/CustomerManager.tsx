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
import { Plus, Edit2, Trash2, Phone, Mail } from "lucide-react";

interface Customer {
  id: string;
  code: string;
  name: string;
  type: string;
  email?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  taxId?: string;
  credit: number;
  creditLimit: number;
  category?: string;
}

export default function CustomerManager() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    code: "",
    name: "",
    type: "individual",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    country: "",
    postalCode: "",
    taxId: "",
    credit: 0,
    creditLimit: 0,
    category: "bronze",
  });

  useEffect(() => {
    fetchCustomers();
  }, []);

  async function fetchCustomers() {
    try {
      setLoading(true);
      const res = await apiFetch("/api/admin/customers");
      setCustomers(res.customers || []);
    } catch (error) {
      console.error("Failed to fetch customers:", error);
      toast({
        title: "خطا",
        description: "خطا در دریافت لیست مشتریان",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveCustomer() {
    try {
      const payload = {
        ...formData,
        credit: Number(formData.credit),
        creditLimit: Number(formData.creditLimit),
      };

      if (editingCustomer) {
        await apiFetch(`/api/admin/customers/${editingCustomer.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        toast({ title: "موفق", description: "مشتری به‌روز شد" });
      } else {
        await apiFetch("/api/admin/customers", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast({ title: "موفق", description: "مشتری جدید ایجاد شد" });
      }
      setIsDialogOpen(false);
      resetForm();
      fetchCustomers();
    } catch (error) {
      console.error("Error saving customer:", error);
      toast({
        title: "خطا",
        description: "خطا در ذخیره مشتری",
        variant: "destructive",
      });
    }
  }

  async function handleDeleteCustomer(id: string) {
    if (!confirm("آیا مطمئن هستید؟")) return;
    try {
      await apiFetch(`/api/admin/customers/${id}`, { method: "DELETE" });
      toast({ title: "موفق", description: "مشتری حذف شد" });
      fetchCustomers();
    } catch (error) {
      console.error("Error deleting customer:", error);
      toast({
        title: "خطا",
        description: "خطا در حذف مشتری",
        variant: "destructive",
      });
    }
  }

  function handleEditCustomer(customer: Customer) {
    setEditingCustomer(customer);
    setFormData({
      code: customer.code,
      name: customer.name,
      type: customer.type,
      email: customer.email || "",
      phone: customer.phone || "",
      address: customer.address || "",
      city: customer.city || "",
      state: customer.state || "",
      country: customer.country || "",
      postalCode: customer.postalCode || "",
      taxId: customer.taxId || "",
      credit: customer.credit,
      creditLimit: customer.creditLimit,
      category: customer.category || "bronze",
    });
    setIsDialogOpen(true);
  }

  function handleNewCustomer() {
    setEditingCustomer(null);
    resetForm();
    setIsDialogOpen(true);
  }

  function resetForm() {
    setFormData({
      code: "",
      name: "",
      type: "individual",
      email: "",
      phone: "",
      address: "",
      city: "",
      state: "",
      country: "",
      postalCode: "",
      taxId: "",
      credit: 0,
      creditLimit: 0,
      category: "bronze",
    });
  }

  const categoryColorMap: Record<string, string> = {
    gold: "bg-yellow-100 text-yellow-800",
    silver: "bg-gray-100 text-gray-800",
    bronze: "bg-orange-100 text-orange-800",
  };

  const typeColorMap: Record<string, string> = {
    individual: "bg-blue-100 text-blue-800",
    company: "bg-purple-100 text-purple-800",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">مدیریت مشتریان</h2>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleNewCustomer} className="gap-2">
              <Plus className="w-4 h-4" />
              افزودن مشتری
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-96 overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingCustomer ? "ویرایش مشتری" : "افزودن مشتری جدید"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">کد مشتری</label>
                  <Input
                    value={formData.code}
                    onChange={(e) =>
                      setFormData({ ...formData, code: e.target.value })
                    }
                    placeholder="مثال: CUST001"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">نام</label>
                  <Input
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="نام مشتری"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">نوع</label>
                  <Select
                    value={formData.type}
                    onValueChange={(value) =>
                      setFormData({ ...formData, type: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="individual">فرد</SelectItem>
                      <SelectItem value="company">شرکت</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">دسته</label>
                  <Select
                    value={formData.category}
                    onValueChange={(value) =>
                      setFormData({ ...formData, category: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="gold">طلایی</SelectItem>
                      <SelectItem value="silver">نقره‌ای</SelectItem>
                      <SelectItem value="bronze">برنزی</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">ایمیل</label>
                  <Input
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    type="email"
                    placeholder="ایمیل"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">شماره تماس</label>
                  <Input
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    placeholder="شماره تماس"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">آدرس</label>
                  <Input
                    value={formData.address}
                    onChange={(e) =>
                      setFormData({ ...formData, address: e.target.value })
                    }
                    placeholder="آدرس"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">شهر</label>
                  <Input
                    value={formData.city}
                    onChange={(e) =>
                      setFormData({ ...formData, city: e.target.value })
                    }
                    placeholder="شهر"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">استان</label>
                  <Input
                    value={formData.state}
                    onChange={(e) =>
                      setFormData({ ...formData, state: e.target.value })
                    }
                    placeholder="استان"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">کشور</label>
                  <Input
                    value={formData.country}
                    onChange={(e) =>
                      setFormData({ ...formData, country: e.target.value })
                    }
                    placeholder="کشور"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">کد پستی</label>
                  <Input
                    value={formData.postalCode}
                    onChange={(e) =>
                      setFormData({ ...formData, postalCode: e.target.value })
                    }
                    placeholder="کد پستی"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">شماره مالی</label>
                  <Input
                    value={formData.taxId}
                    onChange={(e) =>
                      setFormData({ ...formData, taxId: e.target.value })
                    }
                    placeholder="شناسه مالی"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">اعتبار</label>
                  <Input
                    value={formData.credit}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        credit: parseInt(e.target.value) || 0,
                      })
                    }
                    type="number"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">حد اعتباری</label>
                  <Input
                    value={formData.creditLimit}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        creditLimit: parseInt(e.target.value) || 0,
                      })
                    }
                    type="number"
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                >
                  لغو
                </Button>
                <Button onClick={handleSaveCustomer}>
                  {editingCustomer ? "بروزرسانی" : "افزودن"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="text-center py-8">درحال بارگذاری...</div>
      ) : customers.length === 0 ? (
        <Card className="p-8 text-center text-muted-foreground">
          هیچ مشتری موجود نیست
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-right">کد</TableHead>
                <TableHead className="text-right">نام</TableHead>
                <TableHead className="text-right">نوع</TableHead>
                <TableHead className="text-right">دسته</TableHead>
                <TableHead className="text-right">شماره تماس</TableHead>
                <TableHead className="text-right">اعتبار</TableHead>
                <TableHead className="text-center">عملیات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {customers.map((customer) => (
                <TableRow key={customer.id}>
                  <TableCell className="text-right font-medium">
                    {customer.code}
                  </TableCell>
                  <TableCell className="text-right">{customer.name}</TableCell>
                  <TableCell className="text-right">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        typeColorMap[customer.type] ||
                        "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {customer.type === "individual" ? "فرد" : "شرکت"}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        categoryColorMap[customer.category || "bronze"] ||
                        "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {customer.category === "gold"
                        ? "طلایی"
                        : customer.category === "silver"
                          ? "نقره‌ای"
                          : "برنزی"}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    {customer.phone && (
                      <div className="flex items-center gap-1 text-sm">
                        <Phone className="w-4 h-4" />
                        {customer.phone}
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="text-sm">
                      {new Intl.NumberFormat("fa-IR").format(customer.credit)} /
                      {new Intl.NumberFormat("fa-IR").format(
                        customer.creditLimit
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex justify-center gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEditCustomer(customer)}
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-red-600 hover:text-red-700"
                        onClick={() => handleDeleteCustomer(customer.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}
