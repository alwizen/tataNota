"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Printer,
  Copy,
  CheckCircle2,
  Clock,
  X,
  FileText,
} from "lucide-react";
import {
  collection,
  query,
  where,
  getDocs,
  deleteDoc,
  doc,
  orderBy,
  addDoc,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { formatCurrency } from "@/lib/utils";
import type { Client, Invoice } from "@/types";

type StatusFilter = "all" | "paid" | "draft";

export default function InvoicesPage() {
  const { user } = useAuth();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [clients, setClients] = useState<Record<string, Client>>({});
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  const loadData = async () => {
    try {
      setLoading(true);
      const clientsQ = query(
        collection(db, "clients"),
        where("userId", "==", user?.uid)
      );
      const clientsSnapshot = await getDocs(clientsQ);
      const clientsMap: Record<string, Client> = {};
      clientsSnapshot.docs.forEach((d) => {
        clientsMap[d.id] = { id: d.id, ...d.data() } as Client;
      });
      setClients(clientsMap);

      const q = query(
        collection(db, "invoices"),
        where("userId", "==", user?.uid),
        orderBy("createdAt", "desc")
      );
      const querySnapshot = await getDocs(q);
      const invoicesData = querySnapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      } as Invoice));
      setInvoices(invoicesData);
    } catch (error) {
      console.error("Error loading invoices", error);
    } finally {
      setLoading(false);
    }
  };

  const counts = useMemo(() => {
    let paid = 0;
    let draft = 0;
    invoices.forEach((inv) => {
      if (inv.status === "paid") paid += 1;
      else draft += 1;
    });
    return { all: invoices.length, paid, draft };
  }, [invoices]);

  const filteredInvoices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return invoices.filter((inv) => {
      if (statusFilter === "paid" && inv.status !== "paid") return false;
      if (statusFilter === "draft" && inv.status === "paid") return false;
      if (!q) return true;
      const clientName = clients[inv.clientId]?.name?.toLowerCase() || "";
      return (
        inv.invoiceNumber?.toLowerCase().includes(q) ||
        inv.customerName?.toLowerCase().includes(q) ||
        inv.date?.toLowerCase().includes(q) ||
        clientName.includes(q)
      );
    });
  }, [invoices, clients, searchQuery, statusFilter]);

  const filteredTotal = useMemo(
    () =>
      filteredInvoices.reduce(
        (sum, inv) => sum + Number(inv.grandTotal || 0),
        0
      ),
    [filteredInvoices]
  );

  const handleDelete = async (id: string, invoiceNumber?: string) => {
    if (
      confirm(
        `Yakin ingin menghapus tagihan "${invoiceNumber || "ini"}"? Tindakan ini tidak dapat dibatalkan.`
      )
    ) {
      try {
        await deleteDoc(doc(db, "invoices", id));
        setInvoices((prev) => prev.filter((inv) => inv.id !== id));
      } catch (error) {
        console.error("Error deleting invoice", error);
      }
    }
  };

  const handleDuplicate = async (invoice: Invoice) => {
    if (confirm(`Duplikasi tagihan "${invoice.invoiceNumber || "ini"}"?`)) {
      try {
        const { id: _unusedId, ...data } = invoice;
        void _unusedId;
        const dupData = {
          ...data,
          invoiceNumber: `${data.invoiceNumber}-COPY`,
          createdAt: serverTimestamp(),
          status: "draft" as const,
        };
        await addDoc(collection(db, "invoices"), dupData);
        loadData();
      } catch (error) {
        console.error("Error duplicating invoice", error);
      }
    }
  };

  const handleToggleStatus = async (invoice: Invoice) => {
    try {
      const newStatus: Invoice["status"] =
        invoice.status === "paid" ? "draft" : "paid";
      await updateDoc(doc(db, "invoices", invoice.id), {
        status: newStatus,
        updatedAt: serverTimestamp(),
      });
      setInvoices((prev) =>
        prev.map((inv) =>
          inv.id === invoice.id ? { ...inv, status: newStatus } : inv
        )
      );
    } catch (error) {
      console.error("Error updating status", error);
    }
  };

  const filterTabs: { id: StatusFilter; label: string; count: number }[] = [
    { id: "all", label: "Semua", count: counts.all },
    { id: "paid", label: "Lunas", count: counts.paid },
    { id: "draft", label: "Draft", count: counts.draft },
  ];

  return (
    <div className="flex flex-col space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Daftar Tagihan
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Pantau status pembayaran, duplikasi, atau cetak nota klien Anda.
          </p>
        </div>
        <Link
          href="/dashboard/invoices/new"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-sky-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-teal-600/25 transition-all hover:brightness-110 active:scale-[0.98]"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          Buat Tagihan
        </Link>
      </div>

      {/* Main Card */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800/80 dark:bg-slate-900">
        {/* Toolbar: Search + Status Pills + Total */}
        <div className="flex flex-col gap-3 border-b border-slate-100 bg-slate-50/60 p-4 dark:border-slate-800/80 dark:bg-slate-900/60 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center flex-1">
            <div className="relative w-full sm:max-w-xs">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="block w-full rounded-xl border border-slate-200 bg-white py-2 pl-10 pr-9 text-sm text-slate-900 placeholder-slate-400 shadow-2xs transition-colors focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500"
                placeholder="Cari nomor, klien, pelanggan..."
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700"
                  aria-label="Hapus pencarian"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="inline-flex w-fit rounded-xl border border-slate-200/80 bg-white p-1 dark:border-slate-700 dark:bg-slate-800">
              {filterTabs.map((tab) => {
                const active = statusFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setStatusFilter(tab.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                      active
                        ? "bg-teal-600 text-white shadow-2xs"
                        : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                    }`}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.2 text-[10px] tabular-nums ${
                        active
                          ? "bg-white/20 text-white"
                          : "bg-slate-100 text-slate-500 dark:bg-slate-700 dark:text-slate-400"
                      }`}
                    >
                      {tab.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {!loading && filteredInvoices.length > 0 && (
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>Total tampil:</span>
              <span className="font-bold text-slate-900 tabular-nums dark:text-white">
                {formatCurrency(filteredTotal)}
              </span>
            </div>
          )}
        </div>

        {/* Body */}
        {loading ? (
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="flex items-center justify-between gap-4 px-5 py-4"
              >
                <div className="space-y-2">
                  <div className="h-4 w-36 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                  <div className="h-3 w-48 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
                </div>
                <div className="h-5 w-28 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
              </div>
            ))}
          </div>
        ) : invoices.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400">
              <FileText className="h-7 w-7" />
            </div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Belum ada tagihan
            </h3>
            <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
              Mulai buat tagihan pertama Anda. Pastikan Anda sudah menambahkan
              minimal satu Klien terlebih dahulu.
            </p>
            <Link
              href="/dashboard/invoices/new"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-sky-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:brightness-110"
            >
              <Plus className="h-4 w-4" />
              Buat Tagihan Baru
            </Link>
          </div>
        ) : filteredInvoices.length === 0 ? (
          <div className="px-6 py-14 text-center">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
              Tidak ada tagihan yang cocok dengan filter saat ini.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setStatusFilter("all");
              }}
              className="mt-2 text-xs font-semibold text-teal-600 hover:underline dark:text-teal-400"
            >
              Tampilkan semua tagihan
            </button>
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80 md:hidden">
              {filteredInvoices.map((invoice) => {
                const isPaid = invoice.status === "paid";
                return (
                  <div key={invoice.id} className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <Link
                            href={`/dashboard/invoices/${invoice.id}`}
                            className="truncate text-sm font-bold text-slate-900 tabular-nums hover:text-teal-600 dark:text-white dark:hover:text-teal-400"
                          >
                            {invoice.invoiceNumber || "Draft"}
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(invoice)}
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                              isPaid
                                ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-300"
                                : "bg-slate-100 text-slate-600 ring-1 ring-slate-500/15 dark:bg-slate-800 dark:text-slate-300"
                            }`}
                          >
                            {isPaid ? "Lunas" : "Draft"}
                          </button>
                        </div>
                        <p className="mt-1 truncate text-xs font-medium text-slate-700 dark:text-slate-300">
                          {clients[invoice.clientId]?.name ||
                            "Klien Tidak Diketahui"}
                        </p>
                        <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                          {invoice.customerName
                            ? `Kepada: ${invoice.customerName}`
                            : "Tanpa nama penerima"}
                          {invoice.date ? ` · ${invoice.date}` : ""}
                        </p>
                      </div>

                      <div className="shrink-0 text-right">
                        <p className="text-sm font-bold text-slate-900 tabular-nums dark:text-white">
                          {formatCurrency(invoice.grandTotal || 0)}
                        </p>
                        {invoice.usePpn && (
                          <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400">
                            Termasuk PPN
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800/80">
                      <Link
                        href={`/dashboard/invoices/${invoice.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-teal-50 px-3 py-1.5 text-xs font-semibold text-teal-700 dark:bg-teal-500/15 dark:text-teal-300"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        Cetak / Pratinjau
                      </Link>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(invoice)}
                          className={`rounded-lg p-1.5 text-slate-500 transition-colors ${
                            isPaid
                              ? "hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-amber-500/10"
                              : "hover:bg-emerald-50 hover:text-emerald-600 dark:hover:bg-emerald-500/10"
                          }`}
                          title={isPaid ? "Tandai Draft" : "Tandai Lunas"}
                        >
                          {isPaid ? (
                            <Clock className="h-4 w-4" />
                          ) : (
                            <CheckCircle2 className="h-4 w-4" />
                          )}
                        </button>
                        <Link
                          href={`/dashboard/invoices/${invoice.id}/edit`}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-sky-600 dark:hover:bg-slate-800"
                          title="Edit"
                        >
                          <Edit2 className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleDuplicate(invoice)}
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-teal-50 hover:text-teal-600 dark:hover:bg-teal-500/10"
                          title="Duplikasi"
                        >
                          <Copy className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleDelete(invoice.id, invoice.invoiceNumber)
                          }
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10"
                          title="Hapus"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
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
                      Klien &amp; Pelanggan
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
                  {filteredInvoices.map((invoice) => {
                    const isPaid = invoice.status === "paid";
                    return (
                      <tr
                        key={invoice.id}
                        className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                      >
                        <td className="whitespace-nowrap px-6 py-4">
                          <Link
                            href={`/dashboard/invoices/${invoice.id}`}
                            className="text-sm font-semibold text-slate-900 tabular-nums hover:text-teal-600 dark:text-white dark:hover:text-teal-400"
                          >
                            {invoice.invoiceNumber || "Draft"}
                          </Link>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {invoice.date}
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-6 py-4">
                          <div className="text-sm font-medium text-slate-800 dark:text-slate-200">
                            {clients[invoice.clientId]?.name ||
                              "Klien Tidak Diketahui"}
                          </div>
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {invoice.customerName || "—"}
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-6 py-4">
                          <div className="text-sm font-semibold text-slate-900 tabular-nums dark:text-white">
                            {formatCurrency(invoice.grandTotal || 0)}
                          </div>
                          {invoice.usePpn && (
                            <div className="text-[11px] font-medium text-teal-600 dark:text-teal-400">
                              Termasuk PPN 11%
                            </div>
                          )}
                        </td>
                        <td className="whitespace-nowrap px-6 py-4">
                          <button
                            type="button"
                            onClick={() => handleToggleStatus(invoice)}
                            title={
                              isPaid
                                ? "Klik untuk ubah ke Draft"
                                : "Klik untuk tandai Lunas"
                            }
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold transition-all hover:brightness-95 ${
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
                          </button>
                        </td>
                        <td className="whitespace-nowrap px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Link
                              href={`/dashboard/invoices/${invoice.id}`}
                              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-teal-600 transition-colors hover:bg-teal-50 dark:text-teal-400 dark:hover:bg-teal-500/10"
                              title="Cetak / Pratinjau"
                            >
                              <Printer className="h-3.5 w-3.5" />
                              Cetak
                            </Link>
                            <Link
                              href={`/dashboard/invoices/${invoice.id}/edit`}
                              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-sky-600 dark:hover:bg-slate-800 dark:hover:text-sky-400"
                              title="Edit"
                            >
                              <Edit2 className="h-4 w-4" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleDuplicate(invoice)}
                              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-teal-50 hover:text-teal-600 dark:hover:bg-teal-500/10 dark:hover:text-teal-400"
                              title="Duplikasi"
                            >
                              <Copy className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleDelete(invoice.id, invoice.invoiceNumber)
                              }
                              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                              title="Hapus"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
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
