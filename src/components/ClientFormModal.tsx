"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import {
  collection,
  addDoc,
  updateDoc,
  doc,
  getDocs,
  query,
  where,
  serverTimestamp,
} from "firebase/firestore";
import { X, Loader2, Image as ImageIcon } from "lucide-react";
import type { Client, LayoutTemplateDoc } from "@/types";

interface ClientFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  clientToEdit?: Client | null;
  onSuccess: () => void;
}

export function ClientFormModal({
  isOpen,
  onClose,
  clientToEdit,
  onSuccess,
}: ClientFormModalProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [layouts, setLayouts] = useState<LayoutTemplateDoc[]>([]);
  const [logoPreview, setLogoPreview] = useState("");
  const [logoError, setLogoError] = useState(false);

  useEffect(() => {
    setLogoPreview(clientToEdit?.logoUrl || "");
    setLogoError(false);
  }, [clientToEdit, isOpen]);

  useEffect(() => {
    if (!user) return;

    const loadLayouts = async () => {
      try {
        const layoutsQuery = query(
          collection(db, "layouts"),
          where("userId", "==", user.uid)
        );
        const snapshot = await getDocs(layoutsQuery);
        setLayouts(snapshot.docs.map((d) => ({ id: d.id, ...d.data() } as LayoutTemplateDoc)));
      } catch (error) {
        console.error("Error loading layouts:", error);
      }
    };

    loadLayouts();
  }, [user]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const data = {
      name: (formData.get("name") as string).trim(),
      address: (formData.get("address") as string).trim(),
      phone: (formData.get("phone") as string).trim(),
      email: (formData.get("email") as string).trim(),
      logoUrl: (formData.get("logoUrl") as string).trim() || null,
      defaultLayoutId: (formData.get("defaultLayoutId") as string) || null,
    };

    try {
      if (clientToEdit) {
        await updateDoc(doc(db, "clients", clientToEdit.id), {
          ...data,
          updatedAt: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, "clients"), {
          ...data,
          userId: user.uid,
          createdAt: serverTimestamp(),
        });
      }

      onSuccess();
      onClose();
    } catch (error) {
      console.error("Error saving client:", error);
      alert("Gagal menyimpan data klien. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "block w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 shadow-2xs transition-colors focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500";

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-xs sm:items-center sm:p-4">
      <div className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl border border-slate-200/80 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 sm:rounded-3xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {clientToEdit ? "Edit Data Klien" : "Tambah Klien Baru"}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Informasi ini akan tampil pada kop tagihan Anda.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300"
            aria-label="Tutup modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col overflow-hidden">
          <div className="flex-1 space-y-4 overflow-y-auto px-6 py-5 custom-scrollbar">
            <div>
              <label
                htmlFor="name"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Nama Klien / Usaha *
              </label>
              <input
                required
                type="text"
                name="name"
                id="name"
                defaultValue={clientToEdit?.name}
                placeholder="Contoh: PT Maju Bersama"
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="logoUrl"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                URL Logo (Opsional)
              </label>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800">
                  {logoPreview && !logoError ? (
                    <img
                      src={logoPreview}
                      alt="Pratinjau logo"
                      onError={() => setLogoError(true)}
                      className="h-full w-full object-contain p-1"
                    />
                  ) : (
                    <ImageIcon className="h-5 w-5 text-slate-400" />
                  )}
                </div>
                <input
                  type="url"
                  name="logoUrl"
                  id="logoUrl"
                  value={logoPreview}
                  onChange={(e) => {
                    setLogoPreview(e.target.value);
                    setLogoError(false);
                  }}
                  placeholder="https://example.com/logo.png"
                  className={inputClass}
                />
              </div>
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Tempel tautan langsung ke gambar logo (PNG, JPG, atau SVG).
              </p>
            </div>

            <div>
              <label
                htmlFor="address"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Alamat *
              </label>
              <textarea
                required
                rows={3}
                name="address"
                id="address"
                defaultValue={clientToEdit?.address}
                placeholder="Jl. Merdeka No. 123, Jakarta"
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="phone"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Telepon *
                </label>
                <input
                  required
                  type="tel"
                  name="phone"
                  id="phone"
                  defaultValue={clientToEdit?.phone}
                  placeholder="0812-xxxx-xxxx"
                  className={inputClass}
                />
              </div>
              <div>
                <label
                  htmlFor="email"
                  className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                >
                  Email (Opsional)
                </label>
                <input
                  type="email"
                  name="email"
                  id="email"
                  defaultValue={clientToEdit?.email}
                  placeholder="halo@usaha.id"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="defaultLayoutId"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Template Cetak Default (Opsional)
              </label>
              <select
                name="defaultLayoutId"
                id="defaultLayoutId"
                defaultValue={clientToEdit?.defaultLayoutId || ""}
                className={inputClass}
              >
                <option value="">Default Sistem (A4 / Thermal)</option>
                {layouts.map((layout) => (
                  <option key={layout.id} value={layout.id}>
                    {layout.name} (
                    {layout.type === "thermal_58mm" ? "Thermal 58mm" : "A4"})
                  </option>
                ))}
              </select>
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
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-sky-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-teal-600/25 transition-all hover:brightness-110 disabled:opacity-50"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {clientToEdit ? "Simpan Perubahan" : "Simpan Klien"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
