"use client";

import { useState, useEffect } from "react";
import { Plus, Search, ShoppingCart, Edit3, Trash2 } from "lucide-react";
import Modal from "@\/components\/dashboard\/Modal";
import DataTable from "@\/components\/dashboard\/DataTable";
import { Loading, EmptyState } from "@/components/dashboard/Loading";
import ExportButtons from "@/components/ExportButtons";

export default function SalesPage() {
  const [sales, setSales] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saleModal, setSaleModal] = useState(false);
  const [editingSale, setEditingSale] = useState(null);
  const [saleUpdate, setSaleUpdate] = useState({ paidAmount: 0, paymentMethod: "cash", notes: "" });
  const [deleteId, setDeleteId] = useState("");
  const [search, setSearch] = useState("");
  const [newSale, setNewSale] = useState({
    customerId: "",
    items: [{ productId: "", quantity: 1 }],
    discount: 0,
    tax: 0,
    paidAmount: 0,
    paymentMethod: "cash",
    notes: "",
  });

  const loadSales = async () => {
    try {
      const res = await fetch("/api/sales");
      const data = await res.json();
      if (data.success) setSales(data.sales);
    } catch { setError("Failed to load sales"); } finally { setLoading(false); }
  };

  const loadCustomers = async () => {
    try {
      const res = await fetch("/api/customers");
      const data = await res.json();
      if (data.success) setCustomers(data.customers);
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
    loadSales();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadCustomers();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadProducts();
  }, []);

  const handleCreateSale = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newSale),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to create sale");
      setSaleModal(false);
      setNewSale({
        customerId: "",
        items: [{ productId: "", quantity: 1 }],
        discount: 0,
        tax: 0,
        paidAmount: 0,
        paymentMethod: "cash",
        notes: "",
      });
      loadSales();
    } catch (err) { setError(err.message); }
  };

  const handleUpdateSale = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`/api/sales/${editingSale._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(saleUpdate),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to update sale");
      setEditingSale(null);
      loadSales();
    } catch (err) { setError(err.message); }
  };

  const handleDelete = async () => {
    try {
      const res = await fetch(`/api/sales/${deleteId}`, { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to delete sale");
      setDeleteId("");
      loadSales();
    } catch (err) { setError(err.message); }
  };

  const filtered = sales.filter((s) =>
    (s.customerName || "").toLowerCase().includes(search.toLowerCase()) ||
    String(s._id).includes(search)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Sales</h1>
          <p className="text-gray-500 text-sm">Manage sales transactions</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <ExportButtons
            title="Sales"
            fileName="sales"
            columns={[
              { key: "saleNumber", label: "Sale #" },
              { key: "customerName", label: "Customer" },
              { key: "grandTotal", label: "Total" },
              { key: "paidAmount", label: "Paid" },
              { key: "remainingBalance", label: "Balance" },
              { key: "status", label: "Status" },
              { key: "date", label: "Date" },
            ]}
            data={filtered.map((sale) => ({
              saleNumber: `#${String(sale._id).slice(-6)}`,
              customerName: sale.customerName || "Walk-in",
              grandTotal: `Rs. ${Number(sale.grandTotal).toLocaleString()}`,
              paidAmount: `Rs. ${Number(sale.paidAmount).toLocaleString()}`,
              remainingBalance: `Rs. ${Number(sale.remainingBalance).toLocaleString()}`,
              status: sale.status || "pending",
              date: new Date(sale.createdAt).toLocaleDateString(),
            }))}
          />
          <button
            onClick={() => setSaleModal(true)}
            className="flex items-center gap-2 bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors"
          >
            <Plus className="w-4 h-4" /> New Sale
          </button>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search sales..."
          className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <Loading />
      ) : filtered.length === 0 ? (
        <EmptyState title="No sales yet" description="Create your first sale" icon={ShoppingCart} />
      ) : (
        <DataTable
          columns={[
            { key: "id", label: "Sale #", render: (r) => `#${String(r._id).slice(-6)}` },
            { key: "customerName", label: "Customer", render: (r) => r.customerName || "Walk-in" },
            { key: "grandTotal", label: "Total", render: (r) => `₨${Number(r.grandTotal).toLocaleString()}` },
            { key: "paidAmount", label: "Paid", render: (r) => `₨${Number(r.paidAmount).toLocaleString()}` },
            { key: "remainingBalance", label: "Balance", render: (r) => `₨${Number(r.remainingBalance).toLocaleString()}` },
            { key: "status", label: "Status", render: (r) => r.status || "pending" },
            { key: "date", label: "Date", render: (r) => new Date(r.createdAt).toLocaleDateString() },
            { key: "actions", label: "Actions", render: (r) => (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  aria-label={`Update sale #${String(r._id).slice(-6)}`}
                  onClick={() => {
                    setError("");
                    setSaleUpdate({
                      paidAmount: Number(r.paidAmount || 0),
                      paymentMethod: r.paymentMethod || "cash",
                      notes: r.notes || "",
                    });
                    setEditingSale(r);
                  }}
                  className="flex items-center gap-1 text-teal-600 hover:text-teal-800 text-sm"
                >
                  <Edit3 className="w-4 h-4" /> Update
                </button>
                <button
                  type="button"
                  aria-label={`Delete sale #${String(r._id).slice(-6)}`}
                  onClick={() => { setError(""); setDeleteId(r._id); }}
                  className="flex items-center gap-1 text-red-600 hover:text-red-800 text-sm"
                >
                  <Trash2 className="w-4 h-4" /> Delete
                </button>
              </div>
            )},
          ]}
          data={filtered.map((s) => ({ ...s, id: s._id, customerName: s.customerName || "Walk-in" }))}
        />
      )}

      <Modal isOpen={saleModal} onClose={() => setSaleModal(false)} title="Create New Sale" className="w-full max-w-3xl">
        <form onSubmit={handleCreateSale} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Customer</label>
              <select
                required
                className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none"
                value={newSale.customerId}
                onChange={(e) => {
                  const cust = customers.find((c) => c._id === e.target.value);
                  setNewSale((prev) => ({
                    ...prev,
                    customerId: e.target.value,
                    customerName: cust?.name || "",
                    items: [{ ...prev.items[0], productId: "" }],
                  }));
                }}
              >
                <option value="">Select customer</option>
                {customers.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Discount (₨)</label>
              <input type="number" className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" value={newSale.discount} onChange={(e) => setNewSale((prev) => ({ ...prev, discount: e.target.value }))} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tax (₨)</label>
              <input type="number" className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" value={newSale.tax} onChange={(e) => setNewSale((prev) => ({ ...prev, tax: e.target.value }))} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Paid Amount (₨)</label>
            <input type="number" className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" value={newSale.paidAmount} onChange={(e) => setNewSale((prev) => ({ ...prev, paidAmount: e.target.value }))} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
            <select className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" value={newSale.paymentMethod} onChange={(e) => setNewSale((prev) => ({ ...prev, paymentMethod: e.target.value }))}>
              <option value="cash">Cash</option>
              <option value="card">Card</option>
              <option value="bank">Bank Transfer</option>
            </select>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
            <h3 className="text-sm font-medium text-gray-600 uppercase tracking-wider mb-3">Items</h3>
            <div className="space-y-3">
              {newSale.items.map((item, idx) => (
                <div key={idx} className="flex gap-2">
                  <select className="flex-1 px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" value={item.productId} onChange={(e) => {
                    const prod = products.find((p) => p._id === e.target.value);
                    const items = [...newSale.items];
                    items[idx] = { ...item, productId: e.target.value, productName: prod?.name || "", price: prod?.sellingPrice || 0 };
                    setNewSale((prev) => ({ ...prev, items }));
                  }}>
                    <option value="">Select product</option>
                    {products.map((p) => (
                      <option key={p._id} value={p._id}>{p.name} - ₨{Number(p.sellingPrice).toLocaleString()}</option>
                    ))}
                  </select>
                  <input type="number" className="w-20 px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" value={item.quantity} onChange={(e) => {
                    const items = [...newSale.items];
                    items[idx] = { ...item, quantity: Number(e.target.value) || 0 };
                    setNewSale((prev) => ({ ...prev, items }));
                  }} />
                  {newSale.items.length > 1 && (
                    <button type="button" onClick={() => {
                      const items = [...newSale.items];
                      items.splice(idx, 1);
                      setNewSale((prev) => ({ ...prev, items }));
                    }} className="text-red-500 hover:text-red-700">×</button>
                  )}
                </div>
              ))}
              <button type="button" onClick={() => {
                setNewSale((prev) => ({ ...prev, items: [...prev.items, { productId: "", quantity: 1 }] }));
              }} className="text-sm text-teal-600 hover:text-teal-800 flex items-center gap-1 mt-2">
                <Plus className="w-3 h-3" /> Add Item
              </button>
            </div>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={() => setSaleModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors">Complete Sale</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={!!editingSale} onClose={() => setEditingSale(null)} title="Update Sale">
        <form onSubmit={handleUpdateSale} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Paid Amount (₨)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              required
              className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none"
              value={saleUpdate.paidAmount}
              onChange={(e) => setSaleUpdate((prev) => ({ ...prev, paidAmount: e.target.value }))}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
            <select
              className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none"
              value={saleUpdate.paymentMethod}
              onChange={(e) => setSaleUpdate((prev) => ({ ...prev, paymentMethod: e.target.value }))}
            >
              <option value="cash">Cash</option>
              <option value="card">Card</option>
              <option value="bank">Bank Transfer</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea
              rows={3}
              className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none"
              value={saleUpdate.notes}
              onChange={(e) => setSaleUpdate((prev) => ({ ...prev, notes: e.target.value }))}
            />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setEditingSale(null)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors">Update Sale</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={!!deleteId} onClose={() => setDeleteId("")} title="Delete Sale">
        <p className="mb-6">Are you sure you want to delete this sale? Stock will NOT be restored automatically.</p>
        {error && <p className="mb-4 text-sm text-red-600">{error}</p>}
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteId("")} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
          <button onClick={handleDelete} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">Delete</button>
        </div>
      </Modal>
    </div>
  );
}
