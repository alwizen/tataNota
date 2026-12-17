"use client";

import { useAuth } from "@/context/AuthContext";
import {
  Users,
  FileText,
  LayoutTemplate,
  TrendingUp,
  Eye,
  Plus,
  ArrowUpRight,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { useState, useEffect } from "react";
import { collection, query, where, getDocs, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase";
import Link from "next/link";
import { formatCurrency } from "@/lib/utils";
import type { Invoice } from "@/types";

export default function DashboardPage() {
  const { user } = useAuth();

  const [statsData, setStatsData] = useState({
    clients: 0,
    invoices: 0,
    paidCount: 0,
    draftCount: 0,
    layouts: 0,
    totalRevenue: 0,
    paidRevenue: 0,
  });
  const [recentInvoices, setRecentInvoices] = useState<Invoice[]>([]);
  const [clientsMap, setClientsMap] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      const clientsQ = query(
        collection(db, "clients"),
        where("userId", "==", user?.uid)
      );
      const clientsSnap = await getDocs(clientsQ);
      const clientsCount = clientsSnap.docs.length;

      const cMap: Record<string, string> = {};
      clientsSnap.docs.forEach((doc) => {
        cMap[doc.id] = doc.data().name;
      });
      setClientsMap(cMap);

      const invoicesQ = query(
        collection(db, "invoices"),
        where("userId", "==", user?.uid),
        orderBy("createdAt", "desc")
      );
      const invoicesSnap = await getDocs(invoicesQ);
      const invoicesCount = invoicesSnap.docs.length;

      let totalRevenue = 0;
      let paidRevenue = 0;
      let paidCount = 0;
      let draftCount = 0;

      invoicesSnap.docs.forEach((doc) => {
        const d = doc.data();
        const amount = Number(d.grandTotal || 0);
        totalRevenue += amount;
        if (d.status === "paid") {
          paidCount += 1;
          paidRevenue += amount;
        } else {
          draftCount += 1;
        }
      });

      const recent = invoicesSnap.docs
        .slice(0, 6)
        .map((doc) => ({ id: doc.id, ...doc.data() } as Invoice));
      setRecentInvoices(recent);

      const layoutsQ = query(
        collection(db, "layouts"),
        where("userId", "==", user?.uid)
      );
      const layoutsSnap = await getDocs(layoutsQ);
      const layoutsCount = layoutsSnap.docs.length;

      setStatsData({
        clients: clientsCount,
        invoices: invoicesCount,
        paidCount,
        draftCount,
        layouts: layoutsCount,
        totalRevenue,
        paidRevenue,
      });
    } catch (error) {
      console.error("Error loading dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const firstName = user?.displayName?.split(" ")[0] || "Pengguna";
  const todayLabel = new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  const stats = [
    {
      name: "Total Pendapatan",
      value: formatCurrency(statsData.totalRevenue),
      sub: `${formatCurrency(statsData.paidRevenue)} sudah lunas`,
      icon: TrendingUp,
      iconBg: "bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400",
      href: "/dashboard/invoices",
    },
    {
      name: "Total Tagihan",
      value: statsData.invoices.toString(),
      sub: `${statsData.paidCount} lunas · ${statsData.draftCount} draft`,
      icon: FileText,
      iconBg: "bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400",
      href: "/dashboard/invoices",
    },
    {
      name: "Direktori Klien",
      value: statsData.clients.toString(),
      sub: "Klien aktif tersimpan",
      icon: Users,
      iconBg:
        "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400",
      href: "/dashboard/clients",
    },
    {
      name: "Template Cetak",
      value: statsData.layouts.toString(),
      sub: "+ 2 bawaan sistem (A4 & 58mm)",
      icon: LayoutTemplate,
      iconBg:
        "bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400",
      href: "/dashboard/layouts",
    },
  ];

  return (
    <div className="space-y-7">
      {/* Header Banner */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-600 dark:text-teal-400">
            {todayLabel}
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            Halo, {firstName}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Pantau ringkasan pendapatan dan kelola tagihan bisnis Anda di sini.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/dashboard/clients"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-xs transition-all hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Users className="h-4 w-4 text-slate-500 dark:text-slate-400" />
            Kelola Klien
          </Link>
          <Link
            href="/dashboard/invoices/new"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-sky-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-teal-600/25 transition-all hover:brightness-110 active:scale-[0.98]"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            Buat Tagihan
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <Link
            key={stat.name}
            href={stat.href}
            className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-teal-300/70 hover:shadow-md dark:border-slate-800/80 dark:bg-slate-900 dark:hover:border-teal-500/30"
          >
            <div className="flex items-start justify-between gap-3">
              <div className={`rounded-xl p-2.5 ${stat.iconBg}`}>
                <stat.icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <ArrowUpRight className="h-4 w-4 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-teal-500 dark:text-slate-600" />
            </div>
            <div className="mt-4">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {stat.name}
              </p>
              {loading ? (
                <div className="mt-2 h-7 w-28 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
              ) : (
                <p className="mt-1 truncate text-xl font-bold tracking-tight text-slate-900 tabular-nums dark:text-white sm:text-2xl">
                  {stat.value}
                </p>
              )}
              <p className="mt-1.5 truncate text-xs text-slate-500 dark:text-slate-400">
                {loading ? "\u00A0" : stat.sub}
              </p>
            </div>
          </Link>
        ))}
      </div>

      {/* Recent Invoices Section */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800/80 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800/80 sm:px-6">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Tagihan Terbaru
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Aktivitas invoice terakhir yang Anda buat
            </p>
          </div>
          <Link
            href="/dashboard/invoices"
            className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-teal-600 transition-colors hover:bg-teal-50 dark:text-teal-400 dark:hover:bg-teal-500/10"
          >
            Lihat Semua
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="flex items-center justify-between gap-4 px-5 py-4 sm:px-6"
              >
                <div className="space-y-2">
                  <div className="h-4 w-36 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                  <div className="h-3 w-24 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                </div>
                <div className="h-5 w-24 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
              </div>
            ))}
          </div>
        ) : recentInvoices.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
              <FileText className="h-7 w-7" />
            </div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Belum ada tagihan
            </h3>
            <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
              Tambahkan klien pertama Anda lalu buat tagihan profesional untuk
              dicetak atau dibagikan.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2.5">
              <Link
                href="/dashboard/clients"
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Tambah Klien
              </Link>
              <Link
                href="/dashboard/invoices/new"
                className="rounded-xl bg-gradient-to-r from-teal-600 to-sky-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:brightness-110"
              >
                Buat Tagihan Pertama
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80 md:hidden">
              {recentInvoices.map((invoice) => {
                const isPaid = invoice.status === "paid";
                return (
                  <Link
                    key={invoice.id}
                    href={`/dashboard/invoices/${invoice.id}`}
                    className="flex items-center justify-between gap-3 px-5 py-4 transition-colors active:bg-slate-50 dark:active:bg-slate-800/60"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-semibold text-slate-900 tabular-nums dark:text-white">
                          {invoice.invoiceNumber || "Draft"}
                        </p>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            isPaid
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"
                              : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                          }`}
                        >
                          {isPaid ? "Lunas" : "Draft"}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
                        {clientsMap[invoice.clientId] || "Klien Tidak Diketahui"}
                        {invoice.date ? ` · ${invoice.date}` : ""}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-slate-900 tabular-nums dark:text-white">
                        {formatCurrency(invoice.grandTotal || 0)}
                      </p>
                      <span className="text-[11px] font-medium text-teal-600 dark:text-teal-400">
                        Pratinjau →
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="min-w-full divide-y divide-slate-100 dark:divide-slate-800/80">
                <thead className="bg-slate-50/70 dark:bg-slate-800/40">
                  <tr>
                    <th className="px-6 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Tagihan
                    </th>
                    <th className="px-6 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Klien
                    </th>
                    <th className="px-6 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Jumlah
                    </th>
                    <th className="px-6 py-3 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Status
                    </th>
                    <th className="px-6 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white dark:divide-slate-800/80 dark:bg-slate-900">
                  {recentInvoices.map((invoice) => {
                    const isPaid = invoice.status === "paid";
                    return (
                      <tr
                        key={invoice.id}
                        className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                      >
                        <td className="whitespace-nowrap px-6 py-4">
                          <div className="text-sm font-semibold text-slate-900 tabular-nums dark:text-white">
                            {invoice.invoiceNumber || "Draft"}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {invoice.date}
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-6 py-4">
                          <div className="text-sm font-medium text-slate-800 dark:text-slate-200">
                            {clientsMap[invoice.clientId] ||
                              "Klien Tidak Diketahui"}
                          </div>
                          {invoice.customerName && (
                            <div className="text-xs text-slate-500 dark:text-slate-400">
                              Kepada: {invoice.customerName}
                            </div>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-6 py-4">
                          <div className="text-sm font-semibold text-slate-900 tabular-nums dark:text-white">
                            {formatCurrency(invoice.grandTotal || 0)}
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-6 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                              isPaid
                                ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-300"
                                : "bg-slate-100 text-slate-700 ring-1 ring-slate-500/15 dark:bg-slate-800 dark:text-slate-300"
                            }`}
                          >
                            {isPaid ? (
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            ) : (
                              <Clock className="h-3.5 w-3.5" />
                            )}
                            {isPaid ? "Lunas" : "Draft"}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-6 py-4 text-right text-sm font-medium">
                          <Link
                            href={`/dashboard/invoices/${invoice.id}`}
                            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-teal-600 transition-colors hover:bg-teal-50 dark:text-teal-400 dark:hover:bg-teal-500/10"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Detail
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
