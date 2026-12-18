"use client";

import { useState, useEffect } from "react";
import { Package, Search, AlertTriangle, Edit3 } from "lucide-react";
import DataTable from "@/components/dashboard/DataTable";
import { Loading, EmptyState } from "@/components/dashboard/Loading";
import ExportButtons from "@/components/ExportButtons";

export default function InventoryPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [adjustingId, setAdjustingId] = useState("");
  const [adjustQty, setAdjustQty] = useState("");

  const loadProducts = async () => {
    try {
      const res = await fetch("/api/products");
      const data = await res.json();
      if (data.success) setProducts(data.products);
    } catch { setError("Failed to load inventory"); } finally { setLoading(false); }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadProducts();
  }, []);

  const handleStockAdjust = async (id) => {
    if (!adjustQty) return;
    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentStock: Number(adjustQty) }),
      });
      if (!res.ok) throw new Error("Update failed");
      setAdjustingId("");
      setAdjustQty("");
      loadProducts();
    } catch { setError("Failed to update stock"); }
  };

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.sku.toLowerCase().includes(search.toLowerCase())
  );

  const lowStock = products.filter((p) => p.currentStock <= p.minStock);
  const totalValue = products.reduce((sum, p) => sum + (p.currentStock * p.purchasePrice), 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Inventory</h1>
          <p className="text-gray-500 text-sm">Track stock levels and product movement</p>
        </div>
        <ExportButtons
          title="Inventory"
          fileName="inventory"
          columns={[
            { key: "name", label: "Product" },
            { key: "sku", label: "SKU" },
            { key: "currentStock", label: "Current Stock" },
            { key: "minStock", label: "Min Stock" },
            { key: "status", label: "Status" },
          ]}
          data={filtered.map((product) => ({
            name: product.name,
            sku: product.sku,
            currentStock: product.currentStock,
            minStock: product.minStock,
            status: product.currentStock <= product.minStock ? "Low Stock" : "OK",
          }))}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Total Inventory Value</p>
          <p className="text-2xl font-bold text-gray-900">₨{totalValue.toLocaleString()}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Low Stock Items</p>
          <p className={`text-2xl font-bold ${lowStock.length > 0 ? "text-red-600" : "text-green-600"}`}>
            {lowStock.length}
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Total Products</p>
          <p className="text-2xl font-bold text-gray-900">{products.length}</p>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search products..."
          className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <Loading />
      ) : filtered.length === 0 ? (
        <EmptyState title="No products in inventory" description="Add products first" icon={Package} />
      ) : (
        <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 font-medium text-gray-600 uppercase">Product</th>
                <th className="px-4 py-3 font-medium text-gray-600 uppercase">SKU</th>
                <th className="px-4 py-3 font-medium text-gray-600 uppercase">Current Stock</th>
                <th className="px-4 py-3 font-medium text-gray-600 uppercase">Min Stock</th>
                <th className="px-4 py-3 font-medium text-gray-600 uppercase">Status</th>
                <th className="px-4 py-3 font-medium text-gray-600 uppercase text-right">Adjust Stock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filtered.map((p) => {
                const isLow = p.currentStock <= p.minStock;
                const isAdjusting = adjustingId === p._id;
                return (
                  <tr key={p._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-gray-900">{p.name}</td>
                    <td className="px-4 py-3 text-gray-600">{p.sku}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${isLow ? "bg-red-100 text-red-600" : "bg-green-100 text-green-600"}`}>
                        {p.currentStock}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{p.minStock}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-medium ${isLow ? "text-red-600" : "text-green-600"}`}>
                        {isLow ? "Low Stock" : "OK"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      {isAdjusting ? (
                        <div className="flex items-center justify-end gap-2">
                          <input
                            type="number"
                            className="w-24 px-2 py-1.5 rounded-lg border border-gray-300 text-center"
                            value={adjustQty}
                            onChange={(e) => setAdjustQty(e.target.value)}
                            placeholder="Qty"
                            autoFocus
                          />
                          <button
                            onClick={() => handleStockAdjust(p._id)}
                            className="px-3 py-1.5 bg-teal-600 text-white text-xs rounded-lg hover:bg-teal-700 transition-colors"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => { setAdjustingId(""); setAdjustQty(""); }}
                            className="px-3 py-1.5 bg-gray-200 text-gray-700 text-xs rounded-lg hover:bg-gray-300 transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => { setAdjustingId(p._id); setAdjustQty(String(p.currentStock)); }}
                          className="px-3 py-1.5 bg-teal-600 text-white text-xs rounded-lg hover:bg-teal-700 transition-colors"
                        >
                          Adjust
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {lowStock.length > 0 && (
        <div className="rounded-xl border border-red-100 bg-red-50 p-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-red-600" />
            <span className="text-sm font-medium text-red-800">{lowStock.length} product(s) are at or below minimum stock level. Please restock soon.</span>
          </div>
        </div>
      )}
    </div>
  );
}