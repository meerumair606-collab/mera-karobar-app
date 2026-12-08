import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
      <div className="max-w-4xl w-full bg-white rounded-2xl shadow-sm border border-gray-100 p-8 md:p-12">
        {/* Badge */}
        <span className="inline-block bg-teal-50 text-teal-700 text-xs font-semibold px-3 py-1 rounded-full tracking-wide uppercase mb-4">
          Modern Business Solutions
        </span>

        {/* Main Heading */}
        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight mb-4">
          Scale Your Vision with{" "}
          <span className="text-teal-600">Karrobar.</span>
        </h1>

        {/* Subheading */}
        <p className="text-gray-600 text-lg max-w-2xl leading-relaxed mb-8">
          We deliver reliable digital solutions, modern web experiences, and
          strategic support to help your business grow with confidence.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-wrap gap-4 mb-10">
          <Link
            href="/about"
            className="bg-teal-600 hover:bg-teal-700 text-white font-medium px-6 py-3 rounded-lg transition"
          >
            Learn More
          </Link>
          <Link
            href="/contact"
            className="bg-white hover:bg-gray-50 text-gray-800 font-medium px-6 py-3 rounded-lg border border-gray-200 transition"
          >
            Get in Touch
          </Link>
        </div>

        <hr className="border-gray-100 mb-8" />

        {/* 3 Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gray-50/70 p-5 rounded-xl border border-gray-100">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2.5 h-2.5 rounded-full bg-teal-500"></span>
              <h3 className="font-bold text-gray-900">Tailored Strategy</h3>
            </div>
            <p className="text-sm text-gray-600 leading-relaxed">
              Practical, results-driven solutions customized to meet your
              unique business objectives.
            </p>
          </div>

          <div className="bg-gray-50/70 p-5 rounded-xl border border-gray-100">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
              <h3 className="font-bold text-gray-900">Trusted Quality</h3>
            </div>
            <p className="text-sm text-gray-600 leading-relaxed">
              Consistent standards, clean execution, and transparent
              communication from day one.
            </p>
          </div>

          <div className="bg-gray-50/70 p-5 rounded-xl border border-gray-100">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span>
              <h3 className="font-bold text-gray-900">Built to Scale</h3>
            </div>
            <p className="text-sm text-gray-600 leading-relaxed">
              Flexible systems designed to adapt and expand smoothly as your
              company grows.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}