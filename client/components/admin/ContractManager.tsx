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

interface Contract {
  id: string;
  contractNumber: string;
  customerId: string;
  customer: {
    name: string;
  };
  title: string;
  description?: string;
  startDate: string;
  endDate: string;
  value: number;
  currency: string;
  status: string;
  autoRenew: boolean;
  terms?: string;
}

export default function ContractManager() {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingContract, setEditingContract] = useState<Contract | null>(null);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    contractNumber: "",
    customerId: "",
    title: "",
    description: "",
    startDate: "",
    endDate: "",
    value: 0,
    currency: "IRR",
    status: "active",
    autoRenew: false,
    terms: "",
  });

  useEffect(() => {
    fetchContracts();
    fetchCustomers();
  }, []);

  async function fetchContracts() {
    try {
      setLoading(true);
      const res = await apiFetch("/api/admin/contracts");
      setContracts(res.contracts || []);
    } catch (error) {
      console.error("Failed to fetch contracts:", error);
      toast({
        title: "خطا",
        description: "خطا در دریافت لیست قرارداد‌ها",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  async function fetchCustomers() {
    try {
      const res = await apiFetch("/api/admin/customers");
      setCustomers(res.customers || []);
    } catch (error) {
      console.error("Failed to fetch customers:", error);
    }
  }

  async function handleSaveContract() {
    try {
      const payload = {
        ...formData,
        value: Number(formData.value),
      };

      if (editingContract) {
        await apiFetch(`/api/admin/contracts/${editingContract.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        toast({ title: "موفق", description: "قرارداد به‌روز شد" });
      } else {
        await apiFetch("/api/admin/contracts", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast({ title: "موفق", description: "قرارداد جدید ایجاد شد" });
      }
      setIsDialogOpen(false);
      resetForm();
      fetchContracts();
    } catch (error) {
      console.error("Error saving contract:", error);
      toast({
        title: "خطا",
        description: "خطا در ذخیره قرارداد",
        variant: "destructive",
      });
    }
  }

  async function handleDeleteContract(id: string) {
    if (!confirm("آیا مطمئن هستید؟")) return;
    try {
      await apiFetch(`/api/admin/contracts/${id}`, { method: "DELETE" });
      toast({ title: "موفق", description: "قرارداد حذف شد" });
      fetchContracts();
    } catch (error) {
      console.error("Error deleting contract:", error);
      toast({
        title: "خطا",
        description: "خطا در حذف قرارداد",
        variant: "destructive",
      });
    }
  }

  function handleEditContract(contract: Contract) {
    setEditingContract(contract);
    setFormData({
      contractNumber: contract.contractNumber,
      customerId: contract.customerId,
      title: contract.title,
      description: contract.description || "",
      startDate: contract.startDate.split("T")[0],
      endDate: contract.endDate.split("T")[0],
      value: contract.value,
      currency: contract.currency,
      status: contract.status,
      autoRenew: contract.autoRenew,
      terms: contract.terms || "",
    });
    setIsDialogOpen(true);
  }

  function handleNewContract() {
    setEditingContract(null);
    resetForm();
    setIsDialogOpen(true);
  }

  function resetForm() {
    setFormData({
      contractNumber: "",
      customerId: "",
      title: "",
      description: "",
      startDate: "",
      endDate: "",
      value: 0,
      currency: "IRR",
      status: "active",
      autoRenew: false,
      terms: "",
    });
  }

  const statusColorMap: Record<string, string> = {
    draft: "bg-gray-100 text-gray-800",
    active: "bg-green-100 text-green-800",
    expired: "bg-red-100 text-red-800",
    terminated: "bg-orange-100 text-orange-800",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">مدیریت قرارداد‌ها</h2>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleNewContract} className="gap-2">
              <Plus className="w-4 h-4" />
              افزودن قرارداد
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-96 overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingContract ? "ویرایش قرارداد" : "افزودن قرارداد جدید"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    شماره قرارداد
                  </label>
                  <Input
                    value={formData.contractNumber}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        contractNumber: e.target.value,
                      })
                    }
                    placeholder="مثال: CT001"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">مشتری</label>
                  <Select
                    value={formData.customerId}
                    onValueChange={(value) =>
                      setFormData({ ...formData, customerId: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="انتخاب مشتری" />
                    </SelectTrigger>
                    <SelectContent>
                      {customers.map((customer) => (
                        <SelectItem key={customer.id} value={customer.id}>
                          {customer.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">عنوان</label>
                <Input
                  value={formData.title}
                  onChange={(e) =>
                    setFormData({ ...formData, title: e.target.value })
                  }
                  placeholder="عنوان قرارداد"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">توضیحات</label>
                <textarea
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="توضیحات"
                  className="w-full border rounded px-2 py-1"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    تاریخ شروع
                  </label>
                  <Input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) =>
                      setFormData({ ...formData, startDate: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    تاریخ پایان
                  </label>
                  <Input
                    type="date"
                    value={formData.endDate}
                    onChange={(e) =>
                      setFormData({ ...formData, endDate: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">مبلغ</label>
                  <Input
                    type="number"
                    value={formData.value}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        value: parseInt(e.target.value) || 0,
                      })
                    }
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">ارز</label>
                  <Select
                    value={formData.currency}
                    onValueChange={(value) =>
                      setFormData({ ...formData, currency: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="IRR">ریال</SelectItem>
                      <SelectItem value="USD">دلار</SelectItem>
                      <SelectItem value="EUR">یورو</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">وضعیت</label>
                  <Select
                    value={formData.status}
                    onValueChange={(value) =>
                      setFormData({ ...formData, status: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">پیش‌نویس</SelectItem>
                      <SelectItem value="active">فعال</SelectItem>
                      <SelectItem value="expired">منقضی‌شده</SelectItem>
                      <SelectItem value="terminated">لغو‌شده</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-end gap-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.autoRenew}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          autoRenew: e.target.checked,
                        })
                      }
                    />
                    <span className="text-sm font-medium">تمدید خودکار</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">شرایط</label>
                <textarea
                  value={formData.terms}
                  onChange={(e) =>
                    setFormData({ ...formData, terms: e.target.value })
                  }
                  placeholder="شرایط قرارداد"
                  className="w-full border rounded px-2 py-1"
                  rows={3}
                />
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                >
                  لغو
                </Button>
                <Button onClick={handleSaveContract}>
                  {editingContract ? "بروزرسانی" : "افزودن"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="text-center py-8">درحال بارگذاری...</div>
      ) : contracts.length === 0 ? (
        <Card className="p-8 text-center text-muted-foreground">
          هیچ قرارداد موجود نیست
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-right">شماره</TableHead>
                <TableHead className="text-right">عنوان</TableHead>
                <TableHead className="text-right">مشتری</TableHead>
                <TableHead className="text-right">مبلغ</TableHead>
                <TableHead className="text-right">وضعیت</TableHead>
                <TableHead className="text-right">شروع</TableHead>
                <TableHead className="text-right">پایان</TableHead>
                <TableHead className="text-center">عملیات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {contracts.map((contract) => (
                <TableRow key={contract.id}>
                  <TableCell className="text-right font-medium">
                    {contract.contractNumber}
                  </TableCell>
                  <TableCell className="text-right">{contract.title}</TableCell>
                  <TableCell className="text-right">
                    {contract.customer?.name}
                  </TableCell>
                  <TableCell className="text-right">
                    {new Intl.NumberFormat("fa-IR").format(contract.value)}
                  </TableCell>
                  <TableCell className="text-right">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        statusColorMap[contract.status] ||
                        "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {contract.status === "draft"
                        ? "پیش‌نویس"
                        : contract.status === "active"
                          ? "فعال"
                          : contract.status === "expired"
                            ? "منقضی‌شده"
                            : "لغو‌شده"}
                    </span>
                  </TableCell>
                  <TableCell className="text-right text-sm">
                    {new Date(contract.startDate).toLocaleDateString("fa-IR")}
                  </TableCell>
                  <TableCell className="text-right text-sm">
                    {new Date(contract.endDate).toLocaleDateString("fa-IR")}
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex justify-center gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEditContract(contract)}
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-red-600 hover:text-red-700"
                        onClick={() => handleDeleteContract(contract.id)}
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
