import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Inventory = any;
type Warehouse = any;

export default function InventoryManager() {
  const [warehouses, setWarehouses] = useState<Warehouse[]>([]);
  const [inventory, setInventory] = useState<Inventory[]>([]);
  const [lowStock, setLowStock] = useState<Inventory[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedWarehouse, setSelectedWarehouse] = useState<string>("");
  const [newItem, setNewItem] = useState({
    productId: "",
    warehouseId: "",
    quantity: 0,
  });

  useEffect(() => {
    fetchWarehouses();
    fetchInventory();
    fetchLowStock();
  }, []);

  async function fetchWarehouses() {
    try {
      const res = await apiFetch("/api/admin/warehouses");
      setWarehouses(Array.isArray(res) ? res : []);
      if (Array.isArray(res) && res.length > 0) {
        setSelectedWarehouse(res[0].id);
      }
    } catch (error) {
      console.error("Failed to fetch warehouses:", error);
    }
  }

  async function fetchInventory() {
    try {
      setLoading(true);
      const url = selectedWarehouse
        ? `/api/admin/inventory?warehouseId=${selectedWarehouse}`
        : "/api/admin/inventory";
      const res = await apiFetch(url);
      setInventory(Array.isArray(res) ? res : []);
    } catch (error) {
      console.error("Failed to fetch inventory:", error);
    } finally {
      setLoading(false);
    }
  }

  async function fetchLowStock() {
    try {
      const res = await apiFetch("/api/admin/inventory/low-stock");
      setLowStock(Array.isArray(res) ? res : []);
    } catch (error) {
      console.error("Failed to fetch low stock items:", error);
    }
  }

  async function addToInventory() {
    if (!newItem.productId || !newItem.warehouseId || newItem.quantity <= 0) {
      alert("لطفا تمام فیلدها را پر کنید");
      return;
    }
    try {
      await apiFetch("/api/admin/inventory", {
        method: "POST",
        body: JSON.stringify(newItem),
      });
      fetchInventory();
      fetchLowStock();
      setNewItem({ productId: "", warehouseId: "", quantity: 0 });
    } catch (error) {
      alert("خطا در افزودن موجودی");
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-4">سیستم انبار و موجودی</h2>

        {lowStock.length > 0 && (
          <Card className="p-4 bg-yellow-50 border-yellow-200 mb-6">
            <h3 className="font-semibold text-yellow-900 mb-3">⚠️ اخطار: کالاهای کم‌موجود</h3>
            <div className="space-y-2">
              {lowStock.map((item) => (
                <div key={item.id} className="text-sm text-yellow-800">
                  محصول {item.productId}: فقط {item.quantity} موجود (حداقل: {item.minLevel})
                </div>
              ))}
            </div>
          </Card>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="border rounded-lg p-4">
            <h3 className="font-semibold mb-4">انبارها</h3>
            <div className="space-y-2">
              {warehouses.map((warehouse) => (
                <Button
                  key={warehouse.id}
                  variant={selectedWarehouse === warehouse.id ? "default" : "outline"}
                  className="w-full justify-start"
                  onClick={() => {
                    setSelectedWarehouse(warehouse.id);
                  }}
                >
                  {warehouse.name} ({warehouse.location})
                </Button>
              ))}
            </div>
          </div>

          <div className="border rounded-lg p-4">
            <h3 className="font-semibold mb-4">افزودن موجودی جدید</h3>
            <div className="space-y-3">
              <Input
                placeholder="شناسه محصول"
                value={newItem.productId}
                onChange={(e) => setNewItem({ ...newItem, productId: e.target.value })}
              />
              <Input
                placeholder="تعداد"
                type="number"
                value={newItem.quantity}
                onChange={(e) =>
                  setNewItem({ ...newItem, quantity: parseInt(e.target.value) })
                }
              />
              <select
                className="w-full border rounded px-2 py-2"
                value={newItem.warehouseId}
                onChange={(e) =>
                  setNewItem({ ...newItem, warehouseId: e.target.value })
                }
              >
                <option value="">انتخاب انبار</option>
                {warehouses.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
              <Button onClick={addToInventory} className="w-full">
                افزودن
              </Button>
            </div>
          </div>
        </div>

        <div className="border rounded-lg p-4">
          <h3 className="font-semibold mb-4">
            موجودی انبار
            {selectedWarehouse &&
              warehouses.find((w) => w.id === selectedWarehouse) && (
                <span className="text-sm font-normal text-muted-foreground">
                  {" "}
                  - {warehouses.find((w) => w.id === selectedWarehouse)?.name}
                </span>
              )}
          </h3>
          {loading ? (
            <div className="text-center py-8">درحال بارگذاری...</div>
          ) : inventory.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              هیچ موجودی موجود نیست
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b">
                    <th className="text-right py-2">محصول</th>
                    <th className="text-center py-2">تعداد</th>
                    <th className="text-center py-2">حداقل</th>
                    <th className="text-center py-2">حداکثر</th>
                    <th className="text-right py-2">محل</th>
                  </tr>
                </thead>
                <tbody>
                  {inventory.map((item) => (
                    <tr key={item.id} className="border-b">
                      <td className="text-right py-3">{item.productId}</td>
                      <td className="text-center py-3">
                        <Badge
                          className={
                            item.quantity < item.minLevel
                              ? "bg-red-100 text-red-800"
                              : "bg-green-100 text-green-800"
                          }
                        >
                          {item.quantity}
                        </Badge>
                      </td>
                      <td className="text-center py-3">{item.minLevel}</td>
                      <td className="text-center py-3">{item.maxLevel}</td>
                      <td className="text-right py-3">{item.location || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
