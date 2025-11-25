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
import { Plus, Edit2, Trash2, Lock } from "lucide-react";

interface User {
  id: string;
  username: string;
  email: string;
  fullName: string;
  phone?: string;
  role: string;
  department?: string;
  position?: string;
  isActive: boolean;
  mfaEnabled: boolean;
}

export default function UserManager() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    fullName: "",
    phone: "",
    role: "user",
    department: "",
    position: "",
  });

  useEffect(() => {
    fetchUsers();
  }, []);

  async function fetchUsers() {
    try {
      setLoading(true);
      const data = await apiFetch("/api/admin/users");
      setUsers(data);
    } catch (error) {
      console.error("Failed to fetch users:", error);
      toast({
        title: "خطا",
        description: "خطا در دریافت لیست کاربران",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveUser() {
    try {
      if (editingUser) {
        await apiFetch(`/api/admin/users/${editingUser.id}`, {
          method: "PUT",
          body: JSON.stringify(formData),
        });
        toast({ title: "موفق", description: "کاربر به‌روز شد" });
      } else {
        await apiFetch("/api/admin/users", {
          method: "POST",
          body: JSON.stringify(formData),
        });
        toast({ title: "موفق", description: "کاربر جدید ایجاد شد" });
      }
      setIsDialogOpen(false);
      setEditingUser(null);
      setFormData({
        username: "",
        email: "",
        password: "",
        fullName: "",
        phone: "",
        role: "user",
        department: "",
        position: "",
      });
      fetchUsers();
    } catch (error) {
      toast({
        title: "خطا",
        description: "خطا در ذخیره کاربر",
        variant: "destructive",
      });
    }
  }

  async function handleDeleteUser(id: string) {
    try {
      await apiFetch(`/api/admin/users/${id}`, { method: "DELETE" });
      toast({ title: "موفق", description: "کاربر حذف شد" });
      fetchUsers();
    } catch (error) {
      toast({
        title: "خطا",
        description: "خطا در حذف کاربر",
        variant: "destructive",
      });
    }
  }

  function handleEditUser(user: User) {
    setEditingUser(user);
    setFormData({
      username: user.username,
      email: user.email,
      password: "",
      fullName: user.fullName,
      phone: user.phone || "",
      role: user.role,
      department: user.department || "",
      position: user.position || "",
    });
    setIsDialogOpen(true);
  }

  function handleNewUser() {
    setEditingUser(null);
    setFormData({
      username: "",
      email: "",
      password: "",
      fullName: "",
      phone: "",
      role: "user",
      department: "",
      position: "",
    });
    setIsDialogOpen(true);
  }

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold">مدیریت کاربران</h2>
            <p className="text-muted-foreground mt-1">
              مدیریت کاربران و تخصیص نقش‌ها
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={handleNewUser}>
                <Plus className="w-4 h-4 ml-2" />
                کاربر جدید
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>
                  {editingUser ? "ویرایش کاربر" : "کاربر جدید"}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">نام کاربری</label>
                  <Input
                    value={formData.username}
                    onChange={(e) =>
                      setFormData({ ...formData, username: e.target.value })
                    }
                    disabled={!!editingUser}
                    placeholder="نام کاربری"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">ایمیل</label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    placeholder="ایمیل"
                  />
                </div>
                {!editingUser && (
                  <div>
                    <label className="text-sm font-medium">رمز عبور</label>
                    <Input
                      type="password"
                      value={formData.password}
                      onChange={(e) =>
                        setFormData({ ...formData, password: e.target.value })
                      }
                      placeholder="رمز عبور"
                    />
                  </div>
                )}
                <div>
                  <label className="text-sm font-medium">نام کامل</label>
                  <Input
                    value={formData.fullName}
                    onChange={(e) =>
                      setFormData({ ...formData, fullName: e.target.value })
                    }
                    placeholder="نام کامل"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">تلفن</label>
                  <Input
                    value={formData.phone}
                    onChange={(e) =>
                      setFormData({ ...formData, phone: e.target.value })
                    }
                    placeholder="تلفن"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">نقش</label>
                  <Select
                    value={formData.role}
                    onValueChange={(value) =>
                      setFormData({ ...formData, role: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">مدیر سیستم</SelectItem>
                      <SelectItem value="manager">مدیر بخش</SelectItem>
                      <SelectItem value="user">کاربر عادی</SelectItem>
                      <SelectItem value="guest">مهمان</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">بخش</label>
                  <Input
                    value={formData.department}
                    onChange={(e) =>
                      setFormData({ ...formData, department: e.target.value })
                    }
                    placeholder="بخش"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">موقعیت</label>
                  <Input
                    value={formData.position}
                    onChange={(e) =>
                      setFormData({ ...formData, position: e.target.value })
                    }
                    placeholder="موقعیت شغلی"
                  />
                </div>
                <Button
                  onClick={handleSaveUser}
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
        ) : users.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            کاربری ثبت نشده است
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-right">نام کامل</TableHead>
                  <TableHead className="text-right">ایمیل</TableHead>
                  <TableHead className="text-right">نقش</TableHead>
                  <TableHead className="text-right">بخش</TableHead>
                  <TableHead className="text-right">موقعیت</TableHead>
                  <TableHead className="text-right">وضعیت</TableHead>
                  <TableHead className="text-right">عملیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user) => (
                  <TableRow key={user.id}>
                    <TableCell className="text-right">{user.fullName}</TableCell>
                    <TableCell className="text-right">{user.email}</TableCell>
                    <TableCell className="text-right">
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                        {user.role}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      {user.department || "-"}
                    </TableCell>
                    <TableCell className="text-right">
                      {user.position || "-"}
                    </TableCell>
                    <TableCell className="text-right">
                      <span
                        className={
                          user.isActive
                            ? "text-green-600"
                            : "text-red-600"
                        }
                      >
                        {user.isActive ? "فعال" : "غیرفعال"}
                      </span>
                    </TableCell>
                    <TableCell className="text-right flex gap-2">
                      {user.mfaEnabled && (
                        <Lock className="w-4 h-4 text-yellow-600" />
                      )}
                      <button
                        onClick={() => handleEditUser(user)}
                        className="text-blue-600 hover:underline"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteUser(user.id)}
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
