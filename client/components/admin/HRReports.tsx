import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { apiFetch } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts";

export default function HRReports() {
  const [summary, setSummary] = useState<any>(null);
  const [turnover, setTurnover] = useState<any>(null);
  const [salaryReport, setSalaryReport] = useState<any>(null);
  const [attendanceReport, setAttendanceReport] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    fetchReports();
  }, []);

  async function fetchReports() {
    try {
      setLoading(true);
      const [summaryRes, turnoverRes, salaryRes, attendanceRes] =
        await Promise.all([
          apiFetch("/api/hr/reports/summary"),
          apiFetch(`/api/hr/reports/turnover?year=${new Date().getFullYear()}`),
          apiFetch(
            `/api/hr/reports/salary?month=${new Date().getMonth() + 1}&year=${new Date().getFullYear()}`,
          ),
          apiFetch(
            `/api/hr/reports/attendance?month=${new Date().getMonth() + 1}&year=${new Date().getFullYear()}`,
          ),
        ]);

      setSummary(summaryRes);
      setTurnover(turnoverRes);
      setSalaryReport(salaryRes);
      setAttendanceReport(attendanceRes);
    } catch (error) {
      console.error("Failed to fetch reports:", error);
      toast({
        title: "خطا",
        description: "خطا در دریافت گزارشات",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return <div className="text-center py-8">درحال بارگذاری گزارشات...</div>;
  }

  const attendanceData = attendanceReport
    ? [
        {
          name: "حاضر",
          value: attendanceReport.present,
          fill: "#10b981",
        },
        {
          name: "غایب",
          value: attendanceReport.absent,
          fill: "#ef4444",
        },
        {
          name: "مرخصی",
          value: attendanceReport.onLeave,
          fill: "#eab308",
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">گزارشات منابع انسانی</h2>

      {/* Summary Cards */}
      {summary && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <Card className="p-4">
            <div className="text-sm text-muted-foreground">کل کارکنان</div>
            <div className="text-3xl font-bold mt-2">
              {summary.totalEmployees}
            </div>
            <div className="text-xs text-green-600 mt-1">
              {summary.activeEmployees} فعال
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-sm text-muted-foreground">حاضری امروز</div>
            <div className="text-3xl font-bold mt-2">
              {summary.attendanceToday}
            </div>
            <div className="text-xs text-blue-600 mt-1">
              {summary.totalEmployees > 0
                ? (
                    (summary.attendanceToday / summary.totalEmployees) *
                    100
                  ).toFixed(1)
                : 0}
              %
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-sm text-muted-foreground">درخواست منتظر</div>
            <div className="text-3xl font-bold mt-2">
              {summary.pendingLeaves}
            </div>
            <div className="text-xs text-yellow-600 mt-1">مرخصی</div>
          </Card>
          <Card className="p-4">
            <div className="text-sm text-muted-foreground">
              هزینه حقوق ماهانه
            </div>
            <div className="text-2xl font-bold mt-2">
              {new Intl.NumberFormat("fa-IR", {
                notation: "compact",
              }).format(summary.totalSalaryExpense)}
            </div>
            <div className="text-xs text-purple-600 mt-1">
              {summary.salariesThisMonth} کارمند
            </div>
          </Card>
        </div>
      )}

      {/* Attendance Distribution Chart */}
      {attendanceReport && (
        <Card className="p-6">
          <h3 className="font-semibold mb-4">توزیع حضور و غیاب</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={attendanceData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, value }) => `${name}: ${value}`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {attendanceData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </Card>
      )}

      {/* Salary Report */}
      {salaryReport && (
        <Card className="p-6">
          <h3 className="font-semibold mb-4">خلاصه حقوق و دستمزد</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-sm text-muted-foreground">کل درآمد</div>
              <div className="text-2xl font-bold mt-1">
                {new Intl.NumberFormat("fa-IR", {
                  notation: "compact",
                }).format(salaryReport.totalGrossSalary)}
              </div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">کل کسورات</div>
              <div className="text-2xl font-bold mt-1">
                {new Intl.NumberFormat("fa-IR", {
                  notation: "compact",
                }).format(salaryReport.totalDeductions)}
              </div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">کل خالص</div>
              <div className="text-2xl font-bold mt-1 text-green-600">
                {new Intl.NumberFormat("fa-IR", {
                  notation: "compact",
                }).format(salaryReport.totalNetSalary)}
              </div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">میانگین حقوق</div>
              <div className="text-2xl font-bold mt-1">
                {new Intl.NumberFormat("fa-IR", {
                  notation: "compact",
                }).format(salaryReport.averageSalary)}
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Turnover Report */}
      {turnover && (
        <Card className="p-6">
          <h3 className="font-semibold mb-4">گزارش تغییر نیروی انسانی</h3>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <div className="text-sm text-muted-foreground">کل کارکنان</div>
              <div className="text-3xl font-bold mt-2">
                {turnover.totalEmployees}
              </div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">خاتمه همکاری</div>
              <div className="text-3xl font-bold mt-2 text-red-600">
                {turnover.terminatedEmployees}
              </div>
            </div>
            <div>
              <div className="text-sm text-muted-foreground">نرخ تغییر</div>
              <div className="text-3xl font-bold mt-2 text-yellow-600">
                {turnover.turnoverRate}%
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Recent Performance Reviews */}
      {summary && summary.recentPerformances && (
        <Card className="p-6">
          <h3 className="font-semibold mb-4">آخرین ارزیابی‌های عملکرد</h3>
          <div className="space-y-3">
            {summary.recentPerformances.map((perf: any) => (
              <div
                key={perf.id}
                className="flex items-center justify-between border-b pb-2 last:border-b-0"
              >
                <div>
                  <div className="font-medium">
                    {perf.employee?.firstName} {perf.employee?.lastName}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {new Date(perf.reviewDate).toLocaleDateString("fa-IR")}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold">
                    {perf.overallRating.toFixed(1)}/5
                  </div>
                  <div className="text-xs text-muted-foreground">امتیاز کل</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
