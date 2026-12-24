"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useData } from "@/context/DataContext";
import { db } from "@/lib/firebase";
import {
  collection,
  addDoc,
  updateDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import {
  Plus,
  Trash2,
  Copy,
  Loader2,
  FileText,
  Calculator,
  StickyNote,
  AlertCircle,
  Package,
} from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { CatalogAutocompleteInput } from "@/components/CatalogAutocompleteInput";
import type { CatalogItem, Invoice, InvoiceItem } from "@/types";

interface InvoiceFormProps {
  initialData?: Invoice;
  defaultClientId?: string;
}

const UNIT_SUGGESTIONS = [
  "pcs",
  "unit",
  "set",
  "box",
  "bundle",
  "pack",
  "lusin",
  "kg",
  "liter",
  "meter",
  "batang",
  "roll",
  "month",
  "year",
  "years",
  "bulan",
  "tahun",
  "hari",
  "jam",
  "ls",
];

export function InvoiceForm({
  initialData,
  defaultClientId,
}: InvoiceFormProps) {
  const { user } = useAuth();
  const router = useRouter();

  const [loading, setLoading] = useState(false);
  const { clients, catalogItems, loadingClients: clientsLoading } = useData();
  const [autoSaveToCatalog, setAutoSaveToCatalog] = useState(true);

  const [clientId, setClientId] = useState(
    initialData?.clientId || defaultClientId || ""
  );
  const [invoiceNumber, setInvoiceNumber] = useState(
    initialData?.invoiceNumber ||
      `INV-${new Date().getFullYear()}${String(
        new Date().getMonth() + 1
      ).padStart(2, "0")}-${String(Math.floor(Math.random() * 10000)).padStart(
        4,
        "0"
      )}`
  );
  const [date, setDate] = useState(
    initialData?.date || new Date().toISOString().split("T")[0]
  );
  const [dueDate, setDueDate] = useState(initialData?.dueDate || "");
  const [customerName, setCustomerName] = useState(
    initialData?.customerName || ""
  );
  const [customerAddress, setCustomerAddress] = useState(
    initialData?.customerAddress || ""
  );
  const [notes, setNotes] = useState(initialData?.notes || "");
  const [usePpn, setUsePpn] = useState(initialData?.usePpn || false);

  const [items, setItems] = useState<InvoiceItem[]>(
    initialData?.items || [
      {
        id: Date.now().toString(),
        itemName: "",
        qty: 1,
        unit: "",
        price: "",
        discountType: "nominal",
        discountValue: 0,
      },
    ]
  );

  const formatThousands = (value: number | "") => {
    if (value === "" || value === null || typeof value === "undefined") return "";
    return new Intl.NumberFormat("id-ID").format(Number(value));
  };

  const parseThousands = (raw: string): number | "" => {
    const digits = raw.replace(/\D/g, "");
    if (!digits) return "";
    return Number(digits);
  };

  const calcItemSubtotal = (qty: number, price: number | "") =>
    qty * Number(price || 0);
  const calcItemTotal = (item: InvoiceItem) => {
    const sub = calcItemSubtotal(item.qty, item.price);
    const disc =
      item.discountType === "percentage"
        ? sub * (item.discountValue / 100)
        : item.discountValue;
    return Math.max(0, sub - disc);
  };

  const subtotal = items.reduce((acc, item) => acc + calcItemTotal(item), 0);
  const ppnAmount = usePpn ? subtotal * 0.11 : 0;
  const grandTotal = subtotal + ppnAmount;

  const handleAddItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${prev.length}`,
        itemName: "",
        qty: 1,
        unit: "",
        price: "",
        discountType: "nominal",
        discountValue: 0,
      },
    ]);
  };

  const handleDuplicateItem = (id: string) => {
    setItems((prev) => {
      const idx = prev.findIndex((item) => item.id === id);
      if (idx === -1) return prev;
      const source = prev[idx];
      const duplicated: InvoiceItem = {
        ...source,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      };
      const next = [...prev];
      next.splice(idx + 1, 0, duplicated);
      return next;
    });
  };

  const handleRemoveItem = (id: string) => {
    if (items.length > 1) {
      setItems((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const clientCatalogSuggestions = useMemo(() => {
    if (!clientId) return catalogItems;
    const specific: CatalogItem[] = [];
    const global: CatalogItem[] = [];
    catalogItems.forEach((it) => {
      if (it.clientId === clientId) {
        specific.push(it);
      } else if (!it.clientId) {
        global.push(it);
      }
    });
    return [...specific, ...global];
  }, [catalogItems, clientId]);

  const handleSelectCatalogItem = (rowId: string, selected: CatalogItem) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === rowId
          ? {
              ...item,
              itemName: selected.name.toUpperCase(),
              price: selected.defaultPrice,
            }
          : item
      )
    );
  };

  const handleItemChange = <K extends keyof InvoiceItem>(
    id: string,
    field: K,
    value: InvoiceItem[K]
  ) => {
    const transformedValue =
      field === "itemName" && typeof value === "string"
        ? (value.toUpperCase() as InvoiceItem[K])
        : value;

    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, [field]: transformedValue } : item
      )
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !clientId) {
      alert("Silakan pilih klien (pengirim) terlebih dahulu.");
      return;
    }

    if (items.some((i) => !i.itemName.trim())) {
      alert("Semua baris barang/jasa wajib memiliki deskripsi.");
      return;
    }

    setLoading(true);

    const normalizedItems = items.map((it) => {
      const trimmedUnit = (it.unit || "").trim();
      return {
        ...it,
        unit: trimmedUnit === "-" ? "" : trimmedUnit,
      };
    });

    const invoiceData = {
      userId: user.uid,
      clientId,
      invoiceNumber,
      date,
      dueDate: dueDate || "",
      customerName,
      customerAddress,
      notes,
      usePpn,
      items: normalizedItems,
      subtotal,
      ppnAmount,
      grandTotal,
      status: initialData?.status || "draft",
    };

    try {
      if (initialData?.id) {
        await updateDoc(doc(db, "invoices", initialData.id), {
          ...invoiceData,
          updatedAt: serverTimestamp(),
        });
      } else {
        await addDoc(collection(db, "invoices"), {
          ...invoiceData,
          createdAt: serverTimestamp(),
        });
      }

      // Optionally auto-save newly typed items into Catalog (non-blocking if rules not set)
      if (autoSaveToCatalog && db) {
        try {
          const existingNames = new Set(
            catalogItems
              .filter((c) => c.clientId === clientId || !c.clientId)
              .map((c) => c.name.trim().toUpperCase())
          );
          const toAdd = new Map<string, number>();

          items.forEach((it) => {
            const cleanName = it.itemName
              .replace(/\s+/g, " ")
              .trim()
              .toUpperCase();
            if (!cleanName || existingNames.has(cleanName) || toAdd.has(cleanName)) {
              return;
            }
            toAdd.set(cleanName, Number(it.price || 0));
          });

          if (toAdd.size > 0) {
            await Promise.all(
              Array.from(toAdd.entries()).map(([name, defaultPrice]) =>
                addDoc(collection(db, "catalog_items"), {
                  userId: user.uid,
                  name,
                  defaultPrice,
                  clientId,
                  createdAt: serverTimestamp(),
                  updatedAt: serverTimestamp(),
                })
              )
            );
          }
        } catch (catalogErr) {
          console.warn("Auto-save catalog skipped:", catalogErr);
        }
      }

      router.push("/dashboard/invoices");
      router.refresh();
    } catch (error) {
      console.error("Error saving invoice", error);
      alert("Gagal menyimpan tagihan. Silakan coba lagi.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "block w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 shadow-2xs transition-colors focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500";

  return (
    <form onSubmit={handleSubmit} className="space-y-6 pb-8">
      {/* Section 1: Invoice & Recipient Info */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800/80 dark:bg-slate-900 sm:p-6">
        <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-4 dark:border-slate-800/80">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-pink-50 text-pink-600 dark:bg-pink-500/15 dark:text-pink-400">
            <FileText className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Informasi Tagihan
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Identitas pengirim, nomor nota, dan penerima tagihan
            </p>
          </div>
        </div>

        {!clientsLoading && clients.length === 0 && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-200">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>
                Anda belum memiliki data klien. Tambahkan minimal satu klien
                sebelum membuat tagihan.
              </span>
            </div>
            <Link
              href="/dashboard/clients"
              className="rounded-lg bg-amber-600 px-3 py-1.5 font-semibold text-white hover:bg-amber-700"
            >
              Ke Menu Klien
            </Link>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Pilih Klien (Pengirim) *
            </label>
            <select
              required
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
              className={inputClass}
            >
              <option value="" disabled>
                -- Pilih Klien --
              </option>
              {clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Nomor Tagihan *
            </label>
            <input
              required
              type="text"
              value={invoiceNumber}
              onChange={(e) => setInvoiceNumber(e.target.value)}
              className={`${inputClass} font-mono`}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Tanggal *
            </label>
            <input
              required
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Jatuh Tempo (Opsional)
              </label>
              {dueDate && (
                <button
                  type="button"
                  onClick={() => setDueDate("")}
                  className="text-[11px] font-semibold text-pink-600 hover:underline dark:text-pink-400"
                >
                  Kosongkan
                </button>
              )}
            </div>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 dark:border-slate-800/80 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Nama Pelanggan (Penerima)
            </label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Contoh: Ibu Rina / Toko Jaya"
              className={inputClass}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Alamat Pelanggan (Opsional)
            </label>
            <textarea
              value={customerAddress}
              onChange={(e) => setCustomerAddress(e.target.value)}
              rows={2}
              placeholder="Alamat penagihan atau pengiriman..."
              className={inputClass}
            />
          </div>
        </div>
      </div>

      {/* Section 2: Line Items */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800/80 dark:bg-slate-900 sm:p-6">
        <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-4 dark:border-slate-800/80">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-pink-50 text-pink-600 dark:bg-pink-500/15 dark:text-pink-400">
            <Calculator className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white">
              Daftar Barang / Jasa
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {items.length} baris item terdaftar
            </p>
          </div>
        </div>

        {/* Mobile Stacked Item Cards */}
        <div className="space-y-4 md:hidden">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 space-y-3 dark:border-slate-800 dark:bg-slate-800/40"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Item #{idx + 1}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => handleDuplicateItem(item.id)}
                    className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-pink-50 hover:text-pink-600 dark:hover:bg-pink-500/10 dark:hover:text-pink-400"
                    title="Duplikat item"
                    aria-label="Duplikat item"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(item.id)}
                    disabled={items.length === 1}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-30 dark:hover:bg-red-500/10"
                    title="Hapus item"
                    aria-label="Hapus item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  Deskripsi Barang *
                </label>
                <CatalogAutocompleteInput
                  value={item.itemName}
                  onChange={(val) => handleItemChange(item.id, "itemName", val)}
                  onSelectSuggestion={(selected) =>
                    handleSelectCatalogItem(item.id, selected)
                  }
                  suggestions={clientCatalogSuggestions}
                  placeholder="NAMA BARANG / JASA"
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                    Qty *
                  </label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={item.qty}
                    onChange={(e) =>
                      handleItemChange(item.id, "qty", Number(e.target.value))
                    }
                    className={`${inputClass} tabular-nums`}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                    Unit (Opsional)
                  </label>
                  <input
                    type="text"
                    list="invoice-item-unit-options"
                    value={item.unit || ""}
                    onChange={(e) =>
                      handleItemChange(item.id, "unit", e.target.value)
                    }
                    placeholder="-"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  Harga Satuan *
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  value={formatThousands(item.price)}
                  onChange={(e) =>
                    handleItemChange(
                      item.id,
                      "price",
                      parseThousands(e.target.value)
                    )
                  }
                  placeholder="0"
                  className={`${inputClass} tabular-nums`}
                />
              </div>

              <div className="flex items-end justify-between gap-3 pt-1">
                <div className="flex-1">
                  <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                    Diskon
                  </label>
                  <div className="flex">
                    <select
                      value={item.discountType}
                      onChange={(e) =>
                        handleItemChange(
                          item.id,
                          "discountType",
                          e.target.value as InvoiceItem["discountType"]
                        )
                      }
                      className="rounded-l-xl border border-r-0 border-slate-200 bg-slate-100 px-2.5 py-2 text-xs font-semibold text-slate-700 focus:border-pink-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                    >
                      <option value="nominal">Rp</option>
                      <option value="percentage">%</option>
                    </select>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={
                        item.discountValue === 0
                          ? ""
                          : item.discountType === "nominal"
                            ? formatThousands(item.discountValue)
                            : String(item.discountValue)
                      }
                      onChange={(e) => {
                        const parsed = parseThousands(e.target.value);
                        handleItemChange(
                          item.id,
                          "discountValue",
                          parsed === "" ? 0 : parsed
                        );
                      }}
                      placeholder="0"
                      className="block w-full rounded-r-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 tabular-nums focus:border-pink-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </div>
                </div>
                <div className="text-right">
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                    Subtotal
                  </span>
                  <span className="text-sm font-bold text-slate-900 tabular-nums dark:text-white">
                    {formatCurrency(calcItemTotal(item))}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200/80 dark:border-slate-800">
                <th className="px-2 pb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Deskripsi Barang
                </th>
                <th className="w-20 px-2 pb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Qty
                </th>
                <th className="w-24 px-2 pb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Unit
                </th>
                <th className="w-36 px-2 pb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Harga
                </th>
                <th className="w-40 px-2 pb-3 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Diskon
                </th>
                <th className="w-32 px-2 pb-3 text-right text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Total
                </th>
                <th className="w-20 px-2 pb-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
              {items.map((item) => (
                <tr key={item.id} className="group">
                  <td className="px-2 py-3">
                    <CatalogAutocompleteInput
                      value={item.itemName}
                      onChange={(val) =>
                        handleItemChange(item.id, "itemName", val)
                      }
                      onSelectSuggestion={(selected) =>
                        handleSelectCatalogItem(item.id, selected)
                      }
                      suggestions={clientCatalogSuggestions}
                      placeholder="NAMA BARANG / JASA"
                      className={inputClass}
                    />
                  </td>
                  <td className="px-2 py-3">
                    <input
                      type="number"
                      required
                      min="1"
                      value={item.qty}
                      onChange={(e) =>
                        handleItemChange(item.id, "qty", Number(e.target.value))
                      }
                      className={`${inputClass} tabular-nums`}
                    />
                  </td>
                  <td className="px-2 py-3">
                    <input
                      type="text"
                      list="invoice-item-unit-options"
                      value={item.unit || ""}
                      onChange={(e) =>
                        handleItemChange(item.id, "unit", e.target.value)
                      }
                      placeholder="-"
                      className={inputClass}
                    />
                  </td>
                  <td className="px-2 py-3">
                    <input
                      type="text"
                      inputMode="numeric"
                      required
                      value={formatThousands(item.price)}
                      onChange={(e) =>
                        handleItemChange(
                          item.id,
                          "price",
                          parseThousands(e.target.value)
                        )
                      }
                      placeholder="0"
                      className={`${inputClass} tabular-nums`}
                    />
                  </td>
                  <td className="px-2 py-3">
                    <div className="flex">
                      <select
                        value={item.discountType}
                        onChange={(e) =>
                          handleItemChange(
                            item.id,
                            "discountType",
                            e.target.value as InvoiceItem["discountType"]
                          )
                        }
                        className="rounded-l-xl border border-r-0 border-slate-200 bg-slate-50 px-2.5 py-2.5 text-xs font-semibold text-slate-700 focus:border-pink-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        <option value="nominal">Rp</option>
                        <option value="percentage">%</option>
                      </select>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={
                          item.discountValue === 0
                            ? ""
                            : item.discountType === "nominal"
                              ? formatThousands(item.discountValue)
                              : String(item.discountValue)
                        }
                        onChange={(e) => {
                          const parsed = parseThousands(e.target.value);
                          handleItemChange(
                            item.id,
                            "discountValue",
                            parsed === "" ? 0 : parsed
                          );
                        }}
                        placeholder="0"
                        className="block w-full rounded-r-xl border border-slate-200 bg-white px-2.5 py-2.5 text-sm text-slate-900 tabular-nums focus:border-pink-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                    </div>
                  </td>
                  <td className="px-2 py-3 text-right text-sm font-semibold text-slate-900 tabular-nums dark:text-white">
                    {formatCurrency(calcItemTotal(item))}
                  </td>
                  <td className="px-2 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => handleDuplicateItem(item.id)}
                        className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-pink-50 hover:text-pink-600 dark:hover:bg-pink-500/10 dark:hover:text-pink-400"
                        title="Duplikat baris"
                        aria-label="Duplikat baris"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(item.id)}
                        disabled={items.length === 1}
                        className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-30 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                        title="Hapus baris"
                        aria-label="Hapus baris"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Centered Add Row Button + Auto-save to Catalog Toggle */}
        <div className="mt-5 flex flex-col items-center gap-3.5 border-t border-slate-100 pt-4 dark:border-slate-800/80">
          <button
            type="button"
            onClick={handleAddItem}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-pink-50 px-5 py-2.5 text-xs font-semibold text-pink-700 ring-1 ring-pink-500/20 transition-colors hover:bg-pink-100 active:scale-[0.98] dark:bg-pink-500/15 dark:text-pink-300 dark:hover:bg-pink-500/25"
          >
            <Plus className="h-4 w-4" />
            Tambah Baris
          </button>

          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl px-2 py-1 text-xs text-slate-600 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200">
            <input
              type="checkbox"
              checked={autoSaveToCatalog}
              onChange={(e) => setAutoSaveToCatalog(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 accent-pink-600 focus:ring-pink-500 dark:border-slate-600"
            />
            <Package className="h-3.5 w-3.5 text-pink-600 dark:text-pink-400" />
            <span>Simpan otomatis barang/jasa baru ke Katalog</span>
          </label>
        </div>
        <datalist id="invoice-item-unit-options">
          {UNIT_SUGGESTIONS.map((u) => (
            <option key={u} value={u} />
          ))}
        </datalist>
      </div>

      {/* Section 3: Notes & Totals */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800/80 dark:bg-slate-900 sm:p-6">
          <div className="mb-3 flex items-center gap-2">
            <StickyNote className="h-4 w-4 text-slate-400" />
            <label className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Catatan / Syarat Pembayaran
            </label>
          </div>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={4}
            className={inputClass}
            placeholder="Nomor rekening, info jatuh tempo, atau ucapan terima kasih..."
          />
        </div>

        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800/80 dark:bg-slate-900 sm:p-6">
          <div className="space-y-3.5 text-sm">
            <div className="flex items-center justify-between text-slate-600 dark:text-slate-400">
              <span>Subtotal</span>
              <span className="font-semibold text-slate-900 tabular-nums dark:text-white">
                {formatCurrency(subtotal)}
              </span>
            </div>

            <div className="flex items-center justify-between border-y border-slate-100 py-3 dark:border-slate-800/80">
              <label className="flex cursor-pointer items-center gap-3 select-none">
                <button
                  type="button"
                  role="switch"
                  aria-checked={usePpn}
                  onClick={() => setUsePpn((v: boolean) => !v)}
                  className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-pink-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900 ${
                    usePpn ? "bg-pink-600" : "bg-slate-200 dark:bg-slate-700"
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform ${
                      usePpn ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
                <span className="font-medium text-slate-700 dark:text-slate-200">
                  PPN (11%)
                </span>
              </label>
              <span className="font-medium text-slate-600 tabular-nums dark:text-slate-300">
                {formatCurrency(ppnAmount)}
              </span>
            </div>

            <div className="flex items-baseline justify-between pt-1">
              <span className="text-base font-bold text-slate-900 dark:text-white">
                Total Akhir
              </span>
              <span className="text-2xl font-bold tracking-tight text-pink-600 tabular-nums dark:text-pink-400">
                {formatCurrency(grandTotal)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Form Actions */}
      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-xl border border-slate-200 bg-white px-6 py-2.5 text-sm font-semibold text-slate-700 shadow-2xs transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-pink-600 px-8 py-2.5 text-sm font-semibold text-white shadow-sm shadow-pink-600/25 transition-all hover:bg-pink-700 disabled:opacity-50"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {initialData ? "Perbarui Tagihan" : "Simpan Tagihan"}
        </button>
      </div>
    </form>
  );
}
