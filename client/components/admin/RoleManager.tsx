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
import { Checkbox } from "@/components/ui/checkbox";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Plus, Edit2, Trash2, Shield } from "lucide-react";

interface Role {
  id: string;
  name: string;
  description?: string;
  permissions?: string;
  isActive: boolean;
  createdAt: string;
}

const AVAILABLE_PERMISSIONS = [
  { id: "users.view", label: "مشاهده کاربران" },
  { id: "users.create", label: "ایجاد کاربر" },
  { id: "users.edit", label: "ویرایش کاربر" },
  { id: "users.delete", label: "حذف کاربر" },
  { id: "roles.view", label: "مشاهده نقش‌ها" },
  { id: "roles.create", label: "ایجاد نقش" },
  { id: "roles.edit", label: "ویرایش نقش" },
  { id: "roles.delete", label: "حذف نقش" },
  { id: "departments.view", label: "مشاهده بخش‌ها" },
  { id: "departments.create", label: "ایجاد بخش" },
  { id: "departments.edit", label: "ویرایش بخش" },
  { id: "departments.delete", label: "حذف بخش" },
  { id: "sales.view", label: "مشاهده فروش" },
  { id: "sales.create", label: "ایجاد فروش" },
  { id: "inventory.view", label: "مشاهده انبار" },
  { id: "inventory.manage", label: "مدیریت انبار" },
  { id: "accounting.view", label: "مشاهده حسابداری" },
  { id: "accounting.manage", label: "مدیریت حسابداری" },
  { id: "reports.view", label: "مشاهده گزارشات" },
];

export default function RoleManager() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    permissions: [] as string[],
  });

  useEffect(() => {
    fetchRoles();
  }, []);

  async function fetchRoles() {
    try {
      setLoading(true);
      const data = await apiFetch("/api/admin/roles");
      setRoles(data);
    } catch (error) {
      console.error("Failed to fetch roles:", error);
      toast({
        title: "خطا",
        description: "خطا در دریافت لیست نقش‌ها",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveRole() {
    try {
      if (!formData.name) {
        toast({
          title: "خطا",
          description: "نام نقش الزامی است",
          variant: "destructive",
        });
        return;
      }

      if (editingRole) {
        await apiFetch(`/api/admin/roles/${editingRole.id}`, {
          method: "PUT",
          body: JSON.stringify(formData),
        });
        toast({ title: "موفق", description: "نقش به‌روز شد" });
      } else {
        await apiFetch("/api/admin/roles", {
          method: "POST",
          body: JSON.stringify(formData),
        });
        toast({ title: "موفق", description: "نقش جدید ایجاد شد" });
      }
      setIsDialogOpen(false);
      setEditingRole(null);
      setFormData({
        name: "",
        description: "",
        permissions: [],
      });
      fetchRoles();
    } catch (error) {
      toast({
        title: "خطا",
        description: "خطا در ذخیره نقش",
        variant: "destructive",
      });
    }
  }

  async function handleDeleteRole(id: string) {
    try {
      await apiFetch(`/api/admin/roles/${id}`, { method: "DELETE" });
      toast({ title: "موفق", description: "نقش حذف شد" });
      fetchRoles();
    } catch (error) {
      toast({
        title: "خطا",
        description: "خطا در حذف نقش",
        variant: "destructive",
      });
    }
  }

  function handleEditRole(role: Role) {
    setEditingRole(role);
    const permissions = role.permissions ? JSON.parse(role.permissions) : [];
    setFormData({
      name: role.name,
      description: role.description || "",
      permissions: Array.isArray(permissions) ? permissions : [],
    });
    setIsDialogOpen(true);
  }

  function handleNewRole() {
    setEditingRole(null);
    setFormData({
      name: "",
      description: "",
      permissions: [],
    });
    setIsDialogOpen(true);
  }

  function togglePermission(permissionId: string) {
    const permissions = formData.permissions.includes(permissionId)
      ? formData.permissions.filter((p) => p !== permissionId)
      : [...formData.permissions, permissionId];
    setFormData({ ...formData, permissions });
  }

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold">مدیریت نقش‌ها</h2>
            <p className="text-muted-foreground mt-1">
              مدیریت نقش‌ها و صلاحیت‌ها
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={handleNewRole}>
                <Plus className="w-4 h-4 ml-2" />
                نقش جدید
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingRole ? "ویرایش نقش" : "نقش جدید"}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">نام نقش *</label>
                  <Input
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="نام نقش"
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
                  <label className="text-sm font-medium block mb-3">صلاحیت‌ها</label>
                  <div className="grid grid-cols-2 gap-3 border rounded-lg p-4">
                    {AVAILABLE_PERMISSIONS.map((perm) => (
                      <div key={perm.id} className="flex items-center gap-2">
                        <Checkbox
                          id={perm.id}
                          checked={formData.permissions.includes(perm.id)}
                          onCheckedChange={() => togglePermission(perm.id)}
                        />
                        <label htmlFor={perm.id} className="text-sm cursor-pointer">
                          {perm.label}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
                <Button
                  onClick={handleSaveRole}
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
        ) : roles.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            نقشی ثبت نشده است
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-right">نام</TableHead>
                  <TableHead className="text-right">توضیحات</TableHead>
                  <TableHead className="text-right">صلاحیت‌ها</TableHead>
                  <TableHead className="text-right">وضعیت</TableHead>
                  <TableHead className="text-right">عملیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {roles.map((role) => {
                  const perms = role.permissions
                    ? JSON.parse(role.permissions)
                    : [];
                  return (
                    <TableRow key={role.id}>
                      <TableCell className="text-right">
                        <div className="flex items-center gap-2">
                          <Shield className="w-4 h-4 text-blue-600" />
                          {role.name}
                        </div>
                      </TableCell>
                      <TableCell className="text-right text-sm">
                        {role.description || "-"}
                      </TableCell>
                      <TableCell className="text-right text-sm">
                        {Array.isArray(perms) && perms.length > 0
                          ? `${perms.length} صلاحیت`
                          : "بدون صلاحیت"}
                      </TableCell>
                      <TableCell className="text-right">
                        <span
                          className={
                            role.isActive
                              ? "text-green-600"
                              : "text-red-600"
                          }
                        >
                          {role.isActive ? "فعال" : "غیرفعال"}
                        </span>
                      </TableCell>
                      <TableCell className="text-right flex gap-2">
                        <button
                          onClick={() => handleEditRole(role)}
                          className="text-blue-600 hover:underline"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteRole(role.id)}
                          className="text-red-600 hover:underline"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}
      </Card>
    </div>
  );
}
