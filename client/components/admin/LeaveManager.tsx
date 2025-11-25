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
import { Plus, Edit2, Check, X } from "lucide-react";

interface Leave {
  id: string;
  employeeId: string;
  employee: {
    firstName: string;
    lastName: string;
  };
  leaveType: string;
  startDate: string;
  endDate: string;
  daysRequested: number;
  status: string;
  approverComments: string;
}

export default function LeaveManager() {
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState("pending");
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    employeeId: "",
    leaveType: "annual",
    startDate: "",
    endDate: "",
    daysRequested: 0,
  });

  useEffect(() => {
    fetchLeaves();
    fetchEmployees();
  }, [filterStatus]);

  async function fetchLeaves() {
    try {
      setLoading(true);
      const res = await apiFetch(`/api/hr/leaves?status=${filterStatus}`);
      setLeaves(res.leaves || []);
    } catch (error) {
      console.error("Failed to fetch leaves:", error);
      toast({
        title: "خطا",
        description: "خطا د�� دریافت مرخصی‌ها",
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

  async function handleRequestLeave() {
    try {
      if (!formData.employeeId || !formData.startDate || !formData.endDate) {
        toast({
          title: "خطا",
          description: "تمام فیلدها الزامی است",
          variant: "destructive",
        });
        return;
      }

      await apiFetch("/api/hr/leaves/request", {
        method: "POST",
        body: JSON.stringify(formData),
      });
      toast({ title: "موفق", description: "درخواست مرخصی ثبت شد" });
      setIsDialogOpen(false);
      resetForm();
      fetchLeaves();
    } catch (error) {
      console.error("Error requesting leave:", error);
      toast({
        title: "خطا",
        description: "خطا در ثبت درخواست مرخصی",
        variant: "destructive",
      });
    }
  }

  async function handleApproveLeave(leaveId: string) {
    try {
      await apiFetch(`/api/hr/leaves/${leaveId}/approve`, {
        method: "PUT",
        body: JSON.stringify({ approvedBy: "admin" }),
      });
      toast({ title: "موفق", description: "مرخصی تایید شد" });
      fetchLeaves();
    } catch (error) {
      console.error("Error approving leave:", error);
      toast({
        title: "خطا",
        description: "خطا در تایید مرخصی",
        variant: "destructive",
      });
    }
  }

  async function handleRejectLeave(leaveId: string) {
    try {
      await apiFetch(`/api/hr/leaves/${leaveId}/reject`, {
        method: "PUT",
        body: JSON.stringify({}),
      });
      toast({ title: "موفق", description: "مرخصی رد شد" });
      fetchLeaves();
    } catch (error) {
      console.error("Error rejecting leave:", error);
      toast({
        title: "خطا",
        description: "خطا در رد مرخصی",
        variant: "destructive",
      });
    }
  }

  function resetForm() {
    setFormData({
      employeeId: "",
      leaveType: "annual",
      startDate: "",
      endDate: "",
      daysRequested: 0,
    });
  }

  const statusColorMap: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-800",
    approved: "bg-green-100 text-green-800",
    rejected: "bg-red-100 text-red-800",
  };

  const leaveTypeMap: Record<string, string> = {
    annual: "استحقاقی",
    sick: "مرضی",
    unpaid: "بدون حقوق",
    maternity: "مادری",
    mission: "مأموریت",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold">مرخصی‌ها</h2>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pending">در انتظار</SelectItem>
              <SelectItem value="approved">تایید‌شده</SelectItem>
              <SelectItem value="rejected">رد‌شده</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              درخواست مرخصی
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>درخواست مرخصی جدید</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">کارمند</label>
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
                  نوع مرخصی
                </label>
                <Select
                  value={formData.leaveType}
                  onValueChange={(value) =>
                    setFormData({ ...formData, leaveType: value })
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="annual">استحقاقی</SelectItem>
                    <SelectItem value="sick">مرضی</SelectItem>
                    <SelectItem value="unpaid">بدون حقوق</SelectItem>
                    <SelectItem value="maternity">مادری</SelectItem>
                    <SelectItem value="mission">مأموریت</SelectItem>
                  </SelectContent>
                </Select>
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
                <label className="block text-sm font-medium mb-1">
                  تعداد روز‌ها
                </label>
                <Input
                  type="number"
                  value={formData.daysRequested}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      daysRequested: parseInt(e.target.value) || 0,
                    })
                  }
                />
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button
                  variant="outline"
                  onClick={() => setIsDialogOpen(false)}
                >
                  لغو
                </Button>
                <Button onClick={handleRequestLeave}>ثبت درخواست</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="text-center py-8">درحال بارگذاری...</div>
      ) : leaves.length === 0 ? (
        <Card className="p-8 text-center text-muted-foreground">
          مرخصی موجود نیست
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-right">کارمند</TableHead>
                <TableHead className="text-right">نوع</TableHead>
                <TableHead className="text-right">شروع</TableHead>
                <TableHead className="text-right">پایان</TableHead>
                <TableHead className="text-right">روز‌ها</TableHead>
                <TableHead className="text-right">وضعیت</TableHead>
                <TableHead className="text-center">عملیات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {leaves.map((leave) => (
                <TableRow key={leave.id}>
                  <TableCell className="text-right">
                    {leave.employee?.firstName} {leave.employee?.lastName}
                  </TableCell>
                  <TableCell className="text-right text-sm">
                    {leaveTypeMap[leave.leaveType]}
                  </TableCell>
                  <TableCell className="text-right text-sm">
                    {new Date(leave.startDate).toLocaleDateString("fa-IR")}
                  </TableCell>
                  <TableCell className="text-right text-sm">
                    {new Date(leave.endDate).toLocaleDateString("fa-IR")}
                  </TableCell>
                  <TableCell className="text-right">
                    {leave.daysRequested}
                  </TableCell>
                  <TableCell className="text-right">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        statusColorMap[leave.status] ||
                        "bg-gray-100 text-gray-800"
                      }`}
                    >
                      {leave.status === "pending"
                        ? "در انتظار"
                        : leave.status === "approved"
                          ? "تایید‌شده"
                          : "رد‌شده"}
                    </span>
                  </TableCell>
                  <TableCell className="text-center">
                    {leave.status === "pending" && (
                      <div className="flex justify-center gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-green-600"
                          onClick={() => handleApproveLeave(leave.id)}
                        >
                          <Check className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-red-600"
                          onClick={() => handleRejectLeave(leave.id)}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    )}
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
