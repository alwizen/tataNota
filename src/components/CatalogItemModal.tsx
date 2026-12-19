"use client";

import { useState } from "react";
import { X, Loader2, Package } from "lucide-react";
import {
  addDoc,
  collection,
  doc,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import type { CatalogItem } from "@/types";

interface CatalogItemModalProps {
  onClose: () => void;
  itemToEdit?: CatalogItem | null;
  defaultClientId?: string;
}

const formatThousands = (value: number | "") => {
  if (value === "" || value === null || typeof value === "undefined") return "";
  return new Intl.NumberFormat("id-ID").format(Number(value));
};

const parseThousands = (raw: string): number | "" => {
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  return Number(digits);
};

export function CatalogItemModal({
  onClose,
  itemToEdit,
  defaultClientId = "",
}: CatalogItemModalProps) {
  const { user } = useAuth();
  const { clients, catalogItems } = useData();

  const [name, setName] = useState(itemToEdit?.name || "");
  const [price, setPrice] = useState<number | "">(
    typeof itemToEdit?.defaultPrice === "number" ? itemToEdit.defaultPrice : ""
  );
  const [clientId, setClientId] = useState(
    itemToEdit ? itemToEdit.clientId || "" : defaultClientId
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const inputClass =
    "block w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 shadow-2xs transition-colors focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-500/20 dark:border-slate-700 dark:bg-slate-800/80 dark:text-white dark:placeholder-slate-500";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !db) return;

    const cleanName = name.replace(/\s+/g, " ").trim().toUpperCase();
    if (!cleanName) {
      setError("Nama barang atau jasa wajib diisi.");
      return;
    }

    const numericPrice = price === "" ? 0 : Number(price);
    const normalizedClientId = clientId || null;

    // Check duplicate in same scope
    const duplicate = catalogItems.find(
      (it) =>
        it.id !== itemToEdit?.id &&
        it.name.trim().toUpperCase() === cleanName &&
        (it.clientId || null) === normalizedClientId
    );
    if (duplicate) {
      setError(
        "Item dengan nama yang sama sudah ada pada cakupan klien tersebut."
      );
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const payload = {
        userId: user.uid,
        name: cleanName,
        defaultPrice: numericPrice,
        clientId: normalizedClientId,
      };

      if (itemToEdit) {
        await updateDoc(doc(db, "catalog_items", itemToEdit.id), {
          ...payload,
          updatedAt: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, "catalog_items"), {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      onClose();
    } catch (err) {
      console.error("Failed to save catalog item:", err);
      const code = (err as { code?: string })?.code;
      if (code === "permission-denied") {
        setError(
          "Akses Firestore ditolak untuk koleksi catalog_items. Pastikan Firestore Security Rules sudah ditambahkan."
        );
      } else {
        setError("Gagal menyimpan item katalog. Silakan coba lagi.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-pink-50 text-pink-600 dark:bg-pink-500/15 dark:text-pink-400">
              <Package className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {itemToEdit ? "Edit Item Katalog" : "Tambah Item Katalog"}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Muncul otomatis sebagai saran saat membuat tagihan
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Tutup modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4 p-6">
            {error && (
              <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-300">
                {error}
              </div>
            )}

            <div>
              <label
                htmlFor="catalog-name"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Nama Barang / Jasa <span className="text-red-500">*</span>
              </label>
              <input
                id="catalog-name"
                type="text"
                required
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value.toUpperCase())}
                placeholder='Contoh: PIPA GALVANIS 1" atau JASA DESAIN'
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="catalog-price"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Harga Standar (Rp)
              </label>
              <input
                id="catalog-price"
                type="text"
                inputMode="numeric"
                value={formatThousands(price)}
                onChange={(e) => setPrice(parseThousands(e.target.value))}
                placeholder="0"
                className={`${inputClass} tabular-nums`}
              />
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Tetap bisa diubah manual kapan saja di form tagihan.
              </p>
            </div>

            <div>
              <label
                htmlFor="catalog-client"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Berlaku Untuk Klien
              </label>
              <select
                id="catalog-client"
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                className={inputClass}
              >
                <option value="">Semua Klien (Global)</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Pilih klien spesifik agar daftar barang antar usaha tidak
                tercampur.
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 border-t border-slate-100 bg-slate-50/70 px-6 py-4 dark:border-slate-800 dark:bg-slate-900/80">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-pink-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-pink-600/25 transition-all hover:bg-pink-700 disabled:opacity-50"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {itemToEdit ? "Simpan Perubahan" : "Simpan Item"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
