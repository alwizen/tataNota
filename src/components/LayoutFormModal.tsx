"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import {
  collection,
  addDoc,
  updateDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import { X, Loader2, Code2, Copy, Check } from "lucide-react";
import type { LayoutTemplateDoc } from "@/types";

interface LayoutFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  layoutToEdit?: LayoutTemplateDoc | null;
  onSuccess: () => void;
}

const TEMPLATE_VARIABLES = [
  "{{invoiceNumber}}",
  "{{date}}",
  "{{clientName}}",
  "{{clientAddress}}",
  "{{clientPhone}}",
  "{{customerName}}",
  "{{items_html}}",
  "{{subtotal}}",
  "{{ppnAmount}}",
  "{{grandTotal}}",
  "{{notes}}",
  "{{#if isPaid}}LUNAS{{/if}}",
];

export function LayoutFormModal({
  isOpen,
  onClose,
  layoutToEdit,
  onSuccess,
}: LayoutFormModalProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [htmlContent, setHtmlContent] = useState("");
  const [cssContent, setCssContent] = useState("");
  const [copiedVar, setCopiedVar] = useState<string | null>(null);

  useEffect(() => {
    if (layoutToEdit) {
      setHtmlContent(layoutToEdit.templateHtml || "");
      setCssContent(layoutToEdit.templateCss || "");
    } else {
      setHtmlContent(
        `<div class="invoice-container">\n  <h1>{{clientName}}</h1>\n  <p>No: {{invoiceNumber}} | Tanggal: {{date}}</p>\n  <p>Kepada: {{customerName}}</p>\n  <table>\n    <tbody>{{items_html}}</tbody>\n  </table>\n  <h3>Total: {{grandTotal}}</h3>\n</div>`
      );
      setCssContent(
        `.invoice-container {\n  font-family: sans-serif;\n  padding: 24px;\n  color: #0f172a;\n}\n.invoice-container table {\n  width: 100%;\n  border-collapse: collapse;\n  margin: 16px 0;\n}`
      );
    }
  }, [layoutToEdit, isOpen]);

  if (!isOpen) return null;

  const handleCopyVariable = (v: string) => {
    navigator.clipboard?.writeText(v).catch(() => {});
    setCopiedVar(v);
    setTimeout(() => setCopiedVar(null), 1500);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    const formData = new FormData(e.currentTarget);
    const data = {
      name: (formData.get("name") as string).trim(),
      type: formData.get("type") as string,
      templateHtml: htmlContent,
      templateCss: cssContent,
    };

    try {
      if (layoutToEdit) {
        await updateDoc(doc(db, "layouts", layoutToEdit.id), {
          ...data,
          updatedAt: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, "layouts"), {
          ...data,
          userId: user.uid,
          createdAt: serverTimestamp(),
        });
      }

      onSuccess();
      onClose();
    } catch (error) {
      console.error("Error saving layout:", error);
      alert("Gagal menyimpan template. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "block w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 shadow-2xs transition-colors focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500";

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-xs sm:items-center sm:p-4">
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-t-3xl border border-slate-200/80 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 sm:rounded-3xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400">
              <Code2 className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                {layoutToEdit ? "Edit Template Cetak" : "Buat Template Baru"}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Sesuaikan struktur HTML dan gaya CSS sesuai identitas usaha.
              </p>
            </div>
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
          <div className="grid flex-1 grid-cols-1 gap-5 overflow-y-auto px-6 py-5 lg:grid-cols-2 custom-scrollbar">
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Nama Template *
                </label>
                <input
                  required
                  type="text"
                  name="name"
                  defaultValue={layoutToEdit?.name}
                  placeholder="Contoh: Nota Toko Utama"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Tipe Format *
                </label>
                <select
                  name="type"
                  required
                  defaultValue={layoutToEdit?.type || "A4_half_page"}
                  className={inputClass}
                >
                  <option value="A4_half_page">
                    A4 Standar (Setengah Halaman)
                  </option>
                  <option value="thermal_58mm">Resi Thermal (58mm)</option>
                </select>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Template HTML *
                  </label>
                  <span className="text-[11px] text-slate-400">
                    Sintaks Handlebars
                  </span>
                </div>
                <textarea
                  required
                  value={htmlContent}
                  onChange={(e) => setHtmlContent(e.target.value)}
                  rows={10}
                  spellCheck={false}
                  className="block w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs leading-relaxed text-slate-900 transition-colors focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="flex flex-col space-y-4">
              <div className="flex flex-1 flex-col">
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Gaya CSS
                </label>
                <textarea
                  value={cssContent}
                  onChange={(e) => setCssContent(e.target.value)}
                  rows={10}
                  spellCheck={false}
                  className="block min-h-[210px] w-full flex-1 rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs leading-relaxed text-slate-900 transition-colors focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div className="rounded-2xl border border-teal-200/70 bg-teal-50/60 p-4 dark:border-teal-500/20 dark:bg-teal-950/30">
                <p className="mb-2 text-xs font-bold text-teal-900 dark:text-teal-200">
                  Variabel Tersedia (ketuk untuk salin):
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {TEMPLATE_VARIABLES.map((v) => {
                    const isCopied = copiedVar === v;
                    return (
                      <button
                        key={v}
                        type="button"
                        onClick={() => handleCopyVariable(v)}
                        className="inline-flex items-center gap-1 rounded-lg border border-teal-200 bg-white px-2 py-1 font-mono text-[11px] text-teal-800 transition-colors hover:bg-teal-100 dark:border-teal-500/30 dark:bg-slate-900 dark:text-teal-300 dark:hover:bg-teal-900/40"
                      >
                        <span>{v}</span>
                        {isCopied ? (
                          <Check className="h-3 w-3 text-emerald-500" />
                        ) : (
                          <Copy className="h-2.5 w-2.5 opacity-60" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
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
              Simpan Template
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
