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
import { Plus, Edit2, Trash2, TrendingUp } from "lucide-react";

interface Campaign {
  id: string;
  name: string;
  type: string;
  startDate: string;
  endDate?: string;
  content: string;
  status: string;
  sentCount: number;
  openRate: number;
  clickRate: number;
}

export default function CampaignManager() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    name: "",
    type: "email",
    startDate: "",
    endDate: "",
    content: "",
    status: "draft",
    targetGroup: "",
  });

  useEffect(() => {
    fetchCampaigns();
  }, []);

  async function fetchCampaigns() {
    try {
      setLoading(true);
      const res = await apiFetch("/api/admin/campaigns");
      setCampaigns(res.campaigns || []);
    } catch (error) {
      console.error("Failed to fetch campaigns:", error);
      toast({
        title: "خطا",
        description: "خطا در دریافت لیست کمپین‌ها",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveCampaign() {
    try {
      const payload = {
        name: formData.name,
        type: formData.type,
        startDate: formData.startDate,
        endDate: formData.endDate || null,
        content: formData.content,
        status: formData.status,
        targetGroup: formData.targetGroup
          ? JSON.parse(formData.targetGroup)
          : null,
      };

      if (editingCampaign) {
        await apiFetch(`/api/admin/campaigns/${editingCampaign.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        toast({ title: "موفق", description: "کمپین به‌روز شد" });
      } else {
        await apiFetch("/api/admin/campaigns", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast({ title: "موفق", description: "کمپین جدید ایجاد شد" });
      }
      setIsDialogOpen(false);
      resetForm();
      fetchCampaigns();
    } catch (error) {
      console.error("Error saving campaign:", error);
      toast({
        title: "خطا",
        description: "خطا در ذخیره کمپین",
        variant: "destructive",
      });
    }
  }

  async function handleDeleteCampaign(id: string) {
    if (!confirm("آیا مطمئن هستید؟")) return;
    try {
      await apiFetch(`/api/admin/campaigns/${id}`, { method: "DELETE" });
      toast({ title: "موفق", description: "کمپین حذف شد" });
      fetchCampaigns();
    } catch (error) {
      console.error("Error deleting campaign:", error);
      toast({
        title: "خطا",
        description: "خطا در حذف کمپین",
        variant: "destructive",
      });
    }
  }

  function handleEditCampaign(campaign: Campaign) {
    setEditingCampaign(campaign);
    setFormData({
      name: campaign.name,
      type: campaign.type,
      startDate: campaign.startDate.split("T")[0],
      endDate: campaign.endDate ? campaign.endDate.split("T")[0] : "",
      content: campaign.content,
      status: campaign.status,
      targetGroup: "",
    });
    setIsDialogOpen(true);
  }

  function handleNewCampaign() {
    setEditingCampaign(null);
    resetForm();
    setIsDialogOpen(true);
  }

  function resetForm() {
    setFormData({
      name: "",
      type: "email",
      startDate: "",
      endDate: "",
      content: "",
      status: "draft",
      targetGroup: "",
    });
  }

  const statusColorMap: Record<string, string> = {
    draft: "bg-gray-100 text-gray-800",
    scheduled: "bg-blue-100 text-blue-800",
    active: "bg-green-100 text-green-800",
    completed: "bg-purple-100 text-purple-800",
  };

  const typeColorMap: Record<string, string> = {
    email: "bg-orange-100 text-orange-800",
    sms: "bg-green-100 text-green-800",
    social: "bg-blue-100 text-blue-800",
    web: "bg-purple-100 text-purple-800",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">مدیریت کمپین‌ها</h2>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleNewCampaign} className="gap-2">
              <Plus className="w-4 h-4" />
              افزودن کمپین
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-96 overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingCampaign ? "ویرایش کمپین" : "افزودن کمپین جدید"}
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
                    placeholder="نام کمپین"
                  />
                </div>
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
                      <SelectItem value="email">ایمیل</SelectItem>
                      <SelectItem value="sms">پیامک</SelectItem>
                      <SelectItem value="social">شبکه‌های اجتماعی</SelectItem>
                      <SelectItem value="web">وب</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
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

              <div>
                <label className="block text-sm font-medium mb-1">محتوا</label>
                <textarea
                  value={formData.content}
                  onChange={(e) =>
                    setFormData({ ...formData, content: e.target.value })
                  }
                  placeholder="محتوای کمپین"
                  className="w-full border rounded px-2 py-1"
                  rows={4}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  گروه هدف (JSON)
                </label>
                <textarea
                  value={formData.targetGroup}
                  onChange={(e) =>
                    setFormData({ ...formData, targetGroup: e.target.value })
                  }
                  placeholder='{"category": "gold", "minPurchase": 1000}'
                  className="w-full border rounded px-2 py-1"
                  rows={2}
                />
              </div>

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
                    <SelectItem value="scheduled">برنامه‌ریزی‌شده</SelectItem>
                    <SelectItem value="active">فعال</SelectItem>
                    <SelectItem value="completed">تکمیل‌شده</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                >
                  لغو
                </Button>
                <Button onClick={handleSaveCampaign}>
                  {editingCampaign ? "بروزرسانی" : "افزودن"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="text-center py-8">درحال بارگذاری...</div>
      ) : campaigns.length === 0 ? (
        <Card className="p-8 text-center text-muted-foreground">
          هیچ کمپین موجود نیست
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-right">نام</TableHead>
                <TableHead className="text-right">نوع</TableHead>
                <TableHead className="text-right">وضعیت</TableHead>
                <TableHead className="text-right">شروع</TableHead>
                <TableHead className="text-right">ارسال شده</TableHead>
                <TableHead className="text-right">نرخ باز</TableHead>
                <TableHead className="text-right">نرخ کلیک</TableHead>
                <TableHead className="text-center">عملیات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {campaigns.map((campaign) => (
                <TableRow key={campaign.id}>
                  <TableCell className="text-right font-medium">
                    {campaign.name}
                  </TableCell>
                  <TableCell className="text-right">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        typeColorMap[campaign.type] ||
                        "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {campaign.type === "email"
                        ? "ایمیل"
                        : campaign.type === "sms"
                          ? "پیامک"
                          : campaign.type === "social"
                            ? "اجتماعی"
                            : "وب"}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        statusColorMap[campaign.status] ||
                        "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {campaign.status === "draft"
                        ? "پیش‌نویس"
                        : campaign.status === "scheduled"
                          ? "برنامه‌ریزی"
                          : campaign.status === "active"
                            ? "فعال"
                            : "تکمیل‌شده"}
                    </span>
                  </TableCell>
                  <TableCell className="text-right text-sm">
                    {new Date(campaign.startDate).toLocaleDateString("fa-IR")}
                  </TableCell>
                  <TableCell className="text-right text-sm">
                    {new Intl.NumberFormat("fa-IR").format(campaign.sentCount)}
                  </TableCell>
                  <TableCell className="text-right text-sm">
                    <div className="flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" />
                      {campaign.openRate.toFixed(1)}%
                    </div>
                  </TableCell>
                  <TableCell className="text-right text-sm">
                    {campaign.clickRate.toFixed(1)}%
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex justify-center gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEditCampaign(campaign)}
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-red-600 hover:text-red-700"
                        onClick={() => handleDeleteCampaign(campaign.id)}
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
