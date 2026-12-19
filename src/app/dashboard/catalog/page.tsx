"use client";

import { useMemo, useState } from "react";
import {
  Package,
  Plus,
  Search,
  Edit2,
  Trash2,
  DownloadCloud,
  Loader2,
  Globe,
  Building2,
  CheckCircle2,
  AlertTriangle,
  Copy,
  Check,
} from "lucide-react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { formatCurrency } from "@/lib/utils";
import { CatalogItemModal } from "@/components/CatalogItemModal";
import type { CatalogItem } from "@/types";

const FIRESTORE_RULE_SNIPPET = `match /catalog_items/{itemId} {
  allow read, update, delete: if request.auth != null && resource.data.userId == request.auth.uid;
  allow create: if request.auth != null && request.resource.data.userId == request.auth.uid;
}`;

export default function CatalogPage() {
  const { user } = useAuth();
  const {
    catalogItems,
    clients,
    clientsMap,
    invoices,
    loadingCatalog,
    catalogError,
  } = useData();

  const [searchQuery, setSearchQuery] = useState("");
  const [clientFilter, setClientFilter] = useState<string>("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [itemToEdit, setItemToEdit] = useState<CatalogItem | null>(null);
  const [importing, setImporting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [copiedRule, setCopiedRule] = useState(false);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 4000);
  };

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalogItems.filter((item) => {
      if (clientFilter === "global") {
        if (item.clientId) return false;
      } else if (clientFilter !== "all") {
        if (item.clientId !== clientFilter) return false;
      }

      if (!q) return true;
      const clientName = item.clientId
        ? (clientsMap[item.clientId]?.name || "").toLowerCase()
        : "semua klien global";
      return (
        item.name.toLowerCase().includes(q) || clientName.includes(q)
      );
    });
  }, [catalogItems, clientFilter, searchQuery, clientsMap]);

  // Calculate how many unique items from past invoices are not yet in catalog
  const importableHistoryItems = useMemo(() => {
    const existingKeys = new Set(
      catalogItems.map(
        (c) => `${c.clientId || ""}::${c.name.trim().toUpperCase()}`
      )
    );
    const seen = new Map<
      string,
      { name: string; defaultPrice: number; clientId: string | null }
    >();

    // invoices are already ordered by createdAt desc, so first occurrence has latest price
    invoices.forEach((inv) => {
      const cId = inv.clientId || null;
      (inv.items || []).forEach((it) => {
        const cleanName = (it.itemName || it.name || "")
          .replace(/\s+/g, " ")
          .trim()
          .toUpperCase();
        if (!cleanName) return;
        const key = `${cId || ""}::${cleanName}`;
        if (existingKeys.has(key) || seen.has(key)) return;
        seen.set(key, {
          name: cleanName,
          defaultPrice: Number(it.price || 0),
          clientId: cId,
        });
      });
    });

    return Array.from(seen.values());
  }, [invoices, catalogItems]);

  const handleOpenAdd = () => {
    setItemToEdit(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item: CatalogItem) => {
    setItemToEdit(item);
    setIsModalOpen(true);
  };

  const handleDelete = async (item: CatalogItem) => {
    if (!db) return;
    if (!confirm(`Hapus "${item.name}" dari katalog?`)) return;
    try {
      await deleteDoc(doc(db, "catalog_items", item.id));
      showToast(`"${item.name}" dihapus dari katalog.`);
    } catch (err) {
      console.error("Failed to delete catalog item:", err);
      alert("Gagal menghapus item katalog.");
    }
  };

  const handleImportFromHistory = async () => {
    if (!user || !db || importableHistoryItems.length === 0) return;
    if (
      !confirm(
        `Impor ${importableHistoryItems.length} barang/jasa unik dari riwayat tagihan Anda ke Katalog?`
      )
    ) {
      return;
    }

    setImporting(true);
    try {
      await Promise.all(
        importableHistoryItems.map((entry) =>
          addDoc(collection(db, "catalog_items"), {
            userId: user.uid,
            name: entry.name,
            defaultPrice: entry.defaultPrice,
            clientId: entry.clientId,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          })
        )
      );
      showToast(
        `${importableHistoryItems.length} item berhasil diimpor dari riwayat tagihan!`
      );
    } catch (err) {
      console.error("Failed to import history items:", err);
      const code = (err as { code?: string })?.code;
      if (code === "permission-denied") {
        alert(
          "Akses Firestore ditolak. Silakan tambahkan aturan Firestore Rules untuk catalog_items terlebih dahulu."
        );
      } else {
        alert("Gagal mengimpor item dari riwayat tagihan.");
      }
    } finally {
      setImporting(false);
    }
  };

  const handleCopyRule = async () => {
    try {
      await navigator.clipboard.writeText(FIRESTORE_RULE_SNIPPET);
      setCopiedRule(true);
      setTimeout(() => setCopiedRule(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="space-y-6 pb-8">
      {/* Toast Feedback */}
      {toast && (
        <div className="fixed bottom-24 right-4 z-50 md:bottom-6">
          <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800 shadow-lg dark:border-emerald-500/30 dark:bg-emerald-950/90 dark:text-emerald-200">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <span>{toast}</span>
          </div>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Katalog Barang &amp; Jasa
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Simpan daftar barang/jasa beserta harga standar agar langsung muncul
            otomatis saat membuat tagihan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {importableHistoryItems.length > 0 && !catalogError && (
            <button
              type="button"
              onClick={handleImportFromHistory}
              disabled={importing}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-2xs transition-colors hover:border-pink-300 hover:bg-pink-50 hover:text-pink-700 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {importing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <DownloadCloud className="h-4 w-4 text-pink-600 dark:text-pink-400" />
              )}
              Impor dari Riwayat ({importableHistoryItems.length})
            </button>
          )}
          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-pink-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-pink-600/25 transition-all hover:bg-pink-700 active:scale-[0.98]"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            Tambah Item
          </button>
        </div>
      </div>

      {/* Permission Setup Guide Banner if Firestore Rules not yet updated */}
      {catalogError === "permission-denied" && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50/90 p-5 dark:border-amber-500/30 dark:bg-amber-950/30">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
            <div className="min-w-0 flex-1 space-y-2.5 text-xs text-amber-900 dark:text-amber-200">
              <p className="font-bold text-sm">
                Aktifkan Akses Katalog di Firestore Rules
              </p>
              <p className="leading-relaxed text-amber-800 dark:text-amber-300/90">
                Koleksi <code>catalog_items</code> belum diizinkan pada aturan
                keamanan Firebase Anda. Buka{" "}
                <strong>Firebase Console → Firestore Database → Rules</strong>,
                tambahkan potongan berikut di dalam blok{" "}
                <code>match /databases/&#123;database&#125;/documents</code>,
                lalu klik <strong>Publish</strong>:
              </p>
              <div className="relative">
                <pre className="overflow-x-auto rounded-xl bg-slate-900 p-3.5 text-[11px] leading-relaxed text-slate-100">
                  {FIRESTORE_RULE_SNIPPET}
                </pre>
                <button
                  type="button"
                  onClick={handleCopyRule}
                  className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-white/20"
                >
                  {copiedRule ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      Tersalin
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Salin
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Search & Client Filter Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800/80 dark:bg-slate-900 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama barang / jasa..."
            className="block w-full rounded-xl border border-slate-200 bg-slate-50/70 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-400 transition-colors focus:border-pink-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-pink-500/20 dark:border-slate-700 dark:bg-slate-800/70 dark:text-white"
          />
        </div>

        <div className="flex items-center gap-2 sm:w-64">
          <select
            aria-label="Filter berdasarkan klien"
            value={clientFilter}
            onChange={(e) => setClientFilter(e.target.value)}
            className="block w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-700 transition-colors focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="all">Semua ({catalogItems.length} item)</option>
            <option value="global">Global (Semua Klien)</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Catalog List */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs dark:border-slate-800/80 dark:bg-slate-900">
        {loadingCatalog ? (
          <div className="space-y-3 p-5">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-14 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800"
              />
            ))}
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-pink-50 text-pink-600 dark:bg-pink-500/15 dark:text-pink-400">
              <Package className="h-6 w-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              {searchQuery || clientFilter !== "all"
                ? "Tidak ada item yang cocok"
                : "Katalog masih kosong"}
            </h3>
            <p className="mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
              {searchQuery || clientFilter !== "all"
                ? "Coba ubah kata kunci pencarian atau pilih filter klien lain."
                : "Tambahkan barang/jasa secara manual, impor dari tagihan lama, atau biarkan tersimpan otomatis saat membuat tagihan baru."}
            </p>
            {searchQuery || clientFilter !== "all" ? (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setClientFilter("all");
                }}
                className="mt-3 text-xs font-semibold text-pink-600 hover:underline dark:text-pink-400"
              >
                Reset filter
              </button>
            ) : (
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                {importableHistoryItems.length > 0 && !catalogError && (
                  <button
                    type="button"
                    onClick={handleImportFromHistory}
                    disabled={importing}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-pink-200 bg-pink-50 px-4 py-2 text-xs font-semibold text-pink-700 transition-colors hover:bg-pink-100 dark:border-pink-500/30 dark:bg-pink-500/15 dark:text-pink-300"
                  >
                    <DownloadCloud className="h-3.5 w-3.5" />
                    Impor {importableHistoryItems.length} Item dari Riwayat
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleOpenAdd}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-pink-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-pink-700"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Tambah Item Pertama
                </button>
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80 md:hidden">
              {filteredItems.map((item) => {
                const clientObj = item.clientId
                  ? clientsMap[item.clientId]
                  : null;
                return (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-3 p-4"
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        {item.name}
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-pink-600 tabular-nums dark:text-pink-400">
                          {formatCurrency(Number(item.defaultPrice || 0))}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {clientObj ? (
                            <>
                              <Building2 className="h-3 w-3" />
                              {clientObj.name}
                            </>
                          ) : (
                            <>
                              <Globe className="h-3 w-3" />
                              Semua Klien
                            </>
                          )}
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(item)}
                        className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-pink-600 dark:hover:bg-slate-800 dark:hover:text-pink-400"
                        aria-label={`Edit ${item.name}`}
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(item)}
                        className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                        aria-label={`Hapus ${item.name}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-800/40">
                    <th className="px-6 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Nama Barang / Jasa
                    </th>
                    <th className="px-6 py-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Cakupan Klien
                    </th>
                    <th className="px-6 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Harga Standar
                    </th>
                    <th className="px-6 py-3 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Aksi
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white dark:divide-slate-800/80 dark:bg-slate-900">
                  {filteredItems.map((item) => {
                    const clientObj = item.clientId
                      ? clientsMap[item.clientId]
                      : null;
                    return (
                      <tr
                        key={item.id}
                        className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                      >
                        <td className="px-6 py-3.5 text-sm font-semibold text-slate-900 dark:text-white">
                          {item.name}
                        </td>
                        <td className="whitespace-nowrap px-6 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${
                              clientObj
                                ? "bg-pink-50 text-pink-700 ring-1 ring-pink-500/20 dark:bg-pink-500/15 dark:text-pink-300"
                                : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                            }`}
                          >
                            {clientObj ? (
                              <>
                                <Building2 className="h-3.5 w-3.5" />
                                {clientObj.name}
                              </>
                            ) : (
                              <>
                                <Globe className="h-3.5 w-3.5" />
                                Semua Klien
                              </>
                            )}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-6 py-3.5 text-right text-sm font-semibold text-slate-900 tabular-nums dark:text-white">
                          {formatCurrency(Number(item.defaultPrice || 0))}
                        </td>
                        <td className="whitespace-nowrap px-6 py-3.5 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(item)}
                              className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-pink-600 dark:hover:bg-slate-800 dark:hover:text-pink-400"
                              title="Edit item"
                            >
                              <Edit2 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(item)}
                              className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                              title="Hapus item"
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

      {isModalOpen && (
        <CatalogItemModal
          key={itemToEdit?.id || `new-${clientFilter}`}
          onClose={() => setIsModalOpen(false)}
          itemToEdit={itemToEdit}
          defaultClientId={
            clientFilter !== "all" && clientFilter !== "global"
              ? clientFilter
              : ""
          }
        />
      )}
    </div>
  );
}
