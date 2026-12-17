"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import {
  ArrowLeft,
  Printer,
  Loader2,
  LayoutTemplate,
  Download,
  Zap,
  Edit2,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  FileText,
  Receipt,
  CheckCircle2,
  Clock,
  SlidersHorizontal,
} from "lucide-react";
import Link from "next/link";
import { useReactToPrint } from "react-to-print";
import { PrintTemplate } from "@/components/PrintTemplate";
import { formatInvoiceToTxt } from "@/lib/utils";
import PrinterMenu from "@/components/PrinterMenu";
import type { Client, Invoice, LayoutTemplateDoc, PrinterDevice } from "@/types";

export default function InvoicePrintPreview() {
  const params = useParams();
  const { user } = useAuth();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [client, setClient] = useState<Client | null>(null);
  const [layout, setLayout] = useState<LayoutTemplateDoc | null>(null);
  const [printConfig, setPrintConfig] = useState<
    "A4_half_page" | "thermal_58mm"
  >("A4_half_page");
  const [selectedPrinter, setSelectedPrinter] = useState<PrinterDevice | null>(null);
  const [scale, setScale] = useState<number>(1);
  const [showPrinterPanel, setShowPrinterPanel] = useState(false);

  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `Invoice_${invoice?.invoiceNumber || "Document"}`,
  });

  useEffect(() => {
    if (user && params.id) {
      loadData();
    }
  }, [user, params.id]);

  const loadData = async () => {
    try {
      setLoading(true);

      const invRef = doc(db, "invoices", params.id as string);
      const invSnap = await getDoc(invRef);
      if (!invSnap.exists() || invSnap.data().userId !== user?.uid) {
        alert("Tagihan tidak ditemukan atau akses ditolak.");
        router.push("/dashboard/invoices");
        return;
      }
      const invData = { id: invSnap.id, ...invSnap.data() } as Invoice;
      setInvoice(invData);

      const cliRef = doc(db, "clients", invData.clientId);
      const cliSnap = await getDoc(cliRef);
      let cliData: Client | null = null;
      if (cliSnap.exists()) {
        cliData = { id: cliSnap.id, ...cliSnap.data() } as Client;
        setClient(cliData);
      }

      if (cliData?.defaultLayoutId) {
        const layRef = doc(db, "layouts", cliData.defaultLayoutId);
        const laySnap = await getDoc(layRef);
        if (laySnap.exists()) {
          const lData = { id: laySnap.id, ...laySnap.data() } as LayoutTemplateDoc;
          setLayout(lData);
          setPrintConfig(lData.type || "A4_half_page");
        }
      }
    } catch (error) {
      console.error("Error loading preview data", error);
    } finally {
      setLoading(false);
    }
  };

  const downloadTxtFile = (txt: string) => {
    const blob = new Blob([txt], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `invoice-${invoice?.invoiceNumber || invoice?.id || "document"}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleDirectThermalPrint = async () => {
    try {
      const txt = formatInvoiceToTxt(
        invoice,
        client,
        printConfig === "thermal_58mm" ? 32 : 48
      );
      if (selectedPrinter && selectedPrinter.type === "thermal") {
        if (typeof navigator.share === "function") {
          await navigator.share({ text: txt });
          return;
        }
        const w = window.open("", "_blank");
        if (!w) throw new Error("Popup blocked");
        w.document.write(
          "<pre>" +
            txt.replace(/&/g, "&amp;").replace(/</g, "&lt;") +
            "</pre>"
        );
        w.document.close();
        w.focus();
        w.print();
        w.close();
        return;
      }

      downloadTxtFile(txt);
    } catch (err) {
      console.error("Direct print failed", err);
      alert("Gagal cetak langsung. Mengunduh file .txt sebagai fallback.");
    }
  };

  const handleDownloadTxt = () => {
    try {
      const txt = formatInvoiceToTxt(
        invoice,
        client,
        printConfig === "thermal_58mm" ? 32 : 48
      );
      downloadTxtFile(txt);
    } catch (err) {
      console.error("Failed to download txt", err);
      alert("Gagal mengunduh file .txt");
    }
  };

  if (loading || !invoice) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-teal-600" />
      </div>
    );
  }

  const isPaid = invoice.status === "paid";

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col space-y-5 pb-16">
      {/* Top Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5 min-w-0">
          <Link
            href="/dashboard/invoices"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-600 shadow-2xs transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            aria-label="Kembali ke daftar tagihan"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                Pratinjau Cetak
              </h1>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                  isPaid
                    ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-300"
                    : "bg-slate-100 text-slate-600 ring-1 ring-slate-500/15 dark:bg-slate-800 dark:text-slate-300"
                }`}
              >
                {isPaid ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : (
                  <Clock className="h-3.5 w-3.5" />
                )}
                {isPaid ? "Lunas" : "Draft"}
              </span>
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-mono font-semibold text-slate-700 dark:text-slate-300">
                {invoice.invoiceNumber}
              </span>
              <span>·</span>
              <span className="truncate">{client?.name || "Klien"}</span>
            </div>
          </div>
        </div>

        <Link
          href={`/dashboard/invoices/${invoice.id}/edit`}
          className="inline-flex w-fit items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <Edit2 className="h-3.5 w-3.5" />
          Edit Tagihan
        </Link>
      </div>

      {/* Control Toolbar Card */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800/80 dark:bg-slate-900 space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Format Switcher + Zoom */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex rounded-xl border border-slate-200/80 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setPrintConfig("A4_half_page")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  printConfig === "A4_half_page"
                    ? "bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white"
                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <FileText className="h-3.5 w-3.5" />
                A4 Standar
              </button>
              <button
                type="button"
                onClick={() => setPrintConfig("thermal_58mm")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  printConfig === "thermal_58mm"
                    ? "bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white"
                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <Receipt className="h-3.5 w-3.5" />
                Thermal 58mm
              </button>
            </div>

            {/* Zoom Controls */}
            <div className="inline-flex items-center rounded-xl border border-slate-200/80 bg-slate-50 p-1 text-xs dark:border-slate-700 dark:bg-slate-800">
              <button
                type="button"
                onClick={() =>
                  setScale((s) => Math.max(0.5, Number((s - 0.1).toFixed(1))))
                }
                className="rounded-lg p-1.5 text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-900"
                title="Perkecil"
                aria-label="Perkecil pratinjau"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[44px] text-center font-semibold text-slate-700 tabular-nums dark:text-slate-200">
                {Math.round(scale * 100)}%
              </span>
              <button
                type="button"
                onClick={() =>
                  setScale((s) => Math.min(1.4, Number((s + 0.1).toFixed(1))))
                }
                className="rounded-lg p-1.5 text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-900"
                title="Perbesar"
                aria-label="Perbesar pratinjau"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              {scale !== 1 && (
                <button
                  type="button"
                  onClick={() => setScale(1)}
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-white hover:text-teal-600 dark:hover:bg-slate-900"
                  title="Reset zoom"
                  aria-label="Reset zoom"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => setShowPrinterPanel((v) => !v)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                showPrinterPanel || selectedPrinter
                  ? "border-teal-300 bg-teal-50 text-teal-700 dark:border-teal-500/40 dark:bg-teal-500/15 dark:text-teal-300"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
              {selectedPrinter
                ? `Printer: ${selectedPrinter.name}`
                : "Atur Printer"}
            </button>
          </div>

          {/* Print & Export Actions */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-teal-600 to-sky-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-teal-600/25 transition-all hover:brightness-110 sm:flex-none"
            >
              <Printer className="h-4 w-4" />
              Cetak Dokumen
            </button>

            <button
              type="button"
              onClick={handleDirectThermalPrint}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 sm:flex-none"
            >
              <Zap className="h-3.5 w-3.5" />
              Thermal Langsung
            </button>

            <button
              type="button"
              onClick={handleDownloadTxt}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Download className="h-3.5 w-3.5" />
              TXT
            </button>
          </div>
        </div>

        {showPrinterPanel && (
          <div className="border-t border-slate-100 pt-4 dark:border-slate-800/80">
            <PrinterMenu onChange={setSelectedPrinter} />
          </div>
        )}
      </div>

      {layout && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/80 px-4 py-3.5 dark:border-amber-500/25 dark:bg-amber-950/30">
          <LayoutTemplate className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />
          <div className="text-xs">
            <p className="font-semibold text-amber-900 dark:text-amber-200">
              Template Kustom Aktif
            </p>
            <p className="mt-0.5 text-amber-700 dark:text-amber-300/80">
              Menggunakan template &ldquo;{layout.name}&rdquo; yang diatur pada
              profil klien ini.
            </p>
          </div>
        </div>
      )}

      {/* Paper Preview Stage */}
      <div className="bg-preview-grid flex justify-center overflow-x-auto rounded-2xl border border-slate-200/80 bg-slate-100/80 p-4 sm:p-8 dark:border-slate-800 dark:bg-slate-900/70 custom-scrollbar">
        <div className="paper-wrapper">
          <div
            className="bg-white shadow-2xl shadow-slate-900/15 ring-1 ring-slate-900/5 transition-all"
            style={{
              padding: 0,
              width: "100%",
              maxWidth: printConfig === "thermal_58mm" ? "58mm" : "210mm",
              minHeight: printConfig === "thermal_58mm" ? "100mm" : "297mm",
            }}
          >
            <div
              ref={printRef}
              style={{
                transform: `scale(${scale})`,
                transformOrigin: "top center",
              }}
              className="paper h-full w-full bg-white print:m-0 print:p-0"
            >
              <PrintTemplate
                invoice={invoice}
                client={client}
                layout={layout}
                mode={printConfig}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
