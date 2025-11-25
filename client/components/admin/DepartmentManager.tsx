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
import { Plus, Edit2, Trash2, Organization } from "lucide-react";

interface Department {
  id: string;
  name: string;
  code: string;
  parent?: string;
  description?: string;
  manager?: string;
  createdAt: string;
}

export default function DepartmentManager() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingDept, setEditingDept] = useState<Department | null>(null);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    name: "",
    code: "",
    description: "",
    manager: "",
    parent: "",
  });

  useEffect(() => {
    fetchDepartments();
  }, []);

  async function fetchDepartments() {
    try {
      setLoading(true);
      const data = await apiFetch("/api/admin/departments");
      setDepartments(data);
    } catch (error) {
      console.error("Failed to fetch departments:", error);
      toast({
        title: "خطا",
        description: "خطا در دریافت لیست بخش‌ها",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveDepartment() {
    try {
      if (!formData.name || !formData.code) {
        toast({
          title: "خطا",
          description: "نام و کد بخش الزامی است",
          variant: "destructive",
        });
        return;
      }

      if (editingDept) {
        await apiFetch(`/api/admin/departments/${editingDept.id}`, {
          method: "PUT",
          body: JSON.stringify(formData),
        });
        toast({ title: "موفق", description: "بخش به‌روز شد" });
      } else {
        await apiFetch("/api/admin/departments", {
          method: "POST",
          body: JSON.stringify(formData),
        });
        toast({ title: "موفق", description: "بخش جدید ایجاد شد" });
      }
      setIsDialogOpen(false);
      setEditingDept(null);
      setFormData({
        name: "",
        code: "",
        description: "",
        manager: "",
        parent: "",
      });
      fetchDepartments();
    } catch (error) {
      toast({
        title: "خطا",
        description: "خطا در ذخیره بخش",
        variant: "destructive",
      });
    }
  }

  async function handleDeleteDepartment(id: string) {
    try {
      await apiFetch(`/api/admin/departments/${id}`, { method: "DELETE" });
      toast({ title: "موفق", description: "بخش حذف شد" });
      fetchDepartments();
    } catch (error) {
      toast({
        title: "خطا",
        description: "خطا در حذف بخش",
        variant: "destructive",
      });
    }
  }

  function handleEditDepartment(dept: Department) {
    setEditingDept(dept);
    setFormData({
      name: dept.name,
      code: dept.code,
      description: dept.description || "",
      manager: dept.manager || "",
      parent: dept.parent || "",
    });
    setIsDialogOpen(true);
  }

  function handleNewDepartment() {
    setEditingDept(null);
    setFormData({
      name: "",
      code: "",
      description: "",
      manager: "",
      parent: "",
    });
    setIsDialogOpen(true);
  }

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold">مدیریت بخش‌ها</h2>
            <p className="text-muted-foreground mt-1">
              مدیریت ساختار سازمانی و بخش‌ها
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={handleNewDepartment}>
                <Plus className="w-4 h-4 ml-2" />
                بخش جدید
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>
                  {editingDept ? "ویرایش بخش" : "بخش جدید"}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">نام بخش *</label>
                  <Input
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="نام بخش"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">کد بخش *</label>
                  <Input
                    value={formData.code}
                    onChange={(e) =>
                      setFormData({ ...formData, code: e.target.value })
                    }
                    placeholder="کد بخش"
                    disabled={!!editingDept}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">توضیحات</label>
                  <Input
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    placeholder="توضیحات"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">مدیر بخش</label>
                  <Input
                    value={formData.manager}
                    onChange={(e) =>
                      setFormData({ ...formData, manager: e.target.value })
                    }
                    placeholder="نام مدیر"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">بخش مادر</label>
                  <Input
                    value={formData.parent}
                    onChange={(e) =>
                      setFormData({ ...formData, parent: e.target.value })
                    }
                    placeholder="شناسه بخش مادر"
                  />
                </div>
                <Button
                  onClick={handleSaveDepartment}
                  className="w-full"
                >
                  ذخیره
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {loading ? (
          <div className="text-center py-8">درحال بارگذاری...</div>
        ) : departments.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            بخشی ثبت نشده است
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-right">نام</TableHead>
                  <TableHead className="text-right">کد</TableHead>
                  <TableHead className="text-right">مدیر</TableHead>
                  <TableHead className="text-right">توضیحات</TableHead>
                  <TableHead className="text-right">عملیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {departments.map((dept) => (
                  <TableRow key={dept.id}>
                    <TableCell className="text-right">
                      <div className="flex items-center gap-2">
                        <Organization className="w-4 h-4 text-blue-600" />
                        {dept.name}
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-mono text-sm">
                      {dept.code}
                    </TableCell>
                    <TableCell className="text-right">
                      {dept.manager || "-"}
                    </TableCell>
                    <TableCell className="text-right text-sm">
                      {dept.description || "-"}
                    </TableCell>
                    <TableCell className="text-right flex gap-2">
                      <button
                        onClick={() => handleEditDepartment(dept)}
                        className="text-blue-600 hover:underline"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteDepartment(dept.id)}
                        className="text-red-600 hover:underline"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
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
