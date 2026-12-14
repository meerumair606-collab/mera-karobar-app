"use client";

import Link from "next/link";
import KarrobarLogo from "@/components/KarrobarLogo";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  Box,
  Package,
  ShoppingCart,
  Truck,
  CreditCard,
  FileText,
  BarChart3,
  Settings,
  LogOut,
  ChevronLeft,
  Menu,
  Tag,
} from "lucide-react";

const sections = [
  { title: "Main", items: [{ name: "Overview", href: "/dashboard", icon: LayoutDashboard }] },
  { title: "Catalog & Stock", items: [
    { name: "Categories", href: "/dashboard/categories", icon: Tag },
    { name: "Products", href: "/dashboard/products", icon: Box },
    { name: "Inventory", href: "/dashboard/inventory", icon: Package },
  ]},
  { title: "Transactions", items: [
    { name: "POS", href: "/dashboard/pos", icon: ShoppingCart },
    { name: "Sales", href: "/dashboard/sales", icon: ShoppingCart },
    { name: "Purchases", href: "/dashboard/purchases", icon: Truck },
    { name: "Invoices", href: "/dashboard/invoices", icon: FileText },
  ]},
  { title: "People", items: [
    { name: "Customers", href: "/dashboard/customers", icon: Users },
    { name: "Suppliers", href: "/dashboard/suppliers", icon: Users },
  ]},
  { title: "Finance", items: [
    { name: "Income", href: "/dashboard/income", icon: CreditCard },
    { name: "Expenses", href: "/dashboard/expenses", icon: FileText },
    { name: "Payments", href: "/dashboard/payments", icon: CreditCard },
  ]},
  { title: "System", items: [
    { name: "Reports", href: "/dashboard/reports", icon: BarChart3 },
    { name: "Settings", href: "/dashboard/settings", icon: Settings },
  ]},
];

export function Sidebar({ isOpen, setIsOpen }) {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-gray-900/90 backdrop-blur-sm transition-opacity duration-300 ${isOpen ? "opacity-100" : "opacity-0 pointer-events-none"} lg:hidden`}
        onClick={() => setIsOpen(false)}
      />
      <aside
        className={`fixed left-0 top-0 h-screen w-64 bg-[#0B1120] text-white border-r border-slate-800/80 z-50 transform transition-transform duration-300 ${isOpen ? "translate-x-0" : "-translate-x-full"} lg:relative lg:translate-x-0 lg:static flex flex-col sticky top-0`}
      >
        <div className="flex items-center justify-between h-16 px-6 border-b border-slate-800/80 shrink-0">
          <Link href="/dashboard" className="flex items-center gap-2">
            <KarrobarLogo size="sm" showText={false} />
            <span className="font-bold text-lg tracking-tight text-white">Karrobar</span>
          </Link>
          <button onClick={() => setIsOpen(false)} className="lg:hidden p-2 text-gray-400 hover:text-white">
            <ChevronLeft className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5 sidebar-nav">
          {sections.map((section) => (
            <div key={section.title}>
              <p className="px-3 mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">{section.title}</p>
              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      onClick={() => setIsOpen(false)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors outline-none focus:outline-none focus-visible:outline-none ${
                        isActive
                          ? "bg-indigo-600/20 text-indigo-400 border border-indigo-500/30"
                          : "text-slate-400 hover:bg-slate-800/60 hover:text-white"
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      {item.name}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800 shrink-0">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-rose-400 hover:bg-rose-500/10 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}

export function TopBar({ onMenuClick }) {
  return (
    <header className="sticky top-0 z-30 h-16 bg-white/80 backdrop-blur border-b border-slate-200 flex items-center justify-between px-6 shrink-0">
      <div className="flex items-center gap-3">
        <button onClick={onMenuClick} className="p-2 text-slate-600 hover:text-slate-900 lg:hidden">
          <Menu className="w-5 h-5" />
        </button>
        <span className="text-lg font-bold text-slate-900 hidden lg:block">Dashboard</span>
      </div>
      <div className="flex items-center gap-4">
        <div className="hidden sm:flex flex-col items-end gap-1">
          <span className="text-sm font-medium text-slate-900">Admin</span>
          <span className="text-xs text-slate-500">administrator</span>
        </div>
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white font-bold">
          A
        </div>
      </div>
    </header>
  );
}