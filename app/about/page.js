export default function About() {
  return (
    <div className="flex flex-col flex-1 bg-zinc-50 font-sans dark:bg-black">
      <section className="flex-1 w-full max-w-3xl mx-auto py-24 px-6 sm:px-8">
        <h2 className="text-3xl font-bold text-black dark:text-white sm:text-4xl">
          About Us
        </h2>
        <p className="mt-6 max-w-xl text-lg leading-8 text-zinc-600 dark:text-zinc-400">
          Karrobar is built with Next.js 16 and React 19. We keep things simple,
          fast, and responsive with a shared header and footer across every page.
        </p>
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-lg bg-white dark:bg-zinc-900 border border-black/[.06] dark:border-white/[.06]">
            <h3 className="text-lg font-bold text-black dark:text-white">Fast</h3>
            <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
              Server components and optimized assets for quick loads.
            </p>
          </div>
          <div className="p-6 rounded-lg bg-white dark:bg-zinc-900 border border-black/[.06] dark:border-white/[.06]">
            <h3 className="text-lg font-bold text-black dark:text-white">Responsive</h3>
            <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
              Works on mobile, tablet, and desktop out of the box.
            </p>
          </div>
          <div className="p-6 rounded-lg bg-white dark:bg-zinc-900 border border-black/[.06] dark:border-white/[.06]">
            <h3 className="text-lg font-bold text-black dark:text-white">Modern</h3>
            <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
              Built with the Next.js App Router and Tailwind CSS.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
