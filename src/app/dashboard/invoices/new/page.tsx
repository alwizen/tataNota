"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { InvoiceForm } from "@/components/InvoiceForm";
import { ArrowLeft, Loader2 } from "lucide-react";
import Link from "next/link";

function NewInvoiceContent() {
  const searchParams = useSearchParams();
  const defaultClientId = searchParams.get("clientId") || undefined;

  return <InvoiceForm defaultClientId={defaultClientId} />;
}

export default function NewInvoicePage() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col space-y-6">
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
            Buat Tagihan Baru
          </h1>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 sm:text-sm">
            Lengkapi rincian pengirim, penerima, dan daftar barang atau jasa.
          </p>
        </div>
      </div>

      <Suspense
        fallback={
          <div className="flex h-48 items-center justify-center">
            <Loader2 className="h-7 w-7 animate-spin text-teal-600" />
          </div>
        }
      >
        <NewInvoiceContent />
      </Suspense>
    </div>
  );
}
