"use client";
import { useState, useEffect } from "react";
import { ShoppingCart, CreditCard, Package, TrendingUp, DollarSign, Activity, Download, Printer, RefreshCw, Users, Truck, ShoppingBag, Wallet, Receipt, Plus } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from "recharts";
import Link from "next/link";
import { Loading, EmptyState } from "@/components/dashboard/Loading";
import DataTable from "@/components/dashboard/DataTable";

const KPI = ({ title, value, subtitle, icon: Icon, color }) => (
  <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-all p-5">
    <div className="flex items-start justify-between">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</p>
        <p className="text-2xl font-bold text-slate-900 mt-2">{value}</p>
        <p className="text-xs text-slate-500 mt-1">{subtitle}</p>
      </div>
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
    </div>
  </div>
);

export default function OverviewPage() {
  const [stats, setStats] = useState(null);
  const [recentSales, setRecentSales] = useState([]);
  const [recentPurchases, setRecentPurchases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    try {
      setLoading(true); setError("");
      const res = await fetch("/api/dashboard/stats", { cache: "no-store" });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || "Dashboard data could not load");
      setStats(data.stats);
      setRecentSales(data.recentSales || []);
      setRecentPurchases(data.recentPurchases || []);
    } catch (err) { setError(err.message || "Server connection failed"); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadDashboard(); }, []);

  const exportCSV = () => {
    const rows = [["ID","Customer","Total","Status","Date"], ...recentSales.map(s => [s._id, s.customerName || "Walk-in", s.grandTotal || 0, s.status || "pending", s.createdAt ? new Date(s.createdAt).toLocaleDateString() : ""])];
    const csv = rows.map(r => r.map(v => `"${String(v ?? "").replace(/"/g,'""')}"`).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob); const link = document.createElement("a"); link.href = url; link.download = "karrobar-transactions.csv"; document.body.appendChild(link); link.click(); link.remove(); URL.revokeObjectURL(url);
  };

  if (loading) return <Loading />;
  if (error) return (<div className="p-8 text-center"><h2 className="text-xl font-bold text-red-600">Dashboard Error</h2><p className="text-gray-600 my-3">{error}</p><button onClick={loadDashboard} className="px-5 py-2 bg-indigo-600 text-white rounded-lg">Try Again</button></div>);
  if (!stats) return <EmptyState title="No data" description="No dashboard data available" icon={Activity} />;

  const monthlyData = [
    { month: "Jan", sales: 45000, purchases: 30000 },
    { month: "Feb", sales: 52000, purchases: 35000 },
    { month: "Mar", sales: 48000, purchases: 32000 },
    { month: "Apr", sales: 61000, purchases: 40000 },
    { month: "May", sales: 55000, purchases: 38000 },
    { month: "Jun", sales: stats.totalRevenue || 0, purchases: stats.totalPurchases || 0 },
  ];

  return (
    <div className="space-y-6 bg-slate-50 min-h-full p-2">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard Overview</h1>
          <p className="text-slate-500 text-sm">Welcome back to Karrobar Business Management</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/dashboard/pos" className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium"><Plus className="w-4 h-4" /> Open POS</Link>
          <button onClick={exportCSV} className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-700"><Download className="w-4 h-4" /> Export CSV</button>
          <button onClick={() => window.print()} className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-700"><Printer className="w-4 h-4" /> Print Report</button>
          <button onClick={loadDashboard} className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-700"><RefreshCw className="w-4 h-4" /> Refresh</button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <KPI title="Total Sales (Revenue)" value={`Rs. ${(stats.totalRevenue || 0).toLocaleString()}`} subtitle="Total sales revenue" icon={DollarSign} color="bg-emerald-100 text-emerald-600" />
        <KPI title="Total Purchases" value={`Rs. ${(stats.totalPurchases || 0).toLocaleString()}`} subtitle="Total stock purchases" icon={ShoppingBag} color="bg-amber-100 text-amber-600" />
        <KPI title="Net Profit" value={`Rs. ${(stats.netProfit || 0).toLocaleString()}`} subtitle="Net earnings" icon={Wallet} color="bg-indigo-100 text-indigo-600" />
        <KPI title="Total Expenses" value={`Rs. ${(stats.totalExpenses || 0).toLocaleString()}`} subtitle="Operating expenses" icon={Receipt} color="bg-rose-100 text-rose-600" />
        <KPI title="Total Customers" value={stats.totalCustomers || 0} subtitle="Registered customers" icon={Users} color="bg-sky-100 text-sky-600" />
        <KPI title="Total Suppliers" value={stats.totalSuppliers || 0} subtitle="Active suppliers" icon={Truck} color="bg-teal-100 text-teal-600" />
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
        <h2 className="text-lg font-bold text-slate-900 mb-5">Sales vs Purchases Overview</h2>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyData}>
              <defs>
                <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/><stop offset="95%" stopColor="#10b981" stopOpacity={0}/></linearGradient>
                <linearGradient id="purchGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/><stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/></linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" tick={{ fill: "#64748b", fontSize: 12 }} />
              <YAxis tick={{ fill: "#64748b", fontSize: 12 }} />
              <Tooltip formatter={(v) => `Rs. ${Number(v).toLocaleString()}`} />
              <Area type="monotone" dataKey="sales" stroke="#10b981" fill="url(#salesGrad)" strokeWidth={2} name="Sales" />
              <Area type="monotone" dataKey="purchases" stroke="#f59e0b" fill="url(#purchGrad)" strokeWidth={2} name="Purchases" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900">Recent Sales</h2>
            <Link href="/dashboard/sales" className="text-sm text-indigo-600 hover:underline">View All</Link>
          </div>
          <DataTable columns={[
            { key: "id", label: "Invoice #", render: (r) => `#${String(r._id).slice(-6)}` },
            { key: "customerName", label: "Customer", render: (r) => r.customerName || "Walk-in" },
            { key: "paymentMethod", label: "Payment", render: (r) => <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-700">{r.paymentMethod || "Cash"}</span> },
            { key: "grandTotal", label: "Amount", render: (r) => `Rs. ${Number(r.grandTotal || 0).toLocaleString()}` },
            { key: "status", label: "Status", render: (r) => <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">Completed</span> },
          ]} data={recentSales} emptyMessage="No recent sales" />
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-slate-900">Recent Purchases</h2>
            <Link href="/dashboard/purchases" className="text-sm text-indigo-600 hover:underline">View All</Link>
          </div>
          <DataTable columns={[
            { key: "id", label: "Ref / Bill #", render: (r) => `#${String(r._id).slice(-6)}` },
            { key: "supplierName", label: "Supplier", render: (r) => r.supplierName || r.supplier || "-" },
            { key: "items", label: "Items", render: (r) => (r.items || []).length },
            { key: "grandTotal", label: "Total", render: (r) => `Rs. ${Number(r.grandTotal || r.total || 0).toLocaleString()}` },
            { key: "date", label: "Date", render: (r) => r.createdAt ? new Date(r.createdAt).toLocaleDateString() : "-" },
          ]} data={recentPurchases} emptyMessage="No recent purchases" />
        </div>
      </div>
    </div>
  );
}