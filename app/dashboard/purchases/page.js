"use client";

import { useState, useEffect } from "react";
import { Plus, Search, Truck } from "lucide-react";
import Modal from "@/components/dashboard/Modal";
import DataTable from "@/components/dashboard/DataTable";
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

  const [form, setForm] = useState({
    supplierId: "",
    items: [{ productId: "", quantity: 1, price: 0 }],
    discount: 0,
    tax: 0,
    paidAmount: 0,
    paymentMethod: "cash",
    notes: "",
  });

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/purchases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed");
      setModalOpen(false);
      setForm({ supplierId: "", items: [{ productId: "", quantity: 1, price: 0 }], discount: 0, tax: 0, paidAmount: 0, paymentMethod: "cash", notes: "" });
      loadPurchases();
    } catch (err) { setError(err.message); }
  };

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

  const addItem = () => {
    setForm((prev) => ({ ...prev, items: [...prev.items, { productId: "", quantity: 1, price: 0 }] }));
  };

  const removeItem = (idx) => {
    setForm((prev) => {
      const items = [...prev.items];
      items.splice(idx, 1);
      return { ...prev, items };
    });
  };

  const updateItem = (idx, field, value) => {
    setForm((prev) => {
      const items = [...prev.items];
      items[idx] = { ...items[idx], [field]: value };
      return { ...prev, items };
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Purchases</h1>
          <p className="text-gray-500 text-sm">Record supplier purchases</p>
        </div>
        <button
          onClick={() => { setForm({ supplierId: "", items: [{ productId: "", quantity: 1, price: 0 }], discount: 0, tax: 0, paidAmount: 0, paymentMethod: "cash", notes: "" }); setModalOpen(true); }}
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
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Supplier</label>
              <select required className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" value={form.supplierId} onChange={(e) => setForm({ ...form, supplierId: e.target.value })}>
                <option value="">Select supplier</option>
                {suppliers.map((s) => (
                  <option key={s._id} value={s._id}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Discount (₨)</label>
              <input type="number" className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" value={form.discount} onChange={(e) => setForm({ ...form, discount: Number(e.target.value) || 0 })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tax (₨)</label>
              <input type="number" className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" value={form.tax} onChange={(e) => setForm({ ...form, tax: Number(e.target.value) || 0 })} />
            </div>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
            <h3 className="text-sm font-medium text-gray-600 uppercase tracking-wider mb-3">Items</h3>
            <div className="space-y-3">
              {form.items.map((item, idx) => (
                <div key={idx} className="flex gap-2">
                  <select className="flex-1 px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" value={item.productId} onChange={(e) => {
                    const prod = products.find((p) => p._id === e.target.value);
                    updateItem(idx, "productId", e.target.value);
                    if (prod) {
                      updateItem(idx, "productName", prod.name);
                      updateItem(idx, "price", prod.purchasePrice || 0);
                    }
                  }}>
                    <option value="">Select product</option>
                    {products.map((p) => (
                      <option key={p._id} value={p._id}>{p.name} - ₨{Number(p.purchasePrice).toLocaleString()}</option>
                    ))}
                  </select>
                  <input type="number" className="w-20 px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" value={item.quantity} onChange={(e) => updateItem(idx, "quantity", Number(e.target.value) || 0)} placeholder="Qty" />
                  <input type="number" className="w-24 px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" value={item.price} onChange={(e) => updateItem(idx, "price", Number(e.target.value) || 0)} placeholder="Price" />
                  {form.items.length > 1 && (
                    <button type="button" onClick={() => removeItem(idx)} className="text-red-500 hover:text-red-700">×</button>
                  )}
                </div>
              ))}
              <button type="button" onClick={addItem} className="text-sm text-teal-600 hover:text-teal-800 flex items-center gap-1 mt-2">
                <Plus className="w-3 h-3" /> Add Item
              </button>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Paid Amount (₨)</label>
            <input type="number" className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" value={form.paidAmount} onChange={(e) => setForm({ ...form, paidAmount: Number(e.target.value) || 0 })} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
            <select className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}>
              <option value="cash">Cash</option>
              <option value="card">Card</option>
              <option value="bank">Bank Transfer</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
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