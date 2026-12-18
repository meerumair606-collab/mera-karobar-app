"use client";

import { useState, useEffect } from "react";
import { Plus, Search, CreditCard, Trash2 } from "lucide-react";
import Modal from "@\/components\/dashboard\/Modal";
import DataTable from "@\/components\/dashboard\/DataTable";
import { Loading, EmptyState } from "@/components/dashboard/Loading";
import ExportButtons from "@/components/ExportButtons";

export default function PaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ type: "customer", amount: 0, date: "", paymentMethod: "cash", description: "", customerId: "", supplierId: "" });
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState("");

  const loadPayments = async () => {
    try {
      const res = await fetch("/api/payments");
      const data = await res.json();
      if (data.success) setPayments(data.payments);
    } catch { setError("Failed to load payments"); } finally { setLoading(false); }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadPayments();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed");
      setModalOpen(false);
      setForm({ type: "customer", amount: 0, date: "", paymentMethod: "cash", description: "", customerId: "", supplierId: "" });
      loadPayments();
    } catch (err) { setError(err.message); }
  };

  const handleDelete = async () => {
    try {
      const res = await fetch(`/api/payments/${deleteId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      setDeleteId("");
      loadPayments();
    } catch { setError("Failed to delete payment"); }
  };

  const filtered = payments.filter((p) =>
    p.type.toLowerCase().includes(search.toLowerCase()) ||
    (p.description || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Payments</h1>
          <p className="text-gray-500 text-sm">Record customer and supplier payments</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <ExportButtons
            title="Payments"
            fileName="payments"
            columns={[
              { key: "type", label: "Type" },
              { key: "amount", label: "Amount" },
              { key: "date", label: "Date" },
              { key: "paymentMethod", label: "Method" },
              { key: "description", label: "Description" },
            ]}
            data={filtered.map((payment) => ({
              type: payment.type === "customer" ? "Customer Payment" : "Supplier Payment",
              amount: `Rs. ${Number(payment.amount).toLocaleString()}`,
              date: new Date(payment.date).toLocaleDateString(),
              paymentMethod: payment.paymentMethod,
              description: payment.description || "-",
            }))}
          />
          <button
            onClick={() => { setForm({ type: "customer", amount: 0, date: "", paymentMethod: "cash", description: "", customerId: "", supplierId: "" }); setModalOpen(true); }}
            className="flex items-center gap-2 bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors"
          >
            <Plus className="w-4 h-4" /> Record Payment
          </button>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search payments..."
          className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <Loading />
      ) : filtered.length === 0 ? (
        <EmptyState title="No payments recorded" description="Record your first payment" icon={CreditCard} />
      ) : (
        <DataTable
          columns={[
            { key: "type", label: "Type", render: (r) => r.type === "customer" ? "Customer Payment" : "Supplier Payment" },
            { key: "amount", label: "Amount", render: (r) => `₨${Number(r.amount).toLocaleString()}` },
            { key: "date", label: "Date", render: (r) => new Date(r.date).toLocaleDateString() },
            { key: "paymentMethod", label: "Method", render: (r) => r.paymentMethod },
            { key: "description", label: "Description", render: (r) => r.description || "-" },
            { key: "actions", label: "Actions", render: (r) => (
              <button onClick={() => { setDeleteId(r._id); setModalOpen(true); }} className="text-red-600 hover:text-red-800 text-sm">Delete</button>
            )},
          ]}
          data={filtered}
        />
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Record Payment">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Payment Type</label>
              <select required className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                <option value="customer">Customer Payment</option>
                <option value="supplier">Supplier Payment</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Amount (₨)</label>
              <input type="number" required className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
              <input type="date" className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
              <select className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}>
                <option value="cash">Cash</option>
                <option value="card">Card</option>
                <option value="bank">Bank Transfer</option>
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors">Save</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={!!deleteId} onClose={() => setDeleteId("")} title="Delete Payment">
        <p className="mb-6">Are you sure you want to delete this payment record?</p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteId("")} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
          <button onClick={handleDelete} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">Delete</button>
        </div>
      </Modal>
    </div>
  );
}
