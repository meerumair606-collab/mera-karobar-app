import Link from "next/link";
import { Package, AlertTriangle, ScanBarcode, Image as ImageIcon, ArrowRight } from "lucide-react";
import KarrobarLogo from "@/components/KarrobarLogo";

export default function About() {
  const features = [
    { icon: Package, title: "Smart Inventory Tracking", desc: "Monitor stock levels and SKUs in real time across all products." },
    { icon: AlertTriangle, title: "Low Stock Alerts", desc: "Never run out of best-selling products with automatic alerts." },
    { icon: ScanBarcode, title: "Fast Billing & Barcodes", desc: "Quick product lookup and smooth checkout for busy counters." },
    { icon: ImageIcon, title: "Cloud Image Management", desc: "Showcase products clearly to buyers with cloud-hosted images." },
  ];

  return (
    <div className="flex flex-col flex-1 bg-slate-50 text-slate-900">
      <section className="relative overflow-hidden py-24 px-6 text-center">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(99,102,241,0.12),_transparent_60%)]" />
        <div className="relative max-w-3xl mx-auto">
          <span className="inline-block bg-indigo-50 text-indigo-700 text-xs font-semibold px-3 py-1 rounded-full tracking-wide uppercase mb-4 border border-indigo-100">
            About Karrobar
          </span>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-4 text-slate-900">
            Empowering businesses to <span className="text-indigo-600">grow smarter</span>.
          </h1>
          <p className="text-slate-600 text-lg max-w-2xl mx-auto leading-relaxed">
            Karrobar is a modern business and inventory management platform built for shopkeepers and growing businesses. Track stock, manage sales, handle billing, and never lose a sale again.
          </p>
          <div className="mt-8">
            <Link href="/login" className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold px-6 py-3 rounded-xl shadow-lg shadow-indigo-500/30 transition">
              Get Started <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map(f => {
            const Icon = f.icon;
            return (
              <div key={f.title} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all">
                <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-lg text-slate-900 mb-1">{f.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-6 py-16 text-center">
        <h2 className="text-3xl font-bold mb-4 text-slate-900">Our Mission</h2>
        <p className="text-slate-600 leading-relaxed text-lg">
          We believe every business, big or small, deserves simple, reliable tools to manage inventory, track sales, and serve customers better. Karrobar brings your entire business into one clean, fast, and modern dashboard so you can focus on what matters most — growing.
        </p>
      </section>
    </div>
  );
}