export default function Careers() {
  const roles = [
    { title: "Full-Stack Next.js Developer", desc: "Build and scale the Karrobar platform." },
    { title: "Customer Onboarding Specialist", desc: "Help new shopkeepers get started." },
    { title: "UI/UX Designer", desc: "Design clean, usable business interfaces." },
  ];
  return (
    <div className="flex flex-col flex-1 bg-slate-50">
      <section className="py-20 px-6 text-center">
        <h1 className="text-4xl font-extrabold text-slate-900 mb-3">Careers</h1>
        <p className="text-slate-600 max-w-2xl mx-auto">Join Karrobar in digitizing local businesses across Pakistan.</p>
      </section>
      <section className="max-w-4xl mx-auto px-6 pb-20 space-y-4">
        {roles.map(r => (
          <div key={r.title} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900">{r.title}</h3>
              <p className="text-sm text-slate-600 mt-1">{r.desc}</p>
            </div>
            <a href="mailto:hello@karrobar.com" className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700">Apply</a>
          </div>
        ))}
        <p className="text-center text-sm text-slate-500 mt-6">Apply via email at hello@karrobar.com</p>
      </section>
    </div>
  );
}