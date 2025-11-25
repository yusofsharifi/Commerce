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
import { apiFetch } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit2, Trash2, ChevronDown, ChevronUp } from "lucide-react";

interface PricingItem {
  id: string;
  productId: string;
  unitPrice: number;
  currency: string;
  minQuantity: number;
  discount: number;
}

interface PricingList {
  id: string;
  name: string;
  validFrom: string;
  validTo?: string;
  items: PricingItem[];
  isActive: boolean;
}

export default function PricingListManager() {
  const [lists, setLists] = useState<PricingList[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [expandedList, setExpandedList] = useState<string | null>(null);
  const [editingList, setEditingList] = useState<PricingList | null>(null);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    name: "",
    validFrom: "",
    validTo: "",
    isActive: true,
    items: [] as any[],
  });

  useEffect(() => {
    fetchPricingLists();
    fetchProducts();
  }, []);

  async function fetchPricingLists() {
    try {
      setLoading(true);
      const res = await apiFetch("/api/admin/pricing-lists");
      setLists(res.lists || []);
    } catch (error) {
      console.error("Failed to fetch pricing lists:", error);
      toast({
        title: "خطا",
        description: "خطا در دریافت لیست قیمت‌ها",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  async function fetchProducts() {
    try {
      const res = await apiFetch("/api/admin/products");
      setProducts(res.products || []);
    } catch (error) {
      console.error("Failed to fetch products:", error);
    }
  }

  async function handleSavePricingList() {
    try {
      const payload = {
        ...formData,
        items: formData.items.map((item) => ({
          productId: item.productId,
          unitPrice: Number(item.unitPrice),
          currency: item.currency || "IRR",
          minQuantity: Number(item.minQuantity) || 1,
          discount: Number(item.discount) || 0,
        })),
      };

      if (editingList) {
        await apiFetch(`/api/admin/pricing-lists/${editingList.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        toast({ title: "موفق", description: "لیست قیمت به‌روز شد" });
      } else {
        await apiFetch("/api/admin/pricing-lists", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast({ title: "موفق", description: "لیست قیمت جدید ایجاد شد" });
      }
      setIsDialogOpen(false);
      resetForm();
      fetchPricingLists();
    } catch (error) {
      console.error("Error saving pricing list:", error);
      toast({
        title: "خطا",
        description: "خطا در ذخیره لیست قیمت",
        variant: "destructive",
      });
    }
  }

  async function handleDeletePricingList(id: string) {
    if (!confirm("آیا مطمئن هستید؟")) return;
    try {
      await apiFetch(`/api/admin/pricing-lists/${id}`, { method: "DELETE" });
      toast({ title: "موفق", description: "لیست قیمت حذف شد" });
      fetchPricingLists();
    } catch (error) {
      console.error("Error deleting pricing list:", error);
      toast({
        title: "خطا",
        description: "خطا در حذف لیست قیمت",
        variant: "destructive",
      });
    }
  }

  function handleEditPricingList(list: PricingList) {
    setEditingList(list);
    setFormData({
      name: list.name,
      validFrom: list.validFrom.split("T")[0],
      validTo: list.validTo ? list.validTo.split("T")[0] : "",
      isActive: list.isActive,
      items: list.items,
    });
    setIsDialogOpen(true);
  }

  function handleNewPricingList() {
    setEditingList(null);
    resetForm();
    setIsDialogOpen(true);
  }

  function resetForm() {
    setFormData({
      name: "",
      validFrom: "",
      validTo: "",
      isActive: true,
      items: [],
    });
  }

  function addItem() {
    setFormData({
      ...formData,
      items: [
        ...formData.items,
        {
          productId: "",
          unitPrice: 0,
          currency: "IRR",
          minQuantity: 1,
          discount: 0,
        },
      ],
    });
  }

  function updateItem(index: number, field: string, value: any) {
    const newItems = [...formData.items];
    newItems[index] = { ...newItems[index], [field]: value };
    setFormData({ ...formData, items: newItems });
  }

  function removeItem(index: number) {
    setFormData({
      ...formData,
      items: formData.items.filter((_, i) => i !== index),
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">مدیریت لیست‌های قیمت</h2>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleNewPricingList} className="gap-2">
              <Plus className="w-4 h-4" />
              افزودن لیست قیمت
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-96 overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingList
                  ? "ویرایش لیست قیمت"
                  : "افزودن لیست قیمت جدید"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">نام</label>
                  <Input
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="نام لیست قیمت"
                  />
                </div>
                <div className="flex items-end gap-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          isActive: e.target.checked,
                        })
                      }
                    />
                    <span className="text-sm font-medium">فعال</span>
                  </label>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    معتبر از
                  </label>
                  <Input
                    type="date"
                    value={formData.validFrom}
                    onChange={(e) =>
                      setFormData({ ...formData, validFrom: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    معتبر تا
                  </label>
                  <Input
                    type="date"
                    value={formData.validTo}
                    onChange={(e) =>
                      setFormData({ ...formData, validTo: e.target.value })
                    }
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-sm font-medium">
                    اقلام قیمت
                  </label>
                  <Button size="sm" variant="outline" onClick={addItem}>
                    <Plus className="w-4 h-4 mr-1" />
                    افزودن قلم
                  </Button>
                </div>

                <div className="space-y-3 max-h-40 overflow-y-auto">
                  {formData.items.map((item, index) => (
                    <div
                      key={index}
                      className="p-3 border rounded-lg space-y-2"
                    >
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-xs font-medium mb-1">
                            محصول
                          </label>
                          <select
                            value={item.productId}
                            onChange={(e) =>
                              updateItem(index, "productId", e.target.value)
                            }
                            className="w-full border rounded px-2 py-1 text-sm"
                          >
                            <option value="">انتخاب محصول</option>
                            {products.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-medium mb-1">
                            قیمت واحد
                          </label>
                          <Input
                            type="number"
                            value={item.unitPrice}
                            onChange={(e) =>
                              updateItem(index, "unitPrice", e.target.value)
                            }
                            placeholder="0"
                            className="text-sm"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <div>
                          <label className="block text-xs font-medium mb-1">
                            حداقل مقدار
                          </label>
                          <Input
                            type="number"
                            value={item.minQuantity}
                            onChange={(e) =>
                              updateItem(index, "minQuantity", e.target.value)
                            }
                            placeholder="1"
                            className="text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium mb-1">
                            تخفیف
                          </label>
                          <Input
                            type="number"
                            value={item.discount}
                            onChange={(e) =>
                              updateItem(index, "discount", e.target.value)
                            }
                            placeholder="0"
                            className="text-sm"
                          />
                        </div>
                        <div className="flex items-end">
                          <Button
                            size="sm"
                            variant="ghost"
                            className="text-red-600"
                            onClick={() => removeItem(index)}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                >
                  لغو
                </Button>
                <Button onClick={handleSavePricingList}>
                  {editingList ? "بروزرسانی" : "افزودن"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="text-center py-8">درحال بارگذاری...</div>
      ) : lists.length === 0 ? (
        <Card className="p-8 text-center text-muted-foreground">
          هیچ لیست قیمت موجود نیست
        </Card>
      ) : (
        <div className="space-y-3">
          {lists.map((list) => (
            <Card key={list.id} className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold">{list.name}</h3>
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        list.isActive
                          ? "bg-green-100 text-green-800"
                          : "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {list.isActive ? "فعال" : "غیرفعال"}
                    </span>
                  </div>
                  <div className="text-sm text-muted-foreground mt-1">
                    معتبر از {new Date(list.validFrom).toLocaleDateString("fa-IR")}
                    {list.validTo &&
                      ` تا ${new Date(list.validTo).toLocaleDateString("fa-IR")}`}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => handleEditPricingList(list)}
                  >
                    <Edit2 className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-red-600"
                    onClick={() => handleDeletePricingList(list.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      setExpandedList(
                        expandedList === list.id ? null : list.id
                      )
                    }
                  >
                    {expandedList === list.id ? (
                      <ChevronUp className="w-4 h-4" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                  </Button>
                </div>
              </div>

              {expandedList === list.id && (
                <div className="mt-4 pt-4 border-t">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-right text-xs">محصول</TableHead>
                        <TableHead className="text-right text-xs">قیمت</TableHead>
                        <TableHead className="text-right text-xs">حد‌اقل</TableHead>
                        <TableHead className="text-right text-xs">تخفیف</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {list.items.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell className="text-right text-sm">
                            {products.find((p) => p.id === item.productId)
                              ?.name || item.productId}
                          </TableCell>
                          <TableCell className="text-right text-sm">
                            {new Intl.NumberFormat("fa-IR").format(
                              item.unitPrice
                            )}{" "}
                            {item.currency}
                          </TableCell>
                          <TableCell className="text-right text-sm">
                            {item.minQuantity}
                          </TableCell>
                          <TableCell className="text-right text-sm">
                            {item.discount}%
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
