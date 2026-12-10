
"use client";

import { useState, useEffect } from "react";
import StatsCard from "@/components/dashboard/StatsCard";
import DataTable from "@/components/dashboard/DataTable";
import { Loading, EmptyState } from "@/components/dashboard/Loading";
import {
  ShoppingCart,
  CreditCard,
  Box,
  TrendingUp,
  DollarSign,
  Activity,
  Download,
  Printer,
  RefreshCw,
} from "lucide-react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

export default function OverviewPage() {
  const [stats, setStats] = useState(null);
  const [recentSales, setRecentSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    try {
      setLoading(true);
      setError("");

      const res = await fetch("/api/dashboard/stats", {
        cache: "no-store",
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Dashboard data could not load");
      }

      setStats(data.stats);
      setRecentSales(data.recentSales || []);
    } catch (err) {
      setError(err.message || "Server connection failed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadDashboard();
  }, []);

  const exportCSV = () => {
    const rows = [
      ["ID", "Customer", "Total", "Status", "Date"],
      ...recentSales.map((sale) => [
        sale._id,
        sale.customerName || "Walk-in",
        sale.grandTotal || 0,
        sale.status || "pending",
        sale.createdAt
          ? new Date(sale.createdAt).toLocaleDateString()
          : "",
      ]),
    ];

    const csv = rows
      .map((row) =>
        row
          .map((value) => `"${String(value ?? "").replace(/"/g, '""')}"`)
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "karrobar-transactions.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  const printReport = () => {
    window.print();
  };

  if (loading) return <Loading />;

  if (error) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-xl font-bold text-red-600">Dashboard Error</h2>
        <p className="text-gray-600 my-3">{error}</p>
        <button
          onClick={loadDashboard}
          className="px-5 py-2 bg-indigo-600 text-white rounded-lg"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!stats) {
    return (
      <EmptyState
        title="No data"
        description="No dashboard data available"
        icon={Activity}
      />
    );
  }

  const monthlyData = [
    { month: "Jan", sales: 45000 },
    { month: "Feb", sales: 52000 },
    { month: "Mar", sales: 48000 },
    { month: "Apr", sales: 61000 },
    { month: "May", sales: 55000 },
    { month: "Jun", sales: stats.totalRevenue || 0 },
  ];

  return (
    <div className="space-y-6">

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Dashboard Overview
          </h1>
          <p className="text-gray-500 text-sm">
            Welcome back to Karrobar Business Management
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={exportCSV}
            className="flex items-center gap-2 px-4 py-2 bg-white border rounded-lg hover:bg-gray-50 text-gray-700"
          >
            <Download size={17} />
            Export CSV
          </button>

          <button
            onClick={printReport}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            <Printer size={17} />
            Print Report
          </button>

          <button
            onClick={loadDashboard}
            className="flex items-center gap-2 px-4 py-2 bg-white border rounded-lg hover:bg-gray-50 text-gray-700"
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">

        <StatsCard
          title="Total Revenue"
          value={`₨${(stats.totalRevenue || 0).toLocaleString()}`}
          subtitle="All time"
          icon={DollarSign}
          color="green"
        />

        <StatsCard
          title="Total Sales"
          value={stats.totalSales || 0}
          subtitle="Orders placed"
          icon={ShoppingCart}
          color="blue"
        />

        <StatsCard
          title="Total Expenses"
          value={`₨${(stats.totalExpenses || 0).toLocaleString()}`}
          subtitle="All time"
          icon={CreditCard}
          color="orange"
        />

        <StatsCard
          title="Net Profit"
          value={`₨${(stats.netProfit || 0).toLocaleString()}`}
          subtitle="Revenue - Expenses"
          icon={TrendingUp}
          color="purple"
        />

      </div>

      <div className="rounded-xl border bg-white p-6">
        <h2 className="text-lg font-bold mb-5">
          Sales Overview
        </h2>

        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={monthlyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="sales"
                stroke="#10b981"
                strokeWidth={3}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-xl border bg-white p-6">
        <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Activity className="text-indigo-600" />
          Recent Transactions
        </h2>

        <DataTable
          columns={[
            {
              key: "id",
              label: "ID",
              render: (row) => `#${String(row._id).slice(-6)}`,
            },
            {
              key: "customerName",
              label: "Customer",
              render: (row) => row.customerName || "Walk-in",
            },
            {
              key: "grandTotal",
              label: "Total",
              render: (row) =>
                `₨${Number(row.grandTotal || 0).toLocaleString()}`,
            },
            {
              key: "status",
              label: "Status",
              render: (row) => row.status || "Pending",
            },
            {
              key: "date",
              label: "Date",
              render: (row) =>
                row.createdAt
                  ? new Date(row.createdAt).toLocaleDateString()
                  : "-",
            },
          ]}
          data={recentSales}
          emptyMessage="No recent transactions"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

        <div className="bg-white border rounded-xl p-6">
          <p className="text-gray-500 text-sm">Total Customers</p>
          <h2 className="text-2xl font-bold mt-2">
            {stats.totalCustomers || 0}
          </h2>
        </div>

        <div className="bg-white border rounded-xl p-6">
          <p className="text-gray-500 text-sm">Total Products</p>
          <h2 className="text-2xl font-bold mt-2">
            {stats.totalProducts || 0}
          </h2>
        </div>

        <div className="bg-white border rounded-xl p-6">
          <p className="text-gray-500 text-sm">Low Stock Alerts</p>
          <h2 className="text-2xl font-bold mt-2 text-red-600">
            {stats.lowStockProducts || 0}
          </h2>
        </div>

      </div>

    </div>
  );
}
