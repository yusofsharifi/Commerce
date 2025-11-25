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
import { Plus, Eye, Download } from "lucide-react";

interface Salary {
  id: string;
  employeeId: string;
  employee: {
    firstName: string;
    lastName: string;
  };
  month: number;
  year: number;
  baseSalary: number;
  totalIncome: number;
  totalDeductions: number;
  netSalary: number;
  paymentStatus: string;
}

export default function PayrollManager() {
  const [salaries, setSalaries] = useState<Salary[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    employeeIds: [] as string[],
  });

  useEffect(() => {
    fetchSalaries();
    fetchEmployees();
  }, [month, year]);

  async function fetchSalaries() {
    try {
      setLoading(true);
      const res = await apiFetch(`/api/hr/payroll?month=${month}&year=${year}`);
      setSalaries(res.salaries || []);
    } catch (error) {
      console.error("Failed to fetch payroll:", error);
      toast({
        title: "خطا",
        description: "خطا د�� دریافت حقوق",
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

  async function handleCalculatePayroll() {
    try {
      if (formData.employeeIds.length === 0) {
        toast({
          title: "خطا",
          description: "حداقل یک کارمند انتخاب کنید",
          variant: "destructive",
        });
        return;
      }

      await apiFetch("/api/hr/payroll/calculate", {
        method: "POST",
        body: JSON.stringify({
          employeeIds: formData.employeeIds,
          month,
          year,
        }),
      });
      toast({ title: "موفق", description: "حقوق محاسبه شد" });
      setIsDialogOpen(false);
      fetchSalaries();
    } catch (error) {
      console.error("Error calculating payroll:", error);
      toast({
        title: "خطا",
        description: "خطا در محاسبه حقوق",
        variant: "destructive",
      });
    }
  }

  async function handlePaymentStatus(salaryId: string, status: string) {
    try {
      await apiFetch(`/api/hr/payroll/${salaryId}/status`, {
        method: "PUT",
        body: JSON.stringify({
          paymentStatus: status,
          paymentDate: new Date().toISOString(),
        }),
      });
      toast({ title: "موفق", description: "وضعیت پرداخت به‌روز شد" });
      fetchSalaries();
    } catch (error) {
      console.error("Error updating payment status:", error);
      toast({
        title: "خطا",
        description: "خطا در به‌روزرسانی وضعیت",
        variant: "destructive",
      });
    }
  }

  const statusColorMap: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-800",
    paid: "bg-green-100 text-green-800",
    returned: "bg-red-100 text-red-800",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold">مدیریت حقوق و دستمزد</h2>
          <Select
            value={String(month)}
            onValueChange={(v) => setMonth(parseInt(v))}
          >
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Array.from({ length: 12 }, (_, i) => (
                <SelectItem key={i + 1} value={String(i + 1)}>
                  {
                    [
                      "فروردین",
                      "اردیبهشت",
                      "خرداد",
                      "تیر",
                      "مرداد",
                      "شهریور",
                      "مهر",
                      "آبان",
                      "آذر",
                      "دی",
                      "بهمن",
                      "اسفند",
                    ][i]
                  }
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input
            type="number"
            value={year}
            onChange={(e) => setYear(parseInt(e.target.value))}
            className="w-20"
          />
        </div>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              محاسبه حقوق
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>محاسبه حقوق</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  انتخاب کارکنان
                </label>
                <div className="border rounded p-3 max-h-48 overflow-y-auto space-y-2">
                  {employees.map((emp) => (
                    <label
                      key={emp.id}
                      className="flex items-center gap-2 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={formData.employeeIds.includes(emp.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setFormData({
                              ...formData,
                              employeeIds: [...formData.employeeIds, emp.id],
                            });
                          } else {
                            setFormData({
                              ...formData,
                              employeeIds: formData.employeeIds.filter(
                                (id) => id !== emp.id,
                              ),
                            });
                          }
                        }}
                      />
                      <span className="text-sm">
                        {emp.firstName} {emp.lastName}
                      </span>
                    </label>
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
                <Button onClick={handleCalculatePayroll}>محاسبه</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="text-center py-8">درحال بارگذاری...</div>
      ) : salaries.length === 0 ? (
        <Card className="p-8 text-center text-muted-foreground">
          حقوق برای این دوره محاسبه نشده است
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-right">کارمند</TableHead>
                <TableHead className="text-right">حقوق پایه</TableHead>
                <TableHead className="text-right">کل درآمد</TableHead>
                <TableHead className="text-right">کسورات</TableHead>
                <TableHead className="text-right">خالص</TableHead>
                <TableHead className="text-right">وضعیت</TableHead>
                <TableHead className="text-center">عملیات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {salaries.map((salary) => (
                <TableRow key={salary.id}>
                  <TableCell className="text-right">
                    {salary.employee?.firstName} {salary.employee?.lastName}
                  </TableCell>
                  <TableCell className="text-right text-sm">
                    {new Intl.NumberFormat("fa-IR").format(salary.baseSalary)}
                  </TableCell>
                  <TableCell className="text-right text-sm">
                    {new Intl.NumberFormat("fa-IR").format(salary.totalIncome)}
                  </TableCell>
                  <TableCell className="text-right text-sm">
                    {new Intl.NumberFormat("fa-IR").format(
                      salary.totalDeductions,
                    )}
                  </TableCell>
                  <TableCell className="text-right font-medium">
                    {new Intl.NumberFormat("fa-IR").format(salary.netSalary)}
                  </TableCell>
                  <TableCell className="text-right">
                    <Select
                      value={salary.paymentStatus}
                      onValueChange={(status) =>
                        handlePaymentStatus(salary.id, status)
                      }
                    >
                      <SelectTrigger className="w-24">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pending">در انتظار</SelectItem>
                        <SelectItem value="paid">واریز شده</SelectItem>
                        <SelectItem value="returned">برگشتی</SelectItem>
                      </SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="text-center">
                    <Button size="sm" variant="ghost">
                      <Eye className="w-4 h-4" />
                    </Button>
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
