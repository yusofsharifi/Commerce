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
import { Plus, Edit2, Trash2, GitBranch } from "lucide-react";

interface WorkflowStep {
  stepNumber: number;
  name: string;
  description?: string;
  approvers?: string[];
  conditions?: Record<string, any>;
}

interface Workflow {
  id: string;
  name: string;
  description?: string;
  status: string;
  steps: WorkflowStep[];
  createdAt: string;
}

export default function WorkflowManager() {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingWorkflow, setEditingWorkflow] = useState<Workflow | null>(null);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    steps: [{ stepNumber: 1, name: "", description: "", approvers: [] }] as WorkflowStep[],
  });

  useEffect(() => {
    fetchWorkflows();
  }, []);

  async function fetchWorkflows() {
    try {
      setLoading(true);
      const data = await apiFetch("/api/admin/workflows");
      setWorkflows(data);
    } catch (error) {
      console.error("Failed to fetch workflows:", error);
      toast({
        title: "خطا",
        description: "خطا در دریا��ت فرآیندها",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveWorkflow() {
    try {
      if (!formData.name || formData.steps.length === 0) {
        toast({
          title: "خطا",
          description: "نام فرآیند و حداقل یک مرحله الزامی است",
          variant: "destructive",
        });
        return;
      }

      const payload = {
        name: formData.name,
        description: formData.description,
        steps: formData.steps,
      };

      if (editingWorkflow) {
        await apiFetch(`/api/admin/workflows/${editingWorkflow.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        toast({ title: "موفق", description: "فرآیند به‌روز شد" });
      } else {
        await apiFetch("/api/admin/workflows", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast({ title: "موفق", description: "فرآیند جدید ایجاد شد" });
      }
      setIsDialogOpen(false);
      setEditingWorkflow(null);
      setFormData({
        name: "",
        description: "",
        steps: [{ stepNumber: 1, name: "", description: "", approvers: [] }],
      });
      fetchWorkflows();
    } catch (error) {
      toast({
        title: "خطا",
        description: "خطا در ذخیره فرآیند",
        variant: "destructive",
      });
    }
  }

  async function handleDeleteWorkflow(id: string) {
    try {
      await apiFetch(`/api/admin/workflows/${id}`, { method: "DELETE" });
      toast({ title: "موفق", description: "فرآیند حذف شد" });
      fetchWorkflows();
    } catch (error) {
      toast({
        title: "خطا",
        description: "خطا در حذف فرآیند",
        variant: "destructive",
      });
    }
  }

  function handleEditWorkflow(workflow: Workflow) {
    setEditingWorkflow(workflow);
    setFormData({
      name: workflow.name,
      description: workflow.description || "",
      steps: workflow.steps || [],
    });
    setIsDialogOpen(true);
  }

  function handleNewWorkflow() {
    setEditingWorkflow(null);
    setFormData({
      name: "",
      description: "",
      steps: [{ stepNumber: 1, name: "", description: "", approvers: [] }],
    });
    setIsDialogOpen(true);
  }

  function updateStep(index: number, field: string, value: any) {
    const newSteps = [...formData.steps];
    (newSteps[index] as any)[field] = value;
    setFormData({ ...formData, steps: newSteps });
  }

  function addStep() {
    const newSteps = [...formData.steps];
    newSteps.push({
      stepNumber: newSteps.length + 1,
      name: "",
      description: "",
      approvers: [],
    });
    setFormData({ ...formData, steps: newSteps });
  }

  function removeStep(index: number) {
    const newSteps = formData.steps.filter((_, i) => i !== index);
    setFormData({ ...formData, steps: newSteps });
  }

  return (
    <div className="space-y-6">
      <Card className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold">مدیریت فرآیندها</h2>
            <p className="text-muted-foreground mt-1">
              طراحی و مدیریت گردش کار (Workflows)
            </p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={handleNewWorkflow}>
                <Plus className="w-4 h-4 ml-2" />
                فرآیند جدید
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingWorkflow ? "ویرایش فرآیند" : "فرآیند جدید"}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">نام فرآیند *</label>
                  <Input
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="نام فرآیند"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">توضیحات</label>
                  <Input
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        description: e.target.value,
                      })
                    }
                    placeholder="توضیحات فرآیند"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium block mb-3">
                    مراحل فرآیند
                  </label>
                  <div className="space-y-3">
                    {formData.steps.map((step, index) => (
                      <Card key={index} className="p-4 border-2">
                        <div className="space-y-3">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-blue-600">
                              مرحله {step.stepNumber}
                            </span>
                            {index > 0 && (
                              <button
                                onClick={() => removeStep(index)}
                                className="text-red-600 ml-auto text-sm hover:underline"
                              >
                                حذف
                              </button>
                            )}
                          </div>
                          <Input
                            placeholder="نام مرحله"
                            value={step.name}
                            onChange={(e) =>
                              updateStep(index, "name", e.target.value)
                            }
                          />
                          <Input
                            placeholder="توضیحات مرحله"
                            value={step.description || ""}
                            onChange={(e) =>
                              updateStep(index, "description", e.target.value)
                            }
                          />
                          <Input
                            placeholder="تأیید کنندگان (IDs جدا شده با کاما)"
                            value={
                              Array.isArray(step.approvers)
                                ? step.approvers.join(",")
                                : ""
                            }
                            onChange={(e) =>
                              updateStep(
                                index,
                                "approvers",
                                e.target.value
                                  .split(",")
                                  .map((s) => s.trim())
                                  .filter((s) => s)
                              )
                            }
                          />
                        </div>
                      </Card>
                    ))}
                  </div>
                  <Button
                    variant="outline"
                    onClick={addStep}
                    className="w-full mt-3"
                  >
                    <Plus className="w-4 h-4 ml-2" />
                    اضافه کردن مرحله
                  </Button>
                </div>

                <Button onClick={handleSaveWorkflow} className="w-full">
                  ذخیره فرآیند
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {loading ? (
          <div className="text-center py-8">درحال بارگذاری...</div>
        ) : workflows.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            فرآیندی ثبت نشده است
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-right">نام</TableHead>
                  <TableHead className="text-right">توضیحات</TableHead>
                  <TableHead className="text-right">مراحل</TableHead>
                  <TableHead className="text-right">وضعیت</TableHead>
                  <TableHead className="text-right">عملیات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {workflows.map((workflow) => (
                  <TableRow key={workflow.id}>
                    <TableCell className="text-right">
                      <div className="flex items-center gap-2">
                        <GitBranch className="w-4 h-4 text-blue-600" />
                        {workflow.name}
                      </div>
                    </TableCell>
                    <TableCell className="text-right text-sm">
                      {workflow.description || "-"}
                    </TableCell>
                    <TableCell className="text-right">
                      <span className="px-2 py-1 bg-gray-100 rounded text-xs">
                        {workflow.steps?.length || 0} مرحله
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <span
                        className={
                          workflow.status === "active"
                            ? "text-green-600"
                            : "text-yellow-600"
                        }
                      >
                        {workflow.status === "active" ? "فعال" : "غیرفعال"}
                      </span>
                    </TableCell>
                    <TableCell className="text-right flex gap-2">
                      <button
                        onClick={() => handleEditWorkflow(workflow)}
                        className="text-blue-600 hover:underline"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteWorkflow(workflow.id)}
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
