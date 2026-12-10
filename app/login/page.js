"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Mail, Lock, Eye, EyeOff, AlertCircle, Loader2, ArrowRight } from "lucide-react";
import KarrobarLogo from "@/components/KarrobarLogo";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Login failed");
        setLoading(false);
        return;
      }
      router.replace("/dashboard");
      router.refresh();
    } catch {
      setError("Server connection failed. Please try again.");
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen grid lg:grid-cols-2">
      {/* Left brand showcase */}
      <aside className="hidden lg:flex relative overflow-hidden bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 text-white p-12 flex-col justify-between">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_30%_20%,white,transparent_50%)]" />
        <div className="relative">
          <Link href="/" className="flex items-center gap-2 mb-12">
            <KarrobarLogo size="md" />
          </Link>
          <h2 className="text-4xl font-extrabold leading-tight mb-4">Welcome back.<br />Let's grow your business.</h2>
          <p className="text-indigo-100 max-w-md leading-relaxed">Manage sales, inventory, invoices and reports from one beautiful dashboard.</p>
        </div>
        <div className="relative bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 p-5 max-w-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium">Today's Revenue</span>
            <span className="text-xs bg-emerald-400/20 text-emerald-200 px-2 py-0.5 rounded-full">+12.4%</span>
          </div>
          <p className="text-3xl font-bold mb-3">₨ 124,500</p>
          <div className="flex gap-1 items-end h-12">
            {[30,50,40,70,55,85,60].map((h,i) => <div key={i} className="flex-1 bg-white/40 rounded-t" style={{ height: `${h}%` }} />)}
          </div>
        </div>
      </aside>

      {/* Right login form */}
      <section className="flex items-center justify-center p-6 bg-slate-50">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden flex items-center gap-2">
            <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white font-bold flex items-center justify-center">K</span>
            <span className="font-bold text-xl">Karrobar</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Sign in</h1>
          <p className="text-slate-500 mb-8">Enter your credentials to access the dashboard.</p>

          {error && (
            <div className="mb-5 p-3 bg-red-50 text-red-700 rounded-lg flex gap-2 items-center border border-red-100">
              <AlertCircle size={18} /> {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Email Address</label>
              <div className="relative">
                <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email" required disabled={loading} value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="admin@karrobar.com"
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Password</label>
              <div className="relative">
                <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type={showPassword ? "text" : "password"} required disabled={loading} value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-11 py-3 rounded-xl border border-slate-200 bg-white text-slate-900 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition"
                />
                <button type="button" onClick={() => setShowPassword(s => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 text-slate-600 cursor-pointer">
                <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" />
                Remember me
              </label>
              <a href="#" className="text-indigo-600 font-medium hover:underline">Forgot password?</a>
            </div>

            <button
              type="submit" disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-3.5 rounded-xl shadow-lg shadow-indigo-500/30 transition flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading ? <><Loader2 className="w-5 h-5 animate-spin" /> Signing in...</> : <>Sign In <ArrowRight className="w-4 h-4" /></>}
            </button>
          </form>

          <p className="mt-8 text-center text-xs text-slate-400">
            Default credentials: admin@karrobar.com / admin123
          </p>
        </div>
      </section>
    </main>
  );
}