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
import { Plus, Gift } from "lucide-react";

interface Benefit {
  id: string;
  name: string;
  description: string;
  benefitType: string;
  amount: number;
  frequency: string;
}

export default function BenefitsManager() {
  const [benefits, setBenefits] = useState<Benefit[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isAssignOpen, setIsAssignOpen] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    benefitType: "incentive",
    amount: 0,
    frequency: "annual",
  });

  const [assignData, setAssignData] = useState({
    employeeId: "",
    benefitId: "",
    grantDate: "",
    amount: 0,
  });

  useEffect(() => {
    fetchBenefits();
    fetchEmployees();
  }, []);

  async function fetchBenefits() {
    try {
      setLoading(true);
      const res = await apiFetch("/api/hr/benefits");
      setBenefits(res.benefits || []);
    } catch (error) {
      console.error("Failed to fetch benefits:", error);
      toast({
        title: "خطا",
        description: "خطا در دریافت مزایا",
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

  async function handleCreateBenefit() {
    try {
      if (!formData.name) {
        toast({
          title: "خطا",
          description: "نام مزایا الزامی است",
          variant: "destructive",
        });
        return;
      }

      await apiFetch("/api/hr/benefits", {
        method: "POST",
        body: JSON.stringify({
          ...formData,
          amount: Number(formData.amount),
        }),
      });
      toast({ title: "موفق", description: "مزایا ایجاد شد" });
      setIsDialogOpen(false);
      resetForm();
      fetchBenefits();
    } catch (error) {
      console.error("Error creating benefit:", error);
      toast({
        title: "خطا",
        description: "خطا در ایجاد مزایا",
        variant: "destructive",
      });
    }
  }

  async function handleAssignBenefit() {
    try {
      if (
        !assignData.employeeId ||
        !assignData.benefitId ||
        !assignData.grantDate
      ) {
        toast({
          title: "خطا",
          description: "تمام فیلدها الزامی است",
          variant: "destructive",
        });
        return;
      }

      await apiFetch("/api/hr/benefits/assign", {
        method: "POST",
        body: JSON.stringify({
          ...assignData,
          amount: Number(assignData.amount),
        }),
      });
      toast({ title: "موفق", description: "مزایا به کارمند اختصاص یافت" });
      setIsAssignOpen(false);
      resetAssignForm();
    } catch (error) {
      console.error("Error assigning benefit:", error);
      toast({
        title: "خطا",
        description: "خطا در اختصاص مزایا",
        variant: "destructive",
      });
    }
  }

  function resetForm() {
    setFormData({
      name: "",
      description: "",
      benefitType: "incentive",
      amount: 0,
      frequency: "annual",
    });
  }

  function resetAssignForm() {
    setAssignData({
      employeeId: "",
      benefitId: "",
      grantDate: "",
      amount: 0,
    });
  }

  const benefitTypeMap: Record<string, string> = {
    incentive: "مشوق",
    reward: "پاداش",
    benefit: "مزایا",
  };

  const frequencyMap: Record<string, string> = {
    annual: "سالانه",
    monthly: "م��هانه",
    oneTime: "یک‌بار",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">مدیریت مزایا</h2>
        <div className="flex gap-2">
          <Dialog open={isAssignOpen} onOpenChange={setIsAssignOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="gap-2">
                اختصاص مزایا
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>اختصاص مزایا به کارمند</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      کارمند
                    </label>
                    <Select
                      value={assignData.employeeId}
                      onValueChange={(value) =>
                        setAssignData({ ...assignData, employeeId: value })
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
                      مزایا
                    </label>
                    <Select
                      value={assignData.benefitId}
                      onValueChange={(value) =>
                        setAssignData({ ...assignData, benefitId: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="انتخاب مزایا" />
                      </SelectTrigger>
                      <SelectContent>
                        {benefits.map((benefit) => (
                          <SelectItem key={benefit.id} value={benefit.id}>
                            {benefit.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      تاریخ
                    </label>
                    <Input
                      type="date"
                      value={assignData.grantDate}
                      onChange={(e) =>
                        setAssignData({
                          ...assignData,
                          grantDate: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      مبلغ
                    </label>
                    <Input
                      type="number"
                      value={assignData.amount}
                      onChange={(e) =>
                        setAssignData({
                          ...assignData,
                          amount: parseInt(e.target.value) || 0,
                        })
                      }
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => setIsAssignOpen(false)}
                  >
                    لغو
                  </Button>
                  <Button onClick={handleAssignBenefit}>اختصاص</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="w-4 h-4" />
                مزایای جدید
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>افزودن مزایای جدید</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-1">نام</label>
                  <Input
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="نام مزایا"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">
                    توضیح
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        description: e.target.value,
                      })
                    }
                    placeholder="توضیح مزایا"
                    className="w-full border rounded px-2 py-1"
                    rows={2}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      نوع
                    </label>
                    <Select
                      value={formData.benefitType}
                      onValueChange={(value) =>
                        setFormData({ ...formData, benefitType: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="incentive">مشوق</SelectItem>
                        <SelectItem value="reward">پاداش</SelectItem>
                        <SelectItem value="benefit">مزایا</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      دوره
                    </label>
                    <Select
                      value={formData.frequency}
                      onValueChange={(value) =>
                        setFormData({ ...formData, frequency: value })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="annual">سالانه</SelectItem>
                        <SelectItem value="monthly">ماهانه</SelectItem>
                        <SelectItem value="oneTime">یک‌بار</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">مبلغ</label>
                  <Input
                    type="number"
                    value={formData.amount}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        amount: parseInt(e.target.value) || 0,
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
                  <Button onClick={handleCreateBenefit}>ایجاد</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-8">درحال بارگذاری...</div>
      ) : benefits.length === 0 ? (
        <Card className="p-8 text-center text-muted-foreground">
          مزایایی موجود نیست
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-right">نام</TableHead>
                <TableHead className="text-right">نوع</TableHead>
                <TableHead className="text-right">مبلغ</TableHead>
                <TableHead className="text-right">دوره</TableHead>
                <TableHead className="text-right">توضیح</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {benefits.map((benefit) => (
                <TableRow key={benefit.id}>
                  <TableCell className="text-right font-medium">
                    {benefit.name}
                  </TableCell>
                  <TableCell className="text-right text-sm">
                    {benefitTypeMap[benefit.benefitType]}
                  </TableCell>
                  <TableCell className="text-right">
                    {new Intl.NumberFormat("fa-IR").format(benefit.amount)}
                  </TableCell>
                  <TableCell className="text-right text-sm">
                    {frequencyMap[benefit.frequency]}
                  </TableCell>
                  <TableCell className="text-right text-sm">
                    {benefit.description}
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
