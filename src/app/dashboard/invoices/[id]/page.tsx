"use client";

import { useEffect, useState, useRef, useMemo } from "react";
import { useParams, useRouter } from "next/navigation";
import { useData } from "@/context/DataContext";
import {
  ArrowLeft,
  Printer,
  Loader2,
  LayoutTemplate,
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
  Share2,
  Copy,
  Check,
  X,
  Bluetooth,
} from "lucide-react";
import Link from "next/link";
import { useReactToPrint } from "react-to-print";
import { PrintTemplate } from "@/components/PrintTemplate";
import { formatInvoiceToTxt } from "@/lib/utils";
import {
  isIOSDevice,
  printViaWebBluetooth,
  shareThermalReceipt,
  supportsWebBluetooth,
} from "@/lib/thermalPrint";
import PrinterMenu from "@/components/PrinterMenu";
import type { LayoutFormatType, PrinterDevice } from "@/types";

export default function InvoicePrintPreview() {
  const params = useParams();
  const router = useRouter();
  const {
    invoices,
    clientsMap,
    layouts,
    layoutsMap,
    loading: dataLoading,
  } = useData();

  const invoiceId = params.id as string;
  const invoice = useMemo(
    () => invoices.find((inv) => inv.id === invoiceId) || null,
    [invoices, invoiceId]
  );
  const client = invoice ? clientsMap[invoice.clientId] || null : null;
  const systemDefaultMode: LayoutFormatType | null =
    client?.defaultLayoutId === "__sys_thermal_80mm__"
      ? "thermal_80mm"
      : client?.defaultLayoutId === "__sys_thermal_58mm__"
        ? "thermal_58mm"
        : client?.defaultLayoutId === "__sys_a4__"
          ? "A4_half_page"
          : null;

  const clientDefaultLayout =
    client?.defaultLayoutId && !systemDefaultMode
      ? layoutsMap[client.defaultLayoutId] || null
      : null;

  const [overrideLayoutId, setOverrideLayoutId] = useState<string | null>(null);
  const layout =
    overrideLayoutId === "__system__"
      ? null
      : overrideLayoutId
        ? layoutsMap[overrideLayoutId] || null
        : clientDefaultLayout;

  const [overrideConfig, setOverrideConfig] =
    useState<LayoutFormatType | null>(null);
  const printConfig: LayoutFormatType =
    overrideConfig ?? layout?.type ?? systemDefaultMode ?? "A4_half_page";
  const setPrintConfig = (mode: LayoutFormatType) => setOverrideConfig(mode);
  const handleSelectTemplate = (val: string) => {
    if (val === "__system__") {
      setOverrideLayoutId("__system__");
      return;
    }
    setOverrideLayoutId(val);
    const chosen = layoutsMap[val];
    if (chosen?.type) {
      setOverrideConfig(chosen.type);
    }
  };
  const isThermalMode =
    printConfig === "thermal_58mm" || printConfig === "thermal_80mm";
  const thermalSizeLabel = printConfig === "thermal_80mm" ? "80mm" : "57mm";

  const [selectedPrinter, setSelectedPrinter] = useState<PrinterDevice | null>(
    null
  );
  const [scale, setScale] = useState<number>(1);
  const [showPrinterPanel, setShowPrinterPanel] = useState(false);
  const [thermalPrinting, setThermalPrinting] = useState(false);
  const [showIosThermalSheet, setShowIosThermalSheet] = useState(false);
  const [copiedReceipt, setCopiedReceipt] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `Invoice_${invoice?.invoiceNumber || "Document"}`,
  });

  useEffect(() => {
    if (!dataLoading && invoiceId && !invoice) {
      alert("Tagihan tidak ditemukan atau akses ditolak.");
      router.replace("/dashboard/invoices");
    }
  }, [dataLoading, invoiceId, invoice, router]);

  const loading = dataLoading && !invoice;

  const showToast = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 4000);
  };

  const getReceiptTxt = () =>
    formatInvoiceToTxt(
      invoice,
      client,
      printConfig === "thermal_80mm" ? 48 : 32,
      layout
    );

  const handlePrintThermalViaNativeDialog = () => {
    setShowIosThermalSheet(false);
    if (!isThermalMode) {
      setPrintConfig("thermal_58mm");
      // Wait for React to switch preview to thermal before opening print dialog
      setTimeout(() => {
        handlePrint();
      }, 150);
    } else {
      handlePrint();
    }
  };

  const handleIosShareToPrinterApp = async () => {
    try {
      const txt = getReceiptTxt();
      const shared = await shareThermalReceipt(
        txt,
        `Struk ${invoice?.invoiceNumber || "TataNota"}`
      );
      if (shared) {
        setShowIosThermalSheet(false);
      } else {
        alert("Fitur Share tidak tersedia di browser ini.");
      }
    } catch (err) {
      // Ignore user-cancelled share sheet
      if (err instanceof Error && err.name === "AbortError") return;
      console.error("Share failed", err);
      alert("Gagal membuka menu Share iOS.");
    }
  };

  const handleCopyReceiptText = async () => {
    try {
      await navigator.clipboard.writeText(getReceiptTxt());
      setCopiedReceipt(true);
      setTimeout(() => setCopiedReceipt(false), 2000);
    } catch {
      alert("Gagal menyalin teks struk.");
    }
  };

  const handleDirectThermalPrint = async () => {
    const txt = getReceiptTxt();

    // 1. Web Bluetooth ESC/POS direct print (Android Chrome, Desktop Chrome/Edge, & iOS Bluefy)
    if (supportsWebBluetooth()) {
      try {
        setThermalPrinting(true);
        const { printerName } = await printViaWebBluetooth(txt);
        showToast(`Berhasil mengirim struk ke ${printerName}`);
        return;
      } catch (err) {
        if (err instanceof Error && err.name === "NotFoundError") {
          // User cancelled device picker
          return;
        }
        console.error("Web Bluetooth print failed", err);
        alert(
          err instanceof Error
            ? `Gagal cetak Bluetooth: ${err.message}`
            : "Gagal mencetak ke printer Bluetooth."
        );
        return;
      } finally {
        setThermalPrinting(false);
      }
    }

    // 2. iOS Safari / iOS PWA: NEVER force .txt download — show direct iOS print options
    if (isIOSDevice()) {
      setShowIosThermalSheet(true);
      return;
    }

    // 3. Other mobile browsers with Web Share API
    try {
      const shared = await shareThermalReceipt(
        txt,
        `Struk ${invoice?.invoiceNumber || "TataNota"}`
      );
      if (shared) return;
    } catch (err) {
      if (err instanceof Error && err.name === "AbortError") return;
    }

    // 4. Desktop fallback without Bluetooth: open thermal native print dialog directly
    handlePrintThermalViaNativeDialog();
  };

  if (loading || !invoice) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-pink-600" />
      </div>
    );
  }

  const isPaid = invoice.status === "paid";

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col space-y-5 pb-16">
      {/* Feedback Toast */}
      {statusMessage && (
        <div className="fixed bottom-24 right-4 z-50 md:bottom-6 print:hidden">
          <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800 shadow-lg dark:border-emerald-500/30 dark:bg-emerald-950/90 dark:text-emerald-200">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <span>{statusMessage}</span>
          </div>
        </div>
      )}

      {/* Top Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-3.5">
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
      <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800/80 dark:bg-slate-900">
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
                Standar A4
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
                Thermal 57mm
              </button>
              <button
                type="button"
                onClick={() => setPrintConfig("thermal_80mm")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all ${
                  printConfig === "thermal_80mm"
                    ? "bg-white text-slate-900 shadow-xs dark:bg-slate-900 dark:text-white"
                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
                }`}
              >
                <Receipt className="h-3.5 w-3.5" />
                Thermal 80mm
              </button>
            </div>

            {/* Template Selector (System vs Custom Templates) */}
            {layouts.length > 0 && (
              <div className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800">
                <LayoutTemplate className="h-3.5 w-3.5 shrink-0 text-pink-600 dark:text-pink-400" />
                <select
                  aria-label="Pilih template cetak"
                  value={
                    overrideLayoutId ??
                    (clientDefaultLayout ? clientDefaultLayout.id : "__system__")
                  }
                  onChange={(e) => handleSelectTemplate(e.target.value)}
                  className="max-w-[180px] bg-transparent text-xs font-semibold text-slate-700 focus:outline-none dark:text-slate-200"
                >
                  <option value="__system__">Template Bawaan Sistem</option>
                  {layouts.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name} (
                      {l.type === "thermal_80mm"
                        ? "80mm"
                        : l.type === "thermal_58mm"
                          ? "57mm"
                          : "A4"}
                      )
                    </option>
                  ))}
                </select>
              </div>
            )}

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
                  className="rounded-lg p-1.5 text-slate-500 hover:bg-white hover:text-pink-600 dark:hover:bg-slate-900"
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
                  ? "border-pink-300 bg-pink-50 text-pink-700 dark:border-pink-500/40 dark:bg-pink-500/15 dark:text-pink-300"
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
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-pink-600 px-4 py-2.5 text-xs font-semibold text-white shadow-sm shadow-pink-600/25 transition-all hover:bg-pink-700 sm:flex-none"
            >
              <Printer className="h-4 w-4" />
              Cetak Dokumen
            </button>

            <button
              type="button"
              onClick={handleDirectThermalPrint}
              disabled={thermalPrinting}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 disabled:opacity-60 sm:flex-none"
            >
              {thermalPrinting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Zap className="h-3.5 w-3.5" />
              )}
              {thermalPrinting ? "Mencetak..." : "Thermal Langsung"}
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
              Menggunakan template &ldquo;{layout.name}&rdquo; untuk pratinjau
              maupun cetak thermal langsung.
            </p>
          </div>
        </div>
      )}

      {/* Paper Preview Stage */}
      <div className="bg-preview-grid flex justify-center overflow-x-auto rounded-2xl border border-slate-200/80 bg-slate-100/80 p-4 dark:border-slate-800 dark:bg-slate-900/70 sm:p-8 custom-scrollbar">
        <div className="paper-wrapper">
          <div
            className="bg-white shadow-2xl shadow-slate-900/15 ring-1 ring-slate-900/5 transition-all"
            style={{
              padding: 0,
              width: "100%",
              maxWidth:
                printConfig === "thermal_58mm"
                  ? "58mm"
                  : printConfig === "thermal_80mm"
                    ? "80mm"
                    : "210mm",
              minHeight: isThermalMode ? "100mm" : "297mm",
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

      {/* iOS Direct Thermal Print Action Sheet (Zero .txt Download) */}
      {showIosThermalSheet && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/60 p-4 backdrop-blur-xs sm:items-center print:hidden">
          <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Cetak Thermal Langsung (iOS)
                </h3>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Pilih cara cetak langsung ke printer tanpa download file .txt:
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowIosThermalSheet(false)}
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
                aria-label="Tutup"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5">
              <button
                type="button"
                onClick={handlePrintThermalViaNativeDialog}
                className="flex w-full items-center gap-3 rounded-2xl bg-pink-600 px-4 py-3.5 text-left text-white shadow-sm transition-all hover:bg-pink-700"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15">
                  <Printer className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold">
                    Cetak via Printer iOS / AirPrint ({thermalSizeLabel})
                  </p>
                  <p className="text-[11px] text-white/85">
                    Langsung buka dialog cetak bawaan iOS dengan ukuran struk{" "}
                    {thermalSizeLabel}.
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={handleIosShareToPrinterApp}
                className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-left transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/80 dark:hover:bg-slate-800"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
                  <Share2 className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    Kirim Langsung ke App Printer Bluetooth
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Buka Share iOS lalu pilih app printer (Thermal Printer, Bluetooth Print, iPrint, dll.).
                  </p>
                </div>
              </button>

              <button
                type="button"
                onClick={handleCopyReceiptText}
                className="flex w-full items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-left transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:hover:bg-slate-800"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  {copiedReceipt ? (
                    <Check className="h-4 w-4 text-emerald-600" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 dark:text-white">
                    {copiedReceipt
                      ? "Teks Struk Tersalin!"
                      : `Salin Teks Struk ${thermalSizeLabel}`}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Tempel langsung di aplikasi printer kasir Anda.
                  </p>
                </div>
              </button>
            </div>

            <div className="mt-4 flex items-start gap-2 rounded-xl bg-pink-50/80 p-3 text-[11px] leading-relaxed text-pink-900 dark:bg-pink-950/35 dark:text-pink-200">
              <Bluetooth className="mt-0.5 h-4 w-4 shrink-0 text-pink-600 dark:text-pink-400" />
              <span>
                <strong>Ingin 1 klik langsung ke printer Bluetooth di iOS?</strong>{" "}
                Buka TataNota melalui browser <strong>Bluefy</strong> (gratis di
                App Store) — tombol <em>Thermal Langsung</em> otomatis mengirim
                ESC/POS langsung ke printer Bluetooth tanpa aplikasi lain.
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
