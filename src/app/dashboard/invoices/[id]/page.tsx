"use client";

import { useEffect, useState, useRef } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { ArrowLeft, Printer, Loader2, LayoutTemplate } from "lucide-react";
import Link from "next/link";
import { useReactToPrint } from "react-to-print";
import { PrintTemplate } from "@/components/PrintTemplate";
import { formatInvoiceToTxt } from '@/lib/utils';
import PrinterMenu from '@/components/PrinterMenu';

export default function InvoicePrintPreview() {
  const params = useParams();
  const { user } = useAuth();
  const router = useRouter();
  
  const [loading, setLoading] = useState(true);
  const [invoice, setInvoice] = useState<any>(null);
  const [client, setClient] = useState<any>(null);
  const [layout, setLayout] = useState<any>(null);
  const [printConfig, setPrintConfig] = useState<"A4_half_page" | "thermal_58mm">("A4_half_page");
  const [selectedPrinter, setSelectedPrinter] = useState<any>(null);
  
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `Invoice_${invoice?.invoiceNumber || 'Document'}`,
  });

  useEffect(() => {
    if (user && params.id) {
      loadData();
    }
  }, [user, params.id]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Load Invoice
      const invRef = doc(db, "invoices", params.id as string);
      const invSnap = await getDoc(invRef);
      if (!invSnap.exists() || invSnap.data().userId !== user?.uid) {
        alert("Invoice not found or access denied.");
        router.push("/dashboard/invoices");
        return;
      }
      const invData: any = { id: invSnap.id, ...invSnap.data() };
      setInvoice(invData);

      // Load Client
      const cliRef = doc(db, "clients", invData.clientId);
      const cliSnap = await getDoc(cliRef);
      let cliData: any = null;
      if (cliSnap.exists()) {
        cliData = { id: cliSnap.id, ...cliSnap.data() };
        setClient(cliData);
      }

      // Load Layout (Custom or System Default handled inside PrintTemplate)
      if (cliData?.defaultLayoutId) {
        const layRef = doc(db, "layouts", cliData.defaultLayoutId);
        const laySnap = await getDoc(layRef);
        if (laySnap.exists()) {
          const lData: any = { id: laySnap.id, ...laySnap.data() };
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

  if (loading || !invoice) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full max-w-5xl mx-auto w-full pb-20">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between mb-6">
        <div className="flex items-start gap-4 min-w-0">
          <Link 
            href="/dashboard/invoices"
            className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-100 dark:hover:text-white dark:hover:bg-gray-800 rounded-full transition-colors flex-shrink-0"
          >
            <ArrowLeft className="w-6 h-6" />
          </Link>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Pratinjau Cetak</h1>
            <div className="flex flex-wrap items-center gap-2 mt-1">
              <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">{invoice.invoiceNumber}</p>
              <span className="w-1.5 h-1.5 rounded-full bg-gray-300 dark:bg-gray-600"></span>
              <p className="text-sm text-gray-500 dark:text-gray-400 truncate">{client?.name}</p>
            </div>
          </div>
        </div>
        
        <div className="w-full flex flex-col sm:flex-row sm:items-center sm:justify-end gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <label className="sr-only">Pilih ukuran cetak</label>
            <select 
              value={printConfig}
              onChange={(e) => setPrintConfig(e.target.value as any)}
              className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 sm:text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 p-2 shadow-sm"
            >
              <option value="A4_half_page">A4 Standar (Setengah Halaman)</option>
              <option value="thermal_58mm">Resi Thermal (58mm)</option>
            </select>

            <div className="min-w-[180px]"><PrinterMenu onChange={setSelectedPrinter} /></div>
          </div>

          <div className="ml-auto flex items-center gap-2 flex-wrap">
            <button 
              onClick={handlePrint}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm"
            >
              <Printer className="w-4 h-4" />
              <span className="hidden sm:inline">Cetak Dokumen</span>
            </button>

            <button
              onClick={async () => {
                try {
                  const txt = formatInvoiceToTxt(invoice, client, printConfig === 'thermal_58mm' ? 32 : 48);
                  if (selectedPrinter && selectedPrinter.type === 'thermal') {
                    if (navigator.share) {
                      await (navigator as any).share({ text: txt });
                      return;
                    }
                    const w = window.open('', '_blank');
                    if (!w) throw new Error('Popup blocked');
                    w.document.write('<pre>' + txt.replace(/&/g,'&amp;').replace(/</g,'&lt;') + '</pre>');
                    w.document.close();
                    w.focus();
                    w.print();
                    w.close();
                    return;
                  }

                  // fallback to download
                  const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `invoice-${invoice?.invoiceNumber || invoice?.id || 'document'}.txt`;
                  document.body.appendChild(a);
                  a.click();
                  a.remove();
                  URL.revokeObjectURL(url);
                } catch (err) {
                  console.error('Direct print failed', err);
                  alert('Gagal cetak langsung. Mengunduh .txt sebagai fallback.');
                }
              }}
              className="flex items-center gap-2 bg-purple-600 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors shadow-sm"
            >
              <span className="hidden sm:inline">Cetak Thermal Langsung</span>
              <span className="sm:hidden text-xs">Thermal</span>
            </button>

            <button
              onClick={() => {
                try {
                  const txt = formatInvoiceToTxt(invoice, client, printConfig === 'thermal_58mm' ? 32 : 48);
                  const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `invoice-${invoice?.invoiceNumber || invoice?.id || 'document'}.txt`;
                  document.body.appendChild(a);
                  a.click();
                  a.remove();
                  URL.revokeObjectURL(url);
                } catch (err) {
                  console.error('Failed to download txt', err);
                  alert('Gagal mengunduh file .txt');
                }
              }}
              className="flex items-center gap-2 bg-green-600 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors shadow-sm"
            >
              <span className="hidden sm:inline">Download TXT</span>
              <span className="sm:hidden text-xs">TXT</span>
            </button>
          </div>
        </div>
      </div>

      {layout && (
        <div className="mb-6 p-4 bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-700/50 rounded-xl flex items-start gap-3">
          <LayoutTemplate className="w-5 h-5 text-amber-600 dark:text-amber-400 mt-0.5" />
          <div>
            <h3 className="text-sm font-medium text-amber-900 dark:text-amber-200">Template Kustom Digunakan</h3>
            <p className="text-sm text-amber-700 dark:text-amber-400 mt-0.5">Menggunakan template "{layout.name}" yang diatur pada klien ini.</p>
          </div>
        </div>
      )}

      {/* Print Viewport Container */}
      <div className="bg-gray-200/50 dark:bg-gray-900 p-8 rounded-2xl border border-gray-200 dark:border-gray-800 overflow-x-auto flex justify-center custom-scrollbar">
        <div className="paper-wrapper">
          <div
            className="bg-white shadow-xl"
            style={{
              padding: 0,
              width: '100%',
              maxWidth: printConfig === 'thermal_58mm' ? '58mm' : '210mm',
              minHeight: printConfig === 'thermal_58mm' ? '100mm' : '297mm',
            }}
          >
            {/* We pass a ref to a wrapper div inside the paper constraints */}
            <div ref={printRef} className="w-full h-full bg-white print:m-0 print:p-0 paper">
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
