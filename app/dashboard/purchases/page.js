"use client";

import { useState, useEffect } from "react";
import { Plus, Search, Truck } from "lucide-react";
import Modal from "@\/components\/dashboard\/Modal";
import DataTable from "@\/components\/dashboard\/DataTable";
import { Loading, EmptyState } from "@/components/dashboard/Loading";

export default function PurchasesPage() {
  const [purchases, setPurchases] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [deleteId, setDeleteId] = useState("");
  const [search, setSearch] = useState("");

  const loadPurchases = async () => {
    try {
      const res = await fetch("/api/purchases");
      const data = await res.json();
      if (data.success) setPurchases(data.purchases);
    } catch { setError("Failed to load purchases"); } finally { setLoading(false); }
  };

  const loadSuppliers = async () => {
    try {
      const res = await fetch("/api/suppliers");
      const data = await res.json();
      if (data.success) setSuppliers(data.suppliers);
    } catch {}
  };

  const loadProducts = async () => {
    try {
      const res = await fetch("/api/products");
      const data = await res.json();
      if (data.success) setProducts(data.products);
    } catch {}
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadPurchases();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadSuppliers();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadProducts();
  }, []);

  const handleDelete = async () => {
    try {
      const res = await fetch(`/api/purchases/${deleteId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      setDeleteId("");
      loadPurchases();
    } catch { setError("Failed to delete purchase"); }
  };

  const filtered = purchases.filter((p) =>
    (p.supplierName || "").toLowerCase().includes(search.toLowerCase()) ||
    String(p._id).includes(search)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Purchases</h1>
          <p className="text-gray-500 text-sm">Record supplier purchases</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors"
        >
          <Plus className="w-4 h-4" /> New Purchase
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search purchases..."
          className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <Loading />
      ) : filtered.length === 0 ? (
        <EmptyState title="No purchases yet" description="Record your first purchase" icon={Truck} />
      ) : (
        <DataTable
          columns={[
            { key: "id", label: "Purchase #", render: (r) => `#${String(r._id).slice(-6)}` },
            { key: "supplierName", label: "Supplier", render: (r) => r.supplierName || "Unknown" },
            { key: "grandTotal", label: "Total", render: (r) => `₨${Number(r.grandTotal).toLocaleString()}` },
            { key: "paidAmount", label: "Paid", render: (r) => `₨${Number(r.paidAmount).toLocaleString()}` },
            { key: "remainingBalance", label: "Balance", render: (r) => `₨${Number(r.remainingBalance).toLocaleString()}` },
            { key: "status", label: "Status", render: (r) => r.status || "pending" },
            { key: "date", label: "Date", render: (r) => new Date(r.createdAt).toLocaleDateString() },
          ]}
          data={filtered.map((p) => ({ ...p, id: p._id }))}
        />
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Record New Purchase" className="w-full max-w-3xl">
        <form className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Supplier</label>
              <select className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none">
                <option value="">Select supplier</option>
                {suppliers.map((s) => (
                  <option key={s._id} value={s._id}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Discount (₨)</label>
              <input type="number" className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" defaultValue={0} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tax (₨)</label>
              <input type="number" className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" defaultValue={0} />
            </div>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
            <h3 className="text-sm font-medium text-gray-600 uppercase tracking-wider mb-3">Items</h3>
            <div className="space-y-3">
              <div className="flex gap-2">
                <select className="flex-1 px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none">
                  <option value="">Select product</option>
                  {products.map((p) => (
                    <option key={p._id} value={p._id}>{p.name}</option>
                  ))}
                </select>
                <input type="number" className="w-20 px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" placeholder="Qty" />
                <input type="number" className="w-24 px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" placeholder="Price" />
                <button type="button" className="text-red-500 hover:text-red-700">×</button>
              </div>
              <button type="button" className="text-sm text-teal-600 hover:text-teal-800 flex items-center gap-1 mt-2">
                <Plus className="w-3 h-3" /> Add Item
              </button>
            </div>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors">Record Purchase</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={!!deleteId} onClose={() => setDeleteId("")} title="Delete Purchase">
        <p className="mb-6">Are you sure you want to delete this purchase?</p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteId("")} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
          <button onClick={handleDelete} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">Delete</button>
        </div>
      </Modal>
    </div>
  );
}
