export default function Privacy() {
  return (
    <div className="flex flex-col flex-1 bg-slate-50">
      <section className="py-20 px-6">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-4xl font-extrabold text-slate-900 mb-6">Privacy Policy</h1>
          <div className="space-y-4 text-slate-600 leading-relaxed">
            <p>Karrobar collects business data you provide: inventory, sales, invoices, customers, suppliers, and account details. This data is used solely to operate and improve the platform for you.</p>
            <p>Your business data is stored securely in an isolated cloud database. We never sell your data to third parties. You retain ownership of your data and can request deletion at any time.</p>
            <p>We use industry-standard encryption (HTTPS) and secure authentication to protect your account.</p>
          </div>
        </div>
      </section>
    </div>
  );
}