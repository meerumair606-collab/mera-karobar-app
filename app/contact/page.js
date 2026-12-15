export default function Contact() {
  return (
    <div className="flex flex-col flex-1 bg-slate-50">
      <section className="flex-1 w-full max-w-2xl mx-auto py-24 px-6 sm:px-8">
        <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">Contact Us</h2>
        <p className="mt-6 max-w-lg text-lg leading-8 text-slate-600">
          Reach out to us and we will get back to you as soon as possible.
        </p>
        <div className="mt-10 flex flex-col gap-4 sm:gap-6">
          <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900">Email</h3>
            <p className="mt-2 text-slate-600">hello@karrobar.com</p>
          </div>
          <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900">Phone</h3>
            <p className="mt-2 text-slate-600">+92 300 0000000</p>
          </div>
          <div className="p-6 rounded-xl bg-white border border-slate-200 shadow-sm">
            <h3 className="text-lg font-bold text-slate-900">Address</h3>
            <p className="mt-2 text-slate-600">Karachi, Pakistan</p>
          </div>
        </div>
      </section>
    </div>
  );
}