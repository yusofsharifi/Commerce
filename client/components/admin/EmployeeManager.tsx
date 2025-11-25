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
import { Plus, Edit2, Trash2, User } from "lucide-react";

interface Employee {
  id: string;
  personalCode: string;
  firstName: string;
  lastName: string;
  position: string;
  department: string;
  email: string;
  primaryPhone: string;
  baseSalary: number;
  employmentType: string;
  workStatus: string;
  startDate: string;
}

export default function EmployeeManager() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [managers, setManagers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    personalCode: "",
    firstName: "",
    lastName: "",
    fatherName: "",
    gender: "male",
    birthDate: "",
    maritalStatus: "single",
    nationality: "Iranian",
    nationalId: "",
    passportNo: "",
    idIssuePlace: "",
    primaryPhone: "",
    emergencyPhone: "",
    email: "",
    organizationEmail: "",
    state: "",
    city: "",
    address: "",
    postalCode: "",
    emergencyContactName: "",
    emergencyContactRelation: "",
    emergencyContactPhone: "",
    position: "",
    department: "",
    managerId: "",
    employmentType: "full-time",
    startDate: "",
    endDate: "",
    workLocation: "",
    jobLevel: "mid",
    salaryGroup: "",
    shiftPattern: "morning",
    jobDescription: "",
    baseSalary: 0,
    paymentType: "monthly",
    currency: "IRR",
    bankAccount: "",
    iban: "",
    bankName: "",
    accountHolderName: "",
    bonusPercentage: 0,
  });

  useEffect(() => {
    fetchEmployees();
  }, []);

  async function fetchEmployees() {
    try {
      setLoading(true);
      const res = await apiFetch("/api/hr/employees");
      setEmployees(res.employees || []);
      setManagers(res.employees || []);
    } catch (error) {
      console.error("Failed to fetch employees:", error);
      toast({
        title: "خطا",
        description: "خطا در دریافت لیست کارکنان",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveEmployee() {
    try {
      if (!formData.firstName || !formData.position) {
        toast({
          title: "خطا",
          description: "نام و سمت الزامی است",
          variant: "destructive",
        });
        return;
      }

      const payload = {
        ...formData,
        baseSalary: Number(formData.baseSalary),
        bonusPercentage: Number(formData.bonusPercentage),
      };

      if (editingEmployee) {
        await apiFetch(`/api/hr/employees/${editingEmployee.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        toast({ title: "موفق", description: "کارمند به‌روز شد" });
      } else {
        await apiFetch("/api/hr/employees", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast({ title: "موفق", description: "کارمند جدید ایجاد شد" });
      }
      setIsDialogOpen(false);
      resetForm();
      fetchEmployees();
    } catch (error) {
      console.error("Error saving employee:", error);
      toast({
        title: "خطا",
        description: "خطا در ذخیره کارمند",
        variant: "destructive",
      });
    }
  }

  async function handleDeleteEmployee(id: string) {
    if (!confirm("آیا مطمئن هستید؟")) return;
    try {
      await apiFetch(`/api/hr/employees/${id}`, { method: "DELETE" });
      toast({ title: "موفق", description: "کارمند حذف شد" });
      fetchEmployees();
    } catch (error) {
      console.error("Error deleting employee:", error);
      toast({
        title: "خطا",
        description: "خطا در حذف کارمند",
        variant: "destructive",
      });
    }
  }

  function handleEditEmployee(employee: Employee) {
    setEditingEmployee(employee);
    setFormData({
      personalCode: employee.personalCode,
      firstName: employee.firstName,
      lastName: employee.lastName,
      fatherName: "",
      gender: "male",
      birthDate: "",
      maritalStatus: "single",
      nationality: "Iranian",
      nationalId: "",
      passportNo: "",
      idIssuePlace: "",
      primaryPhone: employee.primaryPhone || "",
      emergencyPhone: "",
      email: employee.email || "",
      organizationEmail: "",
      state: "",
      city: "",
      address: "",
      postalCode: "",
      emergencyContactName: "",
      emergencyContactRelation: "",
      emergencyContactPhone: "",
      position: employee.position,
      department: employee.department,
      managerId: "",
      employmentType: employee.employmentType,
      startDate: employee.startDate.split("T")[0],
      endDate: "",
      workLocation: "",
      jobLevel: "mid",
      salaryGroup: "",
      shiftPattern: "morning",
      jobDescription: "",
      baseSalary: employee.baseSalary,
      paymentType: "monthly",
      currency: "IRR",
      bankAccount: "",
      iban: "",
      bankName: "",
      accountHolderName: "",
      bonusPercentage: 0,
    });
    setIsDialogOpen(true);
  }

  function handleNewEmployee() {
    setEditingEmployee(null);
    resetForm();
    setIsDialogOpen(true);
  }

  function resetForm() {
    setFormData({
      personalCode: "",
      firstName: "",
      lastName: "",
      fatherName: "",
      gender: "male",
      birthDate: "",
      maritalStatus: "single",
      nationality: "Iranian",
      nationalId: "",
      passportNo: "",
      idIssuePlace: "",
      primaryPhone: "",
      emergencyPhone: "",
      email: "",
      organizationEmail: "",
      state: "",
      city: "",
      address: "",
      postalCode: "",
      emergencyContactName: "",
      emergencyContactRelation: "",
      emergencyContactPhone: "",
      position: "",
      department: "",
      managerId: "",
      employmentType: "full-time",
      startDate: "",
      endDate: "",
      workLocation: "",
      jobLevel: "mid",
      salaryGroup: "",
      shiftPattern: "morning",
      jobDescription: "",
      baseSalary: 0,
      paymentType: "monthly",
      currency: "IRR",
      bankAccount: "",
      iban: "",
      bankName: "",
      accountHolderName: "",
      bonusPercentage: 0,
    });
  }

  const statusColorMap: Record<string, string> = {
    active: "bg-green-100 text-green-800",
    inactive: "bg-red-100 text-red-800",
    on_leave: "bg-yellow-100 text-yellow-800",
    on_mission: "bg-blue-100 text-blue-800",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">مدیریت کارکنان</h2>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleNewEmployee} className="gap-2">
              <Plus className="w-4 h-4" />
              افزودن کارمند
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-96 overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingEmployee ? "ویرایش کارمند" : "افزودن کارمند جدید"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    کد پرسنلی
                  </label>
                  <Input
                    value={formData.personalCode}
                    onChange={(e) =>
                      setFormData({ ...formData, personalCode: e.target.value })
                    }
                    placeholder="مثال: EMP001"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">نام</label>
                  <Input
                    value={formData.firstName}
                    onChange={(e) =>
                      setFormData({ ...formData, firstName: e.target.value })
                    }
                    placeholder="نام"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    نام خانوادگی
                  </label>
                  <Input
                    value={formData.lastName}
                    onChange={(e) =>
                      setFormData({ ...formData, lastName: e.target.value })
                    }
                    placeholder="نام خانوادگی"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-sm font-medium mb-1">سمت</label>
                  <Input
                    value={formData.position}
                    onChange={(e) =>
                      setFormData({ ...formData, position: e.target.value })
                    }
                    placeholder="سمت شغلی"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">بخش</label>
                  <Input
                    value={formData.department}
                    onChange={(e) =>
                      setFormData({ ...formData, department: e.target.value })
                    }
                    placeholder="بخش سازمانی"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    نوع استخدام
                  </label>
                  <Select
                    value={formData.employmentType}
                    onValueChange={(value) =>
                      setFormData({ ...formData, employmentType: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="full-time">تمام‌وقت</SelectItem>
                      <SelectItem value="part-time">پاره‌وقت</SelectItem>
                      <SelectItem value="contract">پیمانی</SelectItem>
                      <SelectItem value="project">پروژه‌ای</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    ایمیل
                  </label>
                  <Input
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    placeholder="ایمیل شخصی"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">تلفن</label>
                  <Input
                    value={formData.primaryPhone}
                    onChange={(e) =>
                      setFormData({ ...formData, primaryPhone: e.target.value })
                    }
                    placeholder="شماره تماس"
                  />
                </div>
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
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    حقوق پایه
                  </label>
                  <Input
                    type="number"
                    value={formData.baseSalary}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        baseSalary: parseInt(e.target.value) || 0,
                      })
                    }
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    درصد بونوس
                  </label>
                  <Input
                    type="number"
                    value={formData.bonusPercentage}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        bonusPercentage: parseInt(e.target.value) || 0,
                      })
                    }
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    شماره حساب
                  </label>
                  <Input
                    value={formData.bankAccount}
                    onChange={(e) =>
                      setFormData({ ...formData, bankAccount: e.target.value })
                    }
                    placeholder="شماره حساب"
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
                <Button onClick={handleSaveEmployee}>
                  {editingEmployee ? "بروزرسانی" : "افزودن"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="text-center py-8">درحال بارگذاری...</div>
      ) : employees.length === 0 ? (
        <Card className="p-8 text-center text-muted-foreground">
          هیچ کارمندی موجود نیست
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-right">کد</TableHead>
                <TableHead className="text-right">نام و نام خانوادگی</TableHead>
                <TableHead className="text-right">سمت</TableHead>
                <TableHead className="text-right">بخش</TableHead>
                <TableHead className="text-right">تلفن</TableHead>
                <TableHead className="text-right">نوع استخدام</TableHead>
                <TableHead className="text-right">حقوق</TableHead>
                <TableHead className="text-right">وضعیت</TableHead>
                <TableHead className="text-center">عملیات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {employees.map((employee) => (
                <TableRow key={employee.id}>
                  <TableCell className="text-right font-medium">
                    {employee.personalCode}
                  </TableCell>
                  <TableCell className="text-right">
                    {employee.firstName} {employee.lastName}
                  </TableCell>
                  <TableCell className="text-right">
                    {employee.position}
                  </TableCell>
                  <TableCell className="text-right">
                    {employee.department}
                  </TableCell>
                  <TableCell className="text-right text-sm">
                    {employee.primaryPhone}
                  </TableCell>
                  <TableCell className="text-right text-sm">
                    {employee.employmentType === "full-time"
                      ? "تمام‌وقت"
                      : employee.employmentType === "part-time"
                        ? "پاره‌وقت"
                        : employee.employmentType === "contract"
                          ? "پیمانی"
                          : "پروژه‌ای"}
                  </TableCell>
                  <TableCell className="text-right text-sm">
                    {new Intl.NumberFormat("fa-IR").format(employee.baseSalary)}
                  </TableCell>
                  <TableCell className="text-right">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        statusColorMap[employee.workStatus] ||
                        "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {employee.workStatus === "active"
                        ? "فعال"
                        : employee.workStatus === "inactive"
                          ? "غیرفعال"
                          : "مرخصی"}
                    </span>
                  </TableCell>
                  <TableCell className="text-center">
                    <div className="flex justify-center gap-2">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEditEmployee(employee)}
                      >
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-red-600 hover:text-red-700"
                        onClick={() => handleDeleteEmployee(employee.id)}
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
