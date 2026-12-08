import Link from "next/link";

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-black/[.06] dark:border-white/[.06] bg-zinc-50 dark:bg-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 text-sm text-zinc-500 dark:text-zinc-400">
          <p>&copy; 2026 Karrobar. All rights reserved.</p>
          <div className="flex gap-4">
            <Link href="/" className="hover:text-zinc-900 dark:hover:text-white">
              Home
            </Link>
            <Link href="/about" className="hover:text-zinc-900 dark:hover:text-white">
              About
            </Link>
            <Link href="/contact" className="hover:text-zinc-900 dark:hover:text-white">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
