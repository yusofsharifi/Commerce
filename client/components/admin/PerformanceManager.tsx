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
import { Plus, Star } from "lucide-react";

interface Performance {
  id: string;
  employeeId: string;
  employee: {
    firstName: string;
    lastName: string;
  };
  reviewDate: string;
  reviewer: string;
  quality: number;
  creativity: number;
  teamwork: number;
  commitment: number;
  punctuality: number;
  overallRating: number;
  comments: string;
}

export default function PerformanceManager() {
  const [performances, setPerformances] = useState<Performance[]>([]);
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    employeeId: "",
    reviewDate: new Date().toISOString().split("T")[0],
    reviewer: "مدیر HR",
    quality: 3,
    creativity: 3,
    teamwork: 3,
    commitment: 3,
    punctuality: 3,
    comments: "",
    improvementPlan: "",
    nextReviewDate: "",
  });

  useEffect(() => {
    fetchPerformances();
    fetchEmployees();
  }, []);

  async function fetchPerformances() {
    try {
      setLoading(true);
      const res = await apiFetch("/api/hr/performance");
      setPerformances(res.performance || []);
    } catch (error) {
      console.error("Failed to fetch performance:", error);
      toast({
        title: "خطا",
        description: "خطا در دریافت ارزیابی‌ها",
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

  async function handleCreateReview() {
    try {
      if (!formData.employeeId) {
        toast({
          title: "خطا",
          description: "کارمند را انتخاب کنید",
          variant: "destructive",
        });
        return;
      }

      await apiFetch("/api/hr/performance/review", {
        method: "POST",
        body: JSON.stringify(formData),
      });
      toast({ title: "موفق", description: "ارزیابی ثبت شد" });
      setIsDialogOpen(false);
      resetForm();
      fetchPerformances();
    } catch (error) {
      console.error("Error creating review:", error);
      toast({
        title: "خطا",
        description: "خطا در ثبت ارزیابی",
        variant: "destructive",
      });
    }
  }

  function resetForm() {
    setFormData({
      employeeId: "",
      reviewDate: new Date().toISOString().split("T")[0],
      reviewer: "مدیر HR",
      quality: 3,
      creativity: 3,
      teamwork: 3,
      commitment: 3,
      punctuality: 3,
      comments: "",
      improvementPlan: "",
      nextReviewDate: "",
    });
  }

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-1">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={`w-4 h-4 ${
              i < rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
            }`}
          />
        ))}
      </div>
    );
  };

  const ratingColor = (rating: number) => {
    if (rating >= 4.5) return "bg-green-100 text-green-800";
    if (rating >= 3.5) return "bg-blue-100 text-blue-800";
    if (rating >= 2.5) return "bg-yellow-100 text-yellow-800";
    return "bg-red-100 text-red-800";
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">ارزیابی عملکرد</h2>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              ارزیابی جدید
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-96 overflow-y-auto">
            <DialogHeader>
              <DialogTitle>ارزیابی عملکرد جدید</DialogTitle>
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
                    value={formData.reviewDate}
                    onChange={(e) =>
                      setFormData({ ...formData, reviewDate: e.target.value })
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-5 gap-2">
                {[
                  { key: "quality", label: "کیفیت" },
                  { key: "creativity", label: "خلاقیت" },
                  { key: "teamwork", label: "تیم‌ورک" },
                  { key: "commitment", label: "تعهد" },
                  { key: "punctuality", label: "دقیقی" },
                ].map((item) => (
                  <div key={item.key}>
                    <label className="block text-sm font-medium mb-1">
                      {item.label}
                    </label>
                    <Input
                      type="number"
                      min="1"
                      max="5"
                      value={formData[item.key as keyof typeof formData]}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          [item.key]: parseInt(e.target.value) || 1,
                        })
                      }
                    />
                  </div>
                ))}
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">نظرات</label>
                <textarea
                  value={formData.comments}
                  onChange={(e) =>
                    setFormData({ ...formData, comments: e.target.value })
                  }
                  placeholder="نظرات"
                  className="w-full border rounded px-2 py-1"
                  rows={2}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  برنامه بهبود
                </label>
                <textarea
                  value={formData.improvementPlan}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      improvementPlan: e.target.value,
                    })
                  }
                  placeholder="برنامه بهبود عملکرد"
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
                <Button onClick={handleCreateReview}>ثبت</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? (
        <div className="text-center py-8">درحال بارگذاری...</div>
      ) : performances.length === 0 ? (
        <Card className="p-8 text-center text-muted-foreground">
          ارزیابی موجود نیست
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-right">کارمند</TableHead>
                <TableHead className="text-right">تاریخ</TableHead>
                <TableHead className="text-right">کیفیت</TableHead>
                <TableHead className="text-right">خلاقیت</TableHead>
                <TableHead className="text-right">تیم‌ورک</TableHead>
                <TableHead className="text-right">تعهد</TableHead>
                <TableHead className="text-right">دقیقی</TableHead>
                <TableHead className="text-right">امتیاز کل</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {performances.map((perf) => (
                <TableRow key={perf.id}>
                  <TableCell className="text-right">
                    {perf.employee?.firstName} {perf.employee?.lastName}
                  </TableCell>
                  <TableCell className="text-right text-sm">
                    {new Date(perf.reviewDate).toLocaleDateString("fa-IR")}
                  </TableCell>
                  <TableCell className="text-right">
                    {renderStars(perf.quality)}
                  </TableCell>
                  <TableCell className="text-right">
                    {renderStars(perf.creativity)}
                  </TableCell>
                  <TableCell className="text-right">
                    {renderStars(perf.teamwork)}
                  </TableCell>
                  <TableCell className="text-right">
                    {renderStars(perf.commitment)}
                  </TableCell>
                  <TableCell className="text-right">
                    {renderStars(perf.punctuality)}
                  </TableCell>
                  <TableCell className="text-right">
                    <span
                      className={`px-2 py-1 rounded-full text-sm font-medium ${ratingColor(
                        perf.overallRating,
                      )}`}
                    >
                      {perf.overallRating.toFixed(1)}/5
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
