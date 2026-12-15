import Link from "next/link";

const cols = [
  { title: "Product", links: [{ label: "Features", href: "/#features" }, { label: "Pricing", href: "/pricing" }, { label: "Updates", href: "/updates" }] },
  { title: "Company", links: [{ label: "About", href: "/about" }, { label: "Contact", href: "/contact" }, { label: "Careers", href: "/careers" }] },
  { title: "Legal", links: [{ label: "Privacy", href: "/privacy" }, { label: "Terms", href: "/terms" }, { label: "Security", href: "/security" }] },
];

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
        <div>
          <p className="font-bold text-slate-900 mb-2">Karrobar</p>
          <p className="text-slate-500">Modern business management for growing teams.</p>
        </div>
        {cols.map(col => (
          <div key={col.title}>
            <h4 className="font-semibold mb-3 text-slate-900">{col.title}</h4>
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
  );
}