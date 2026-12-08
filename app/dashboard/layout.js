"use client";

import { useState } from "react";
import { Sidebar, TopBar } from "@/components/dashboard/Shell";

export default function DashboardLayout({ children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <TopBar onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)} />
      <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
      <div className="flex-1 p-6 lg:pl-64 lg:p-8">
        {children}
      </div>
    </div>
  );
}
