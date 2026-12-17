"use client";

import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Sidebar } from "@/components/Sidebar";
import { DataProvider } from "@/context/DataContext";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ProtectedRoute>
      <DataProvider>
        <div className="flex min-h-screen w-full bg-slate-50 transition-colors dark:bg-slate-950 md:h-screen md:overflow-hidden">
          <Sidebar />

          <main className="flex min-w-0 flex-1 flex-col pt-14 pb-24 md:overflow-y-auto md:pt-0 md:pb-0 custom-scrollbar">
            <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 md:px-8 md:py-8">
              {children}
            </div>
          </main>
        </div>
      </DataProvider>
    </ProtectedRoute>
  );
}
