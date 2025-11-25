import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Account = any;
type JournalEntry = any;

export default function AccountingManager() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [report, setReport] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [newEntry, setNewEntry] = useState({
    entryDate: new Date().toISOString().split("T")[0],
    description: "",
    type: "income",
    amount: 0,
    accountId: "",
    reference: "",
  });

  useEffect(() => {
    fetchAccounts();
    fetchEntries();
    fetchReport();
  }, []);

  async function fetchAccounts() {
    try {
      const res = await apiFetch("/api/admin/accounts");
      setAccounts(Array.isArray(res) ? res : []);
    } catch (error) {
      console.error("Failed to fetch accounts:", error);
    }
  }

  async function fetchEntries() {
    try {
      setLoading(true);
      const res = await apiFetch("/api/admin/journal-entries");
      setEntries(Array.isArray(res) ? res : []);
    } catch (error) {
      console.error("Failed to fetch entries:", error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchReport() {
    try {
      const res = await apiFetch("/api/admin/accounting/report");
      setReport(res);
    } catch (error) {
      console.error("Failed to fetch report:", error);
    }
  }

  async function addEntry() {
    if (!newEntry.description || !newEntry.accountId || newEntry.amount <= 0) {
      alert("لطفا تمام فیلدها را پر کنید");
      return;
    }
    try {
      await apiFetch("/api/admin/journal-entries", {
        method: "POST",
        body: JSON.stringify(newEntry),
      });
      fetchEntries();
      fetchReport();
      setNewEntry({
        entryDate: new Date().toISOString().split("T")[0],
        description: "",
        type: "income",
        amount: 0,
        accountId: "",
        reference: "",
      });
    } catch (error) {
      alert("خطا در افزودن ثبت‌گرد");
    }
  }

  async function verifyEntry(id: string) {
    try {
      await apiFetch(`/api/admin/journal-entries/${id}/verify`, {
        method: "PUT",
      });
      fetchEntries();
      fetchReport();
    } catch (error) {
      alert("خطا در تأیید ثبت‌گرد");
    }
  }

  const typeColorMap: Record<string, string> = {
    income: "bg-green-100 text-green-800",
    expense: "bg-red-100 text-red-800",
    transfer: "bg-blue-100 text-blue-800",
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-4">سیستم حسابداری</h2>

        {report && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card className="p-4">
              <div className="text-sm text-muted-foreground">کل درآمد</div>
              <div className="text-2xl font-bold mt-2 text-green-600">
                {new Intl.NumberFormat("fa-IR").format(report.totalIncome)}
              </div>
            </Card>
            <Card className="p-4">
              <div className="text-sm text-muted-foreground">کل هزینه</div>
              <div className="text-2xl font-bold mt-2 text-red-600">
                {new Intl.NumberFormat("fa-IR").format(report.totalExpense)}
              </div>
            </Card>
            <Card className="p-4">
              <div className="text-sm text-muted-foreground">درآمد خالص</div>
              <div className="text-2xl font-bold mt-2 text-blue-600">
                {new Intl.NumberFormat("fa-IR").format(report.netIncome)}
              </div>
            </Card>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="border rounded-lg p-4">
            <h3 className="font-semibold mb-4">حساب‌های موجود</h3>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {accounts.map((account) => (
                <div key={account.id} className="flex justify-between items-center border-b pb-2">
                  <div>
                    <div className="font-medium">{account.name}</div>
                    <div className="text-sm text-muted-foreground">
                      کد: {account.code} | نوع: {account.type}
                    </div>
                  </div>
                  <div className="text-lg font-bold">
                    {new Intl.NumberFormat("fa-IR").format(account.balance)}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="border rounded-lg p-4">
            <h3 className="font-semibold mb-4">ثبت ثبت‌گرد جدید</h3>
            <div className="space-y-3">
              <Input
                type="date"
                value={newEntry.entryDate}
                onChange={(e) =>
                  setNewEntry({ ...newEntry, entryDate: e.target.value })
                }
              />
              <Input
                placeholder="توضیح"
                value={newEntry.description}
                onChange={(e) =>
                  setNewEntry({ ...newEntry, description: e.target.value })
                }
              />
              <select
                className="w-full border rounded px-2 py-2"
                value={newEntry.type}
                onChange={(e) => setNewEntry({ ...newEntry, type: e.target.value })}
              >
                <option value="income">درآمد</option>
                <option value="expense">هزینه</option>
                <option value="transfer">انتقال</option>
              </select>
              <Input
                placeholder="مبلغ"
                type="number"
                value={newEntry.amount}
                onChange={(e) =>
                  setNewEntry({ ...newEntry, amount: parseInt(e.target.value) })
                }
              />
              <select
                className="w-full border rounded px-2 py-2"
                value={newEntry.accountId}
                onChange={(e) =>
                  setNewEntry({ ...newEntry, accountId: e.target.value })
                }
              >
                <option value="">انتخاب حساب</option>
                {accounts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
              <Button onClick={addEntry} className="w-full">
                ثبت ثبت‌گرد
              </Button>
            </div>
          </div>
        </div>

        <div className="border rounded-lg p-4">
          <h3 className="font-semibold mb-4">ثبت‌گردهای اخیر</h3>
          {loading ? (
            <div className="text-center py-8">درحال بارگذاری...</div>
          ) : entries.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              هیچ ثبت‌گردی موجود نیست
            </div>
          ) : (
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {entries.map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between border-b pb-3 last:border-b-0"
                >
                  <div className="flex-1">
                    <div className="font-medium">{entry.description}</div>
                    <div className="text-sm text-muted-foreground">
                      {new Date(entry.entryDate).toLocaleDateString("fa-IR")} |
                      حساب: {entry.account?.name}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={typeColorMap[entry.type] || ""}>
                      {new Intl.NumberFormat("fa-IR").format(entry.amount)}
                    </Badge>
                    <Badge
                      className={
                        entry.status === "verified"
                          ? "bg-green-100 text-green-800"
                          : "bg-yellow-100 text-yellow-800"
                      }
                    >
                      {entry.status}
                    </Badge>
                    {entry.status !== "verified" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => verifyEntry(entry.id)}
                      >
                        تأیید
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
