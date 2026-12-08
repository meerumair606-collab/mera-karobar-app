"use client";

import { useState, useEffect } from "react";
import { Plus, Search, FileText, Trash2 } from "lucide-react";
import Modal from "@\/components\/dashboard\/Modal";
import DataTable from "@\/components\/dashboard\/DataTable";
import { Loading, EmptyState } from "@/components/dashboard/Loading";

const INITIAL_FORM = { category: "", amount: 0, date: "", description: "", paymentMethod: "cash" };

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ ...INITIAL_FORM });
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState("");

  const loadExpenses = async () => {
    try {
      const res = await fetch("/api/expenses");
      const data = await res.json();
      if (data.success) setExpenses(data.expenses);
    } catch { setError("Failed to load expenses"); } finally { setLoading(false); }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadExpenses();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed");
      setModalOpen(false);
      setForm({ ...INITIAL_FORM });
      loadExpenses();
    } catch (err) { setError(err.message); }
  };

  const handleDelete = async () => {
    try {
      const res = await fetch(`/api/expenses/${deleteId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      setDeleteId("");
      loadExpenses();
    } catch { setError("Failed to delete expense"); }
  };

  const filtered = expenses.filter((e) =>
    e.category.toLowerCase().includes(search.toLowerCase()) ||
    e.description.toLowerCase().includes(search.toLowerCase())
  );

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Expenses</h1>
          <p className="text-gray-500 text-sm">Track all business expenses</p>
        </div>
        <button
          onClick={() => { setForm({ ...INITIAL_FORM }); setModalOpen(true); }}
          className="flex items-center gap-2 bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors"
        >
          <Plus className="w-4 h-4" /> Add Expense
        </button>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6 mb-4">
        <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Total Expenses</p>
        <p className="text-2xl font-bold text-red-600">₨{total.toLocaleString()}</p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search expenses..."
          className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <Loading />
      ) : filtered.length === 0 ? (
        <EmptyState title="No expense records" description="Add your first expense entry" icon={FileText} />
      ) : (
        <DataTable
          columns={[
            { key: "category", label: "Category", render: (r) => r.category },
            { key: "amount", label: "Amount", render: (r) => `₨${Number(r.amount).toLocaleString()}` },
            { key: "date", label: "Date", render: (r) => new Date(r.date).toLocaleDateString() },
            { key: "description", label: "Description", render: (r) => r.description || "-" },
            { key: "paymentMethod", label: "Method", render: (r) => r.paymentMethod },
            { key: "actions", label: "Actions", render: (r) => (
              <button onClick={() => { setDeleteId(r._id); setModalOpen(true); }} className="text-red-600 hover:text-red-800 text-sm">Delete</button>
            )},
          ]}
          data={filtered}
        />
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add Expense">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <input required className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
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

      <Modal isOpen={!!deleteId} onClose={() => setDeleteId("")} title="Delete Expense">
        <p className="mb-6">Are you sure you want to delete this expense record?</p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteId("")} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
          <button onClick={handleDelete} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">Delete</button>
        </div>
      </Modal>
    </div>
  );
}
