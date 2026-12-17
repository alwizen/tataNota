"use client";

import { useEffect, useMemo } from "react";
import { useRouter, useParams } from "next/navigation";
import { useData } from "@/context/DataContext";
import { InvoiceForm } from "@/components/InvoiceForm";
import { ArrowLeft, Loader2, Printer } from "lucide-react";
import Link from "next/link";

export default function EditInvoicePage() {
  const params = useParams();
  const router = useRouter();
  const { invoices, loadingInvoices } = useData();

  const invoiceId = params.id as string;
  const invoice = useMemo(
    () => invoices.find((inv) => inv.id === invoiceId) || null,
    [invoices, invoiceId]
  );

  useEffect(() => {
    if (!loadingInvoices && invoiceId && !invoice) {
      alert("Tagihan tidak ditemukan atau akses ditolak.");
      router.replace("/dashboard/invoices");
    }
  }, [loadingInvoices, invoiceId, invoice, router]);

  if (loadingInvoices && !invoice) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-pink-600" />
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <Link
            href="/dashboard/invoices"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200/80 bg-white text-slate-600 shadow-2xs transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            aria-label="Kembali ke daftar tagihan"
          >
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
              Edit Tagihan
            </h1>
            <p className="mt-0.5 text-xs font-medium text-slate-500 tabular-nums dark:text-slate-400 sm:text-sm">
              {invoice?.invoiceNumber}
            </p>
          </div>
        </div>

        {invoice?.id && (
          <Link
            href={`/dashboard/invoices/${invoice.id}`}
            className="inline-flex w-fit items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Printer className="h-4 w-4 text-pink-600 dark:text-pink-400" />
            Pratinjau Cetak
          </Link>
        )}
      </div>

      {invoice && <InvoiceForm initialData={invoice} />}
    </div>
  );
}
