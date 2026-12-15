export default function Updates() {
  const items = [
    { date: "Dec 2026", title: "Smart Inventory & Low-Stock Alerts", desc: "Real-time stock tracking with automatic low-stock notifications." },
    { date: "Nov 2026", title: "Fast Barcode Billing", desc: "Quick product lookup and smooth POS checkout." },
    { date: "Oct 2026", title: "Cloud Product Image Uploads", desc: "Showcase products clearly with cloud-hosted images." },
    { date: "Sep 2026", title: "Unified Profit & Expense Dashboard", desc: "Track revenue, expenses, and net profit in one place." },
  ];
  return (
    <div className="flex flex-col flex-1 bg-slate-50">
      <section className="py-20 px-6 text-center">
        <h1 className="text-4xl font-extrabold text-slate-900 mb-3">Updates</h1>
        <p className="text-slate-600 max-w-2xl mx-auto">Latest releases and improvements to Karrobar.</p>
      </section>
      <section className="max-w-3xl mx-auto px-6 pb-20 space-y-6">
        {items.map(i => (
          <div key={i.title} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <p className="text-xs font-semibold text-indigo-600 uppercase tracking-wider">{i.date}</p>
            <h3 className="font-bold text-lg text-slate-900 mt-1">{i.title}</h3>
            <p className="text-sm text-slate-600 mt-2">{i.desc}</p>
          </div>
        ))}
      </section>
    </div>
  );
}