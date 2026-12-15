export default function Pricing() {
  const tiers = [
    { name: "Starter", price: "Free", desc: "For small shops", features: ["Basic sales & stock", "Up to 100 products", "Walk-in customers"] },
    { name: "Growth", price: "Rs 2,500/mo", desc: "For multi-staff businesses", features: ["Low-stock alerts", "Barcode billing", "Cloud product images", "Profit reports"], highlight: true },
    { name: "Business Pro", price: "Rs 5,000/mo", desc: "For multi-branch operations", features: ["Everything in Growth", "Multi-branch support", "Priority support", "Advanced analytics"] },
  ];
  return (
    <div className="flex flex-col flex-1 bg-slate-50">
      <section className="py-20 px-6 text-center">
        <h1 className="text-4xl font-extrabold text-slate-900 mb-3">Pricing</h1>
        <p className="text-slate-600 max-w-2xl mx-auto">Simple, transparent pricing for Pakistani businesses.</p>
      </section>
      <section className="max-w-6xl mx-auto px-6 pb-20 grid md:grid-cols-3 gap-6">
        {tiers.map(t => (
          <div key={t.name} className={`bg-white border rounded-2xl p-6 shadow-sm ${t.highlight ? "border-indigo-500 shadow-lg shadow-indigo-500/10" : "border-slate-200"}`}>
            <h3 className="font-bold text-xl text-slate-900">{t.name}</h3>
            <p className="text-slate-500 text-sm mt-1">{t.desc}</p>
            <p className="text-3xl font-extrabold text-indigo-600 mt-4">{t.price}</p>
            <ul className="mt-6 space-y-2 text-sm text-slate-600">
              {t.features.map(f => <li key={f}>• {f}</li>)}
            </ul>
            <button className={`mt-6 w-full py-2.5 rounded-xl font-semibold ${t.highlight ? "bg-indigo-600 text-white hover:bg-indigo-700" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}>Get Started</button>
          </div>
        ))}
      </section>
    </div>
  );
}