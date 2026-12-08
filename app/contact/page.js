export default function Contact() {
  return (
    <div className="flex flex-col flex-1 bg-zinc-50 font-sans dark:bg-black">
      <section className="flex-1 w-full max-w-2xl mx-auto py-24 px-6 sm:px-8">
        <h2 className="text-3xl font-bold text-black dark:text-white sm:text-4xl">
          Contact Us
        </h2>
        <p className="mt-6 max-w-lg text-lg leading-8 text-zinc-600 dark:text-zinc-400">
          Reach out to us and we will get back to you as soon as possible.
        </p>
        <div className="mt-10 flex flex-col gap-4 sm:gap-6">
          <div className="p-6 rounded-lg bg-white dark:bg-zinc-900 border border-black/[.06] dark:border-white/[.06]">
            <h3 className="text-lg font-bold text-black dark:text-white">Email</h3>
            <p className="mt-2 text-zinc-500 dark:text-zinc-400">hello@karrobar.com</p>
          </div>
          <div className="p-6 rounded-lg bg-white dark:bg-zinc-900 border border-black/[.06] dark:border-white/[.06]">
            <h3 className="text-lg font-bold text-black dark:text-white">Phone</h3>
            <p className="mt-2 text-zinc-500 dark:text-zinc-400">+91 00000 00000</p>
          </div>
          <div className="p-6 rounded-lg bg-white dark:bg-zinc-900 border border-black/[.06] dark:border-white/[.06]">
            <h3 className="text-lg font-bold text-black dark:text-white">Address</h3>
            <p className="mt-2 text-zinc-500 dark:text-zinc-400">
              Karrobar HQ, India
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
