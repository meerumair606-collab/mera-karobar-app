import Link from "next/link";
import KarrobarLogo from "@/components/KarrobarLogo";
import { ArrowRight, BarChart3, Package, Users, Receipt, ShieldCheck, Zap, Star } from "lucide-react";

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900">
      {/* Sticky glass navbar */}
      <nav className="sticky top-0 z-50 backdrop-blur-xl bg-white/70 border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <KarrobarLogo size="sm" />
          </Link>
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
            <Link href="#features" className="hover:text-indigo-600 transition">Features</Link>
            <Link href="#trust" className="hover:text-indigo-600 transition">Trust</Link>
            <Link href="/about" className="hover:text-indigo-600 transition">About</Link>
            <Link href="/contact" className="hover:text-indigo-600 transition">Contact</Link>
          </div>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm font-medium text-slate-700 hover:text-indigo-600 transition">Login</Link>
            <Link href="/login" className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-lg shadow-md shadow-indigo-500/30 transition flex items-center gap-1">
              Get Started <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-indigo-100 via-white to-white" />
        <div className="relative max-w-7xl mx-auto px-6 pt-20 pb-24 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <span className="inline-flex items-center gap-2 bg-indigo-50 text-indigo-700 text-xs font-semibold px-3 py-1.5 rounded-full tracking-wide mb-6 border border-indigo-100">
              <Zap className="w-3.5 h-3.5" /> Modern Business Solutions
            </span>
            <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight mb-6">
              Run your business with <span className="bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">confidence.</span>
            </h1>
            <p className="text-lg text-slate-600 max-w-xl leading-relaxed mb-8">
              Karrobar gives you a unified dashboard for sales, inventory, purchases, invoices and reports — so you stay in control of every rupee.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link href="/login" className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-3 rounded-xl shadow-lg shadow-indigo-500/30 transition flex items-center gap-2">
                Get Started <ArrowRight className="w-4 h-4" />
              </Link>
              <Link href="/about" className="bg-white hover:bg-slate-50 text-slate-800 font-semibold px-6 py-3 rounded-xl border border-slate-200 shadow-sm transition">
                Learn More
              </Link>
            </div>
            <div className="mt-8 flex items-center gap-3 text-sm text-slate-500">
              <div className="flex -space-x-2">
                {[1,2,3,4].map(i => <div key={i} className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-violet-500 border-2 border-white" />)}
              </div>
              <span>Trusted by growing businesses</span>
            </div>
          </div>
          {/* Glassmorphic preview card */}
          <div className="relative">
            <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500 to-violet-500 rounded-3xl blur-2xl opacity-20" />
            <div className="relative bg-white/80 backdrop-blur-xl rounded-3xl border border-slate-200 shadow-2xl p-6">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-amber-400" />
                <div className="w-3 h-3 rounded-full bg-emerald-400" />
                <span className="ml-2 text-xs text-slate-400 font-medium">dashboard.karrobar.com</span>
              </div>
              <div className="grid grid-cols-3 gap-3 mb-4">
                {[
                  { label: "Sales", val: "₨124k", c: "indigo" },
                  { label: "Stock", val: "1,204", c: "emerald" },
                  { label: "Profit", val: "₨48k", c: "amber" },
                ].map(x => (
                  <div key={x.label} className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                    <p className="text-xs text-slate-500">{x.label}</p>
                    <p className="text-lg font-bold text-slate-900">{x.val}</p>
                  </div>
                ))}
              </div>
              <div className="h-32 bg-gradient-to-br from-indigo-50 to-violet-50 rounded-xl border border-slate-100 flex items-end p-3 gap-2">
                {[40,65,30,80,55,90,70].map((h,i) => (
                  <div key={i} className="flex-1 bg-gradient-to-t from-indigo-500 to-violet-400 rounded-t-md" style={{ height: `${h}%` }} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bento features */}
      <section id="features" className="max-w-7xl mx-auto px-6 py-20">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-3">Everything your business needs</h2>
          <p className="text-slate-600 max-w-2xl mx-auto">One platform to manage sales, inventory, suppliers, invoices and reports.</p>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: BarChart3, title: "Live Reports", desc: "Daily, weekly, monthly and yearly insights at a glance.", color: "indigo" },
            { icon: Package, title: "Inventory Control", desc: "Track stock, low-stock alerts and adjustments.", color: "emerald" },
            { icon: Users, title: "Customer & Supplier", desc: "Manage balances, contacts and ledgers easily.", color: "violet" },
            { icon: Receipt, title: "Invoices & Payments", desc: "Generate invoices and record payments in seconds.", color: "amber" },
            { icon: ShieldCheck, title: "Secure & Reliable", desc: "Role-based access with secure authentication.", color: "rose" },
            { icon: Zap, title: "Fast & Responsive", desc: "Built for speed on desktop and mobile.", color: "sky" },
          ].map(f => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="group bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4 group-hover:scale-110 transition">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-lg mb-1">{f.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Trust */}
      <section id="trust" className="bg-slate-900 text-white py-20">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <div className="flex justify-center gap-1 mb-4">
            {[1,2,3,4,5].map(i => <Star key={i} className="w-5 h-5 fill-amber-400 text-amber-400" />)}
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-3">Built for trust</h2>
          <p className="text-slate-300 max-w-2xl mx-auto">Reliable, transparent and designed to grow with your business.</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-white relative z-10">
        <div className="max-w-7xl mx-auto px-6 py-10 grid md:grid-cols-4 gap-8 text-sm">
          <div>
            <div className="flex items-center gap-2 mb-3">
            <KarrobarLogo size="sm" />
            </div>
            <p className="text-slate-500">Modern business management for growing teams.</p>
          </div>
          {[
            { title: "Product", links: [{ label: "Features", href: "/#features" }, { label: "Pricing", href: "/pricing" }, { label: "Updates", href: "/updates" }] },
            { title: "Company", links: [{ label: "About", href: "/about" }, { label: "Contact", href: "/contact" }, { label: "Careers", href: "/careers" }] },
            { title: "Legal", links: [{ label: "Privacy", href: "/privacy" }, { label: "Terms", href: "/terms" }, { label: "Security", href: "/security" }] },
          ].map(col => (
            <div key={col.title}>
              <h4 className="font-semibold mb-3">{col.title}</h4>
              <ul className="space-y-2 text-slate-500">
                {col.links.map(l => <li key={l.label}><Link href={l.href} className="hover:text-indigo-600 transition">{l.label}</Link></li>)}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-slate-200 py-4 text-center text-xs text-slate-400">
          © 2026 Karrobar. All rights reserved.
        </div>
      </footer>
    </main>
  );
}