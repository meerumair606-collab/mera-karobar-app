export default function Security() {
  return (
    <div className="flex flex-col flex-1 bg-slate-50">
      <section className="py-20 px-6">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-4xl font-extrabold text-slate-900 mb-6">Security</h1>
          <div className="space-y-4 text-slate-600 leading-relaxed">
            <p>Karrobar uses encrypted HTTPS connections for all data in transit. Authentication is handled securely with hashed passwords and HTTP-only cookies.</p>
            <p>Your data is stored in an isolated MongoDB cloud database with role-based access control. Regular automated backups protect against data loss.</p>
            <p>We continuously monitor and improve our security practices to keep your business data safe.</p>
          </div>
        </div>
      </section>
    </div>
  );
}