"use client";

import { useState, useEffect } from "react";
import { Plus, Search, Users, Edit3, Trash2, Phone, MapPin, AlertCircle, DollarSign } from "lucide-react";
import Modal from "@/components/dashboard/Modal";
import DataTable from "@/components/dashboard/DataTable";
import { Loading, EmptyState } from "@/components/dashboard/Loading";

const INITIAL_FORM = { name: "", phone: "", initialBalance: 0, address: "" };

export default function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editingId, setEditingId] = useState("");
  const [form, setForm] = useState({ ...INITIAL_FORM });
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState("");

  const loadCustomers = async () => {
    try {
      const res = await fetch("/api/customers");
      const data = await res.json();
      if (data.success) setCustomers(data.customers);
    } catch { setError("Failed to load customers"); } finally { setLoading(false); }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadCustomers();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = editMode ? `/api/customers/${editingId}` : "/api/customers";
      const method = editMode ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed");
      setModalOpen(false);
      setForm({ ...INITIAL_FORM });
      setEditMode(false);
      loadCustomers();
    } catch (err) { setError(err.message); }
  };

  const handleDelete = async () => {
    try {
      const res = await fetch(`/api/customers/${deleteId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      setDeleteId("");
      loadCustomers();
    } catch { setError("Failed to delete customer"); }
  };

  const filtered = customers.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search)
  );

  const totalCustomers = customers.length;
  const totalReceivable = customers.reduce((sum, c) => sum + (c.currentBalance || 0), 0);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Total Customers</p>
          <p className="text-2xl font-bold text-gray-900">{totalCustomers}</p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-6">
          <p className="text-sm font-medium text-gray-500 uppercase tracking-wider">Total Receivable Balance</p>
          <p className="text-2xl font-bold text-teal-600">₨{totalReceivable.toLocaleString()}</p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
          <p className="text-gray-500 text-sm">Manage your customer records</p>
        </div>
        <button
          onClick={() => { setEditMode(false); setForm({ ...INITIAL_FORM }); setModalOpen(true); }}
          className="flex items-center gap-2 bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors"
        >
          <Plus className="w-4 h-4" /> Add Customer
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search by name or phone..."
          className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <Loading />
      ) : filtered.length === 0 ? (
        <EmptyState title="No customers found" description="Try adjusting your search or add a new customer" icon={AlertCircle} />
      ) : (
        <DataTable
          columns={[
            { key: "name", label: "Name", render: (r) => r.name },
            { key: "phone", label: "Phone", render: (r) => r.phone },
            { key: "address", label: "Address", render: (r) => r.address || "-" },
            { key: "initialBalance", label: "Initial Balance", render: (r) => `₨${Number(r.initialBalance || 0).toLocaleString()}` },
            { key: "currentBalance", label: "Current Balance", render: (r) => `₨${Number(r.currentBalance || 0).toLocaleString()}` },
            { key: "actions", label: "Actions", render: (r) => (
              <div className="flex gap-2">
                <button onClick={() => { setForm({ ...r, initialBalance: Number(r.initialBalance || 0) }); setEditingId(r._id); setEditMode(true); setModalOpen(true); }} className="text-teal-600 hover:text-teal-800 text-sm">Edit</button>
                <button onClick={() => { setDeleteId(r._id); setModalOpen(true); }} className="text-red-600 hover:text-red-800 text-sm">Delete</button>
              </div>
            )},
          ]}
          data={filtered}
        />
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editMode ? "Edit Customer" : "Add Customer"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input required className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input required className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Initial Balance (₨)</label>
              <input type="number" className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" value={form.initialBalance} onChange={(e) => setForm({ ...form, initialBalance: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <input className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors">{editMode ? "Update" : "Save"}</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={!!deleteId} onClose={() => setDeleteId("")} title="Delete Customer">
        <p className="mb-6">Are you sure you want to delete this customer?</p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteId("")} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
          <button onClick={handleDelete} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">Delete</button>
        </div>
      </Modal>
    </div>
  );
}