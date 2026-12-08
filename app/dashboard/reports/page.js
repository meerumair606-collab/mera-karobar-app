"use client";

import { useState, useEffect } from "react";
import { Search, BarChart3, FileText, Download, TrendingUp, CreditCard, Package, Users } from "lucide-react";
import DataTable from "@\/components\/dashboard\/DataTable";
import { Loading } from "@/components/dashboard/Loading";

const reportTypes = [
  { key: "daily", label: "Daily Sales", icon: BarChart3 },
  { key: "weekly", label: "Weekly Sales", icon: BarChart3 },
  { key: "monthly", label: "Monthly Sales", icon: BarChart3 },
  { key: "yearly", label: "Yearly Sales", icon: BarChart3 },
  { key: "profit-loss", label: "Profit & Loss", icon: TrendingUp },
  { key: "expenses", label: "Expense Report", icon: CreditCard },
  { key: "inventory", label: "Inventory Report", icon: Package },
  { key: "customer-balances", label: "Customer Balances", icon: Users },
  { key: "supplier-balances", label: "Supplier Balances", icon: Users },
  { key: "best-selling", label: "Best-Selling Products", icon: Package },
];

export default function ReportsPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedType, setSelectedType] = useState("monthly");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const generateReport = async () => {
    try {
      const params = new URLSearchParams({ type: selectedType, dateFrom, dateTo });
      const res = await fetch(`/api/reports?${params}`);
      const data = await res.json();
      if (data.success) setReports(data.report || []);
    } catch {
      setError("Failed to generate report");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    generateReport();
  }, [selectedType, dateFrom, dateTo]);

  const exportCSV = () => {
    if (reports.length === 0) return;
    const headers = Object.keys(reports[0]).join(",") + "\n";
    const rows = reports.map((r) => Object.values(r).join(",")).join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${selectedType}-report.csv`;
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Reports</h1>
          <p className="text-gray-500 text-sm">Generate and export business reports</p>
        </div>
        <button
          onClick={exportCSV}
          className="flex items-center gap-2 bg-teal-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-teal-700 transition-colors disabled:opacity-50"
          disabled={reports.length === 0}
        >
          <Download className="w-4 h-4" /> Export CSV
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-6">
        {reportTypes.map((rt) => (
          <button
            key={rt.key}
            onClick={() => setSelectedType(rt.key)}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              selectedType === rt.key
                ? "bg-teal-600 text-white"
                : "bg-white border border-gray-200 text-gray-700 hover:bg-gray-50"
            }`}
          >
            <rt.icon className="w-4 h-4" />
            {rt.label}
          </button>
        ))}
      </div>

      <div className="flex gap-3">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">From</label>
          <input type="date" className="px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">To</label>
          <input type="date" className="px-3 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-teal-500 outline-none" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
        </div>
      </div>

      {loading ? (
        <Loading />
      ) : reports.length === 0 ? (
        <div className="rounded-xl border border-gray-200 bg-white p-12 text-center">
          <p className="text-gray-500">No data available for this report</p>
        </div>
      ) : (
        <DataTable
          columns={Object.keys(reports[0]).map((key) => ({
            key,
            label: key.split(/(?=[A-Z])|_|-/).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(" "),
            render: (r) => r[key],
          }))}
          data={reports}
        />
      )}
    </div>
  );
}
