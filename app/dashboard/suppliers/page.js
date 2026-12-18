"use client";

import { useState, useEffect } from "react";
import { Plus, Search, Users, Edit3, Trash2 } from "lucide-react";
import Modal from "@\/components\/dashboard\/Modal";
import DataTable from "@\/components\/dashboard\/DataTable";
import { Loading, EmptyState } from "@/components/dashboard/Loading";
import ExportButtons from "@/components/ExportButtons";

export default function SuppliersPage() {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [editingId, setEditingId] = useState("");
  const [form, setForm] = useState({ name: "", contactPerson: "", phone: "", email: "", address: "", openingBalance: 0 });
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState("");

  const loadSuppliers = async () => {
    try {
      const res = await fetch("/api/suppliers");
      const data = await res.json();
      if (data.success) setSuppliers(data.suppliers);
    } catch { setError("Failed to load suppliers"); } finally { setLoading(false); }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadSuppliers();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const url = editMode ? `/api/suppliers/${editingId}` : "/api/suppliers";
      const res = await fetch(url, {
        method: editMode ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed");
      setModalOpen(false);
      setForm({ name: "", contactPerson: "", phone: "", email: "", address: "", openingBalance: 0 });
      setEditMode(false);
      loadSuppliers();
    } catch (err) { setError(err.message); }
  };

  const handleDelete = async () => {
    try {
      const res = await fetch(`/api/suppliers/${deleteId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      setDeleteId("");
      loadSuppliers();
    } catch { setError("Failed to delete supplier"); }
  };

  const filtered = suppliers.filter((s) =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.phone.includes(search)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Suppliers</h1>
          <p className="text-gray-500 text-sm">Manage your supplier contacts</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-2">
          <ExportButtons
            title="Suppliers"
            fileName="suppliers"
            columns={[
              { key: "name", label: "Name" },
              { key: "contactPerson", label: "Contact Person" },
              { key: "phone", label: "Phone" },
              { key: "email", label: "Email" },
              { key: "openingBalance", label: "Balance" },
            ]}
            data={filtered.map((supplier) => ({
              name: supplier.name,
              contactPerson: supplier.contactPerson || "-",
              phone: supplier.phone,
              email: supplier.email || "-",
              openingBalance: `Rs. ${Number(supplier.openingBalance || 0).toLocaleString()}`,
            }))}
          />
          <button
            onClick={() => { setEditMode(false); setForm({ name: "", contactPerson: "", phone: "", email: "", address: "", openingBalance: 0 }); setModalOpen(true); }}
            className="flex items-center gap-2 bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors"
          >
            <Plus className="w-4 h-4" /> Add Supplier
          </button>
        </div>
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
        <EmptyState title="No suppliers found" description="Add your first supplier" icon={Users} />
      ) : (
        <DataTable
          columns={[
            { key: "name", label: "Name", render: (r) => r.name },
            { key: "contactPerson", label: "Contact Person", render: (r) => r.contactPerson || "-" },
            { key: "phone", label: "Phone", render: (r) => r.phone },
            { key: "email", label: "Email", render: (r) => r.email || "-" },
            { key: "openingBalance", label: "Balance", render: (r) => `₨${Number(r.openingBalance || 0).toLocaleString()}` },
            { key: "actions", label: "Actions", render: (r) => (
              <div className="flex gap-2">
                <button onClick={() => { setForm({ ...r, openingBalance: Number(r.openingBalance || 0) }); setEditingId(r._id); setEditMode(true); setModalOpen(true); }} className="text-teal-600 hover:text-teal-800 text-sm">Edit</button>
                <button onClick={() => { setDeleteId(r._id); setModalOpen(true); }} className="text-red-600 hover:text-red-800 text-sm">Delete</button>
              </div>
            )},
          ]}
          data={filtered}
        />
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editMode ? "Edit Supplier" : "Add Supplier"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Supplier Name</label>
              <input required className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Contact Person</label>
              <input className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" value={form.contactPerson} onChange={(e) => setForm({ ...form, contactPerson: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
              <input className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input type="email" className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
              <input className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Opening Balance (₨)</label>
              <input type="number" className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" value={form.openingBalance} onChange={(e) => setForm({ ...form, openingBalance: e.target.value })} />
            </div>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors">{editMode ? "Update" : "Save"}</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={!!deleteId} onClose={() => setDeleteId("")} title="Delete Supplier">
        <p className="mb-6">Are you sure you want to delete this supplier?</p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteId("")} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
          <button onClick={handleDelete} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">Delete</button>
        </div>
      </Modal>
    </div>
  );
}
