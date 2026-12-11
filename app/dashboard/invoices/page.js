"use client";

import { useState, useEffect } from "react";
import { Plus, Search, FileText, Trash2, Eye } from "lucide-react";
import Modal from "@/components/dashboard/Modal";
import DataTable from "@/components/dashboard/DataTable";
import { Loading, EmptyState } from "@/components/dashboard/Loading";
import InvoicePreview from "@/components/dashboard/InvoicePreview";

const INITIAL_FORM = { invoiceNumber: "INV-0001", customerName: "", customerId: "", status: "pending", grandTotal: 0, notes: "" };

export default function InvoicesPage() {
  const [invoices, setInvoices] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [sales, setSales] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [deleteId, setDeleteId] = useState("");
  const [invoicePreview, setInvoicePreview] = useState(null);
  const [form, setForm] = useState({ ...INITIAL_FORM });

  const loadData = async () => {
    try {
      const endpoints = ["/api/invoices", "/api/sales", "/api/purchases", "/api/customers", "/api/suppliers"];
      const responses = await Promise.all(endpoints.map((endpoint) => fetch(endpoint)));
      const results = await Promise.all(responses.map((response) => response.json()));
      const failedIndex = responses.findIndex((response, index) => !response.ok || !results[index].success);
      if (failedIndex !== -1) {
        throw new Error(results[failedIndex].message || results[failedIndex].error || "Failed to load invoice records");
      }
      setInvoices(results[0].invoices);
      setSales(results[1].sales);
      setPurchases(results[2].purchases);
      setCustomers(results[3].customers);
      setSuppliers(results[4].suppliers);
      setError("");
    } catch (err) {
      setError(err.message || "Failed to load invoice records");
    } finally { setLoading(false); }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/invoices", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed");
      setModalOpen(false);
      setForm({ ...INITIAL_FORM });
      loadData();
    } catch (err) { setError(err.message); }
  };

  const handleDelete = async () => {
    try {
      const res = await fetch(`/api/invoices/${deleteId}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      setDeleteId("");
      loadData();
    } catch { setError("Failed to delete invoice"); }
  };

  const transactionInvoices = [
    ...sales.flatMap((sale) => {
      const customer = customers.find((item) => item._id === String(sale.customerId));
      const invoiceNumber = `SALE-${String(sale._id).toUpperCase()}`;
      const party = {
        name: sale.customerName || customer?.name || "Walk-in Customer",
        phone: customer?.phone || "",
        email: customer?.email || "",
        address: customer?.address || "",
      };
      const details = {
        kind: "sale",
        invoiceNumber,
        createdAt: sale.createdAt,
        party,
        items: sale.items || [],
        subtotal: sale.subtotal,
        discount: sale.discount,
        tax: sale.tax,
        grandTotal: sale.grandTotal,
        paidAmount: sale.paidAmount,
        remainingBalance: sale.remainingBalance,
        paymentMethod: sale.paymentMethod,
        status: sale.status,
        notes: sale.notes,
      };

      return [
        {
          _id: `buyer-${sale._id}`,
          invoiceNumber,
          recordType: "Buyer",
          partyName: party.name,
          grandTotal: sale.grandTotal,
          status: sale.status,
          createdAt: sale.createdAt,
          preview: { ...details, copy: "Buyer Copy", title: "Sales Invoice" },
        },
        {
          _id: `seller-${sale._id}`,
          invoiceNumber,
          recordType: "Seller copy",
          partyName: party.name,
          grandTotal: sale.grandTotal,
          status: sale.status,
          createdAt: sale.createdAt,
          preview: { ...details, copy: "Seller Copy", title: "Seller Copy - Sales Invoice" },
        },
      ];
    }),
    ...purchases.map((purchase) => {
      const supplier = suppliers.find((item) => item._id === String(purchase.supplierId));
      const party = {
        name: purchase.supplierName || supplier?.name || "Supplier",
        phone: supplier?.phone || "",
        email: supplier?.email || "",
        address: supplier?.address || "",
      };
      return {
        _id: `supplier-${purchase._id}`,
        invoiceNumber: `PUR-${String(purchase._id).toUpperCase()}`,
        recordType: "Supplier",
        partyName: party.name,
        grandTotal: purchase.grandTotal,
        status: purchase.status,
        createdAt: purchase.createdAt,
        preview: {
          kind: "supplier",
          title: "Supplier Purchase Invoice",
          invoiceNumber: `PUR-${String(purchase._id).toUpperCase()}`,
          createdAt: purchase.createdAt,
          party,
          items: purchase.items || [],
          subtotal: purchase.subtotal,
          discount: purchase.discount,
          tax: purchase.tax,
          grandTotal: purchase.grandTotal,
          paidAmount: purchase.paidAmount,
          remainingBalance: purchase.remainingBalance,
          paymentMethod: purchase.paymentMethod,
          status: purchase.status,
          notes: purchase.notes,
        },
      };
    }),
  ];

  const savedInvoices = invoices.map((invoice) => ({
    ...invoice,
    recordType: "Manual",
    partyName: invoice.customerName || "—",
    preview: {
      ...invoice,
      kind: "manual",
      title: "Sales Invoice",
      copy: "Invoice",
      party: { name: invoice.customerName || "—" },
      paidAmount: invoice.paidAmount || 0,
      remainingBalance: invoice.remainingBalance ?? invoice.grandTotal,
    },
  }));
  const allInvoices = [...transactionInvoices, ...savedInvoices].sort(
    (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
  );
  const filtered = allInvoices.filter((invoice) =>
    String(invoice.invoiceNumber || "").toLowerCase().includes(search.toLowerCase()) ||
    String(invoice.partyName || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Invoices</h1>
          <p className="text-gray-500 text-sm">View buyer, seller, supplier, and manual invoices</p>
        </div>
        <button
          onClick={() => { setForm({ ...INITIAL_FORM }); setModalOpen(true); }}
          className="flex items-center gap-2 bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors"
        >
          <Plus className="w-4 h-4" /> New Invoice
        </button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search invoices..."
          className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      {loading ? (
        <Loading />
      ) : filtered.length === 0 ? (
        <EmptyState title="No invoices" description="Invoices from sales and purchases will appear here" icon={FileText} />
      ) : (
        <DataTable
          columns={[
            { key: "recordType", label: "Type", render: (r) => r.recordType },
            { key: "invoiceNumber", label: "Invoice #", render: (r) => r.invoiceNumber },
            { key: "partyName", label: "Buyer / Supplier", render: (r) => r.partyName },
            { key: "grandTotal", label: "Total", render: (r) => `₨${Number(r.grandTotal).toLocaleString()}` },
            { key: "status", label: "Status", render: (r) => (
              <span className={`px-2 py-1 rounded-full text-xs font-medium ${r.status === "paid" ? "bg-green-100 text-green-600" : r.status === "partial" ? "bg-orange-100 text-orange-600" : "bg-red-100 text-red-600"}`}>
                {r.status || "pending"}
              </span>
            )},
            { key: "date", label: "Date", render: (r) => new Date(r.createdAt).toLocaleDateString() },
            { key: "actions", label: "Actions", render: (r) => (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setInvoicePreview(r.preview)}
                  className="flex items-center gap-1 text-teal-600 hover:text-teal-800 text-sm"
                >
                  <Eye className="h-4 w-4" /> View
                </button>
                {r.recordType === "Manual" && (
                  <button
                    type="button"
                    onClick={() => setDeleteId(r._id)}
                    className="flex items-center gap-1 text-red-600 hover:text-red-800 text-sm"
                  >
                    <Trash2 className="h-4 w-4" /> Delete
                  </button>
                )}
              </div>
            )},
          ]}
          data={filtered}
        />
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create Invoice" className="w-full max-w-2xl">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Invoice Number</label>
              <input className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none bg-gray-50" value={form.invoiceNumber} readOnly />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Customer</label>
              <select required className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" value={form.customerId} onChange={(e) => {
                const cust = customers.find((c) => c._id === e.target.value);
                setForm({ ...form, customerId: e.target.value, customerName: cust?.name || "" });
              }}>
                <option value="">Select customer</option>
                {customers.map((c) => (
                  <option key={c._id} value={c._id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
                <option value="partial">Partial</option>
                <option value="overdue">Overdue</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Grand Total (₨)</label>
              <input type="number" className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" value={form.grandTotal} onChange={(e) => setForm({ ...form, grandTotal: Number(e.target.value) || 0 })} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
            <textarea className="w-full px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex justify-end gap-3 pt-4">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors">Create Invoice</button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={!!deleteId} onClose={() => setDeleteId("")} title="Delete Invoice">
        <p className="mb-6">Are you sure you want to delete this invoice?</p>
        <div className="flex justify-end gap-3">
          <button onClick={() => setDeleteId("")} className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg">Cancel</button>
          <button onClick={handleDelete} className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors">Delete</button>
        </div>
      </Modal>
      <InvoicePreview invoice={invoicePreview} onClose={() => setInvoicePreview(null)} />
    </div>
  );
}