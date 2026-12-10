"use client";
import { usePathname } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export default function AppShell({ children }) {
  const pathname = usePathname();
  const isDashboard = pathname?.startsWith("/dashboard");
  const isHome = pathname === "/";
  const isLogin = pathname === "/login";
  const showChrome = !isDashboard && !isHome && !isLogin;
  return (
    <>
      {showChrome && <Header />}
      <main className="flex-1">{children}</main>
      {showChrome && <Footer />}
    </>
  );
}