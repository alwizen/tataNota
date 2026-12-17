"use client";

import { useState, useEffect } from "react";
import {
  Plus,
  LayoutTemplate,
  Edit2,
  Trash2,
  FileText,
  Receipt,
  Sparkles,
  Wand2,
} from "lucide-react";
import {
  collection,
  query,
  where,
  getDocs,
  deleteDoc,
  doc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { LayoutFormModal } from "@/components/LayoutFormModal";
import type { LayoutTemplateDoc } from "@/types";

export default function LayoutsPage() {
  const { user } = useAuth();
  const [layouts, setLayouts] = useState<LayoutTemplateDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [layoutToEdit, setLayoutToEdit] = useState<LayoutTemplateDoc | null>(null);

  useEffect(() => {
    if (user) {
      loadLayouts();
    }
  }, [user]);

  const loadLayouts = async () => {
    try {
      setLoading(true);
      const q = query(
        collection(db, "layouts"),
        where("userId", "==", user?.uid)
      );
      const querySnapshot = await getDocs(q);
      const layoutsData = querySnapshot.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      } as LayoutTemplateDoc));
      setLayouts(layoutsData);
    } catch (error) {
      console.error("Error loading layouts", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Yakin ingin menghapus template "${name}"?`)) {
      try {
        await deleteDoc(doc(db, "layouts", id));
        setLayouts((prev) => prev.filter((l) => l.id !== id));
      } catch (error) {
        console.error("Error deleting layout", error);
      }
    }
  };

  const openAddModal = () => {
    setLayoutToEdit(null);
    setIsModalOpen(true);
  };

  const openEditModal = (layout: LayoutTemplateDoc) => {
    setLayoutToEdit(layout);
    setIsModalOpen(true);
  };

  return (
    <div className="flex flex-col space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Template Cetak
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Gunakan template standar atau susun desain nota sendiri lewat drag &amp; drop — tanpa perlu koding.
          </p>
        </div>
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-sky-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-teal-600/25 transition-all hover:brightness-110 active:scale-[0.98]"
        >
          <Plus className="h-4 w-4 stroke-[2.5]" />
          Buat Template Kustom
        </button>
      </div>

      {/* System Defaults */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Template Bawaan Sistem
          </h2>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            Siap Pakai
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800/80 dark:bg-slate-900">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-sky-600 ring-1 ring-sky-500/15 dark:bg-sky-500/15 dark:text-sky-400">
              <FileText className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Standar A4
                </h3>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  210mm
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Tata letak profesional untuk printer kantor / PDF dengan logo,
                tabel item lengkap, perhitungan PPN 11%, dan stempel LUNAS.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800/80 dark:bg-slate-900">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 ring-1 ring-teal-500/15 dark:bg-teal-500/15 dark:text-teal-400">
              <Receipt className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Resi Thermal (58mm)
                </h3>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  58mm POS
                </span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Format struk monospaced ringkas yang dioptimalkan untuk printer
                thermal Bluetooth 58mm maupun ekspor teks (.txt).
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Custom Templates */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Template Kustom Anda
            </h2>
            {!loading && (
              <span className="rounded-full bg-teal-50 px-2 py-0.5 text-[11px] font-semibold text-teal-700 tabular-nums dark:bg-teal-500/15 dark:text-teal-300">
                {layouts.length}
              </span>
            )}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-40 animate-pulse rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900"
              />
            ))}
          </div>
        ) : layouts.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/60 px-6 py-12 text-center dark:border-slate-700 dark:bg-slate-900/40">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400">
              <Sparkles className="h-6 w-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Belum ada template kustom
            </h3>
            <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400">
              Ingin atur urutan nota, warna merek, info rekening, atau kata-kata
              sendiri? Buat template visual dengan drag &amp; drop lalu pasangkan
              ke klien Anda.
            </p>
            <button
              type="button"
              onClick={openAddModal}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800 dark:bg-teal-500 dark:text-slate-950 dark:hover:bg-teal-400"
            >
              <Plus className="h-3.5 w-3.5" />
              Buat Template Pertama
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {layouts.map((layout) => {
              const isThermal = layout.type === "thermal_58mm";
              return (
                <div
                  key={layout.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition-all hover:-translate-y-0.5 hover:border-teal-300/70 hover:shadow-md dark:border-slate-800/80 dark:bg-slate-900 dark:hover:border-teal-500/30"
                >
                  <div className="flex items-start justify-between gap-3 border-b border-slate-100 p-4 dark:border-slate-800/80">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                          isThermal
                            ? "bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400"
                            : "bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400"
                        }`}
                      >
                        <LayoutTemplate className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold text-slate-900 dark:text-white">
                          {layout.name}
                        </h3>
                        <span
                          className={`mt-0.5 inline-block text-[11px] font-semibold ${
                            isThermal
                              ? "text-teal-600 dark:text-teal-400"
                              : "text-sky-600 dark:text-sky-400"
                          }`}
                        >
                          {isThermal ? "Resi Thermal 58mm" : "A4 Standar"}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEditModal(layout)}
                        className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-sky-600 dark:hover:bg-slate-800 dark:hover:text-sky-400"
                        title="Edit template"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(layout.id, layout.name)}
                        className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                        title="Hapus template"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      {layout.visualConfig ? (
                        <>
                          <span
                            className="h-3 w-3 shrink-0 rounded-full ring-1 ring-black/10"
                            style={{
                              backgroundColor:
                                layout.visualConfig.accentColor || "#0d9488",
                            }}
                          />
                          <span className="truncate">
                            Visual Drag &amp; Drop ·{" "}
                            {
                              layout.visualConfig.blocks.filter(
                                (b) => b.visible
                              ).length
                            }{" "}
                            bagian aktif
                          </span>
                        </>
                      ) : (
                        <>
                          <Wand2 className="h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <span className="truncate">
                            Template kustom siap pakai
                          </span>
                        </>
                      )}
                    </div>
                    <div className="mt-4 flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500">
                      <span>
                        Dibuat:{" "}
                        {layout.createdAt
                          ?.toDate?.()
                          ?.toLocaleDateString("id-ID") || "Baru saja"}
                      </span>
                      <button
                        type="button"
                        onClick={() => openEditModal(layout)}
                        className="font-semibold text-teal-600 hover:underline dark:text-teal-400"
                      >
                        Ubah Desain →
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <LayoutFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        layoutToEdit={layoutToEdit}
        onSuccess={loadLayouts}
      />
    </div>
  );
}
