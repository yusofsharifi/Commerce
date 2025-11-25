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
import { Plus, Edit2, Trash2, Clock } from "lucide-react";

interface Attendance {
  id: string;
  employeeId: string;
  employee: {
    firstName: string;
    lastName: string;
  };
  date: string;
  checkInTime: string;
  checkOutTime: string;
  workHours: number;
  overtimeHours: number;
  status: string;
  notes: string;
}

export default function AttendanceManager() {
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<Attendance | null>(null);
  const [filterDate, setFilterDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    employeeId: "",
    date: "",
    checkInTime: "",
    checkOutTime: "",
    workHours: 0,
    overtimeHours: 0,
    status: "present",
    notes: "",
  });

  useEffect(() => {
    fetchAttendance();
    fetchEmployees();
  }, [filterDate]);

  async function fetchAttendance() {
    try {
      setLoading(true);
      const res = await apiFetch(
        `/api/hr/attendance?startDate=${filterDate}&endDate=${filterDate}`,
      );
      setAttendance(res.attendance || []);
    } catch (error) {
      console.error("Failed to fetch attendance:", error);
      toast({
        title: "خطا",
        description: "خطا در دریافت حضور و غیاب",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  async function fetchEmployees() {
    try {
      const res = await apiFetch("/api/hr/employees");
      setEmployees(res.employees || []);
    } catch (error) {
      console.error("Failed to fetch employees:", error);
    }
  }

  async function handleSaveAttendance() {
    try {
      if (!formData.employeeId || !formData.date) {
        toast({
          title: "خطا",
          description: "کارمند و تاریخ الزامی است",
          variant: "destructive",
        });
        return;
      }

      const payload = {
        ...formData,
        workHours: Number(formData.workHours),
        overtimeHours: Number(formData.overtimeHours),
      };

      if (editingRecord) {
        await apiFetch(`/api/hr/attendance/${editingRecord.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        toast({ title: "موفق", description: "حضور و غیاب به‌روز شد" });
      } else {
        await apiFetch("/api/hr/attendance", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast({ title: "موفق", description: "حضور و غیاب ثبت شد" });
      }
      setIsDialogOpen(false);
      resetForm();
      fetchAttendance();
    } catch (error) {
      console.error("Error saving attendance:", error);
      toast({
        title: "خطا",
        description: "خطا در ذخیره حضور و غیاب",
        variant: "destructive",
      });
    }
  }

  function handleNewRecord() {
    setEditingRecord(null);
    resetForm();
    setFormData({ ...formData, date: filterDate });
    setIsDialogOpen(true);
  }

  function resetForm() {
    setFormData({
      employeeId: "",
      date: "",
      checkInTime: "",
      checkOutTime: "",
      workHours: 0,
      overtimeHours: 0,
      status: "present",
      notes: "",
    });
  }

  const statusColorMap: Record<string, string> = {
    present: "bg-green-100 text-green-800",
    absent: "bg-red-100 text-red-800",
    leave: "bg-yellow-100 text-yellow-800",
    mission: "bg-blue-100 text-blue-800",
    holiday: "bg-purple-100 text-purple-800",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold">حضور و غیاب</h2>
          <Input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="w-32"
          />
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleNewRecord} className="gap-2">
              <Plus className="w-4 h-4" />
              ثبت حضور و غیاب
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-96 overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingRecord ? "ویرایش حضور و غیاب" : "ثبت حضور و غیاب جدید"}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    کارمند
                  </label>
                  <Select
                    value={formData.employeeId}
                    onValueChange={(value) =>
                      setFormData({ ...formData, employeeId: value })
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="انتخاب کارمند" />
                    </SelectTrigger>
                    <SelectContent>
                      {employees.map((emp) => (
                        <SelectItem key={emp.id} value={emp.id}>
                          {emp.firstName} {emp.lastName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    تاریخ
                  </label>
                  <Input
                    type="date"
                    value={formData.date}
                    onChange={(e) =>
                      setFormData({ ...formData, date: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    ساعت ورود
                  </label>
                  <Input
                    type="time"
                    value={formData.checkInTime}
                    onChange={(e) =>
                      setFormData({ ...formData, checkInTime: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    ساعت خروج
                  </label>
                  <Input
                    type="time"
                    value={formData.checkOutTime}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        checkOutTime: e.target.value,
                      })
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1">
                    ساعات کار
                  </label>
                  <Input
                    type="number"
                    step="0.5"
                    value={formData.workHours}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        workHours: parseFloat(e.target.value) || 0,
                      })
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">
                    ساعات اضافی
                  </label>
                  <Input
                    type="number"
                    step="0.5"
                    value={formData.overtimeHours}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        overtimeHours: parseFloat(e.target.value) || 0,
                      })
                    }
                  />
                </div>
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
                    <SelectItem value="present">حاضر</SelectItem>
                    <SelectItem value="absent">غایب</SelectItem>
                    <SelectItem value="leave">مرخصی</SelectItem>
                    <SelectItem value="mission">مأموریت</SelectItem>
                    <SelectItem value="holiday">تعطیل</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  توضیحات
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) =>
                    setFormData({ ...formData, notes: e.target.value })
                  }
                  placeholder="توضیحات"
                  className="w-full border rounded px-2 py-1"
                  rows={2}
                />
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                >
                  لغو
                </Button>
                <Button onClick={handleSaveAttendance}>
                  {editingRecord ? "بروزرسانی" : "ثبت"}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="text-center py-8">درحال بارگذاری...</div>
      ) : attendance.length === 0 ? (
        <Card className="p-8 text-center text-muted-foreground">
          رکوردی برای این تاریخ موجود نیست
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-right">کارمند</TableHead>
                <TableHead className="text-right">تاریخ</TableHead>
                <TableHead className="text-right">ورود</TableHead>
                <TableHead className="text-right">خروج</TableHead>
                <TableHead className="text-right">ساعات کار</TableHead>
                <TableHead className="text-right">اضافی</TableHead>
                <TableHead className="text-right">وضعیت</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {attendance.map((record) => (
                <TableRow key={record.id}>
                  <TableCell className="text-right">
                    {record.employee?.firstName} {record.employee?.lastName}
                  </TableCell>
                  <TableCell className="text-right text-sm">
                    {new Date(record.date).toLocaleDateString("fa-IR")}
                  </TableCell>
                  <TableCell className="text-right text-sm">
                    {record.checkInTime}
                  </TableCell>
                  <TableCell className="text-right text-sm">
                    {record.checkOutTime}
                  </TableCell>
                  <TableCell className="text-right text-sm">
                    {record.workHours}
                  </TableCell>
                  <TableCell className="text-right text-sm">
                    {record.overtimeHours}
                  </TableCell>
                  <TableCell className="text-right">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        statusColorMap[record.status] ||
                        "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {record.status === "present"
                        ? "حاضر"
                        : record.status === "absent"
                          ? "غایب"
                          : record.status === "leave"
                            ? "مرخصی"
                            : record.status === "mission"
                              ? "مأموریت"
                              : "تعطیل"}
                    </span>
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
