"use client";

import React, { useEffect, useState } from "react";
import {
  Bluetooth,
  Plus,
  Trash2,
  Check,
  Printer as PrinterIcon,
  Smartphone,
  Unplug,
} from "lucide-react";
import type { PrinterDevice } from "@/types";
import {
  clearCachedBluetoothPrinter,
  isIOSDevice,
  supportsWebBluetooth,
} from "@/lib/thermalPrint";

interface NavigatorWithBluetooth extends Navigator {
  bluetooth?: {
    requestDevice: (options: {
      acceptAllDevices: boolean;
      optionalServices?: string[];
    }) => Promise<{ id?: string; name?: string } | null>;
  };
}

const STORAGE_KEY = "tataNota_printers";

export default function PrinterMenu({
  onChange,
}: {
  onChange?: (p: PrinterDevice | null) => void;
}) {
  const [printers, setPrinters] = useState<PrinterDevice[]>([]);
  const [scanning, setScanning] = useState(false);
  const [name, setName] = useState("");
  const [type, setType] = useState<PrinterDevice["type"]>("thermal");
  const [hasBluetooth, setHasBluetooth] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    setHasBluetooth(supportsWebBluetooth());
    setIsIOS(isIOSDevice());
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setPrinters(JSON.parse(raw));
    } catch {
      setPrinters([]);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(printers));
    } catch {
      // ignore storage quota errors
    }
    if (onChange) onChange(printers.find((p) => p.selected) || null);
  }, [printers, onChange]);

  const removePrinter = (id: string) => {
    clearCachedBluetoothPrinter();
    setPrinters((prev) => prev.filter((p) => p.id !== id));
  };
  const selectPrinter = (id: string) =>
    setPrinters((prev) => prev.map((p) => ({ ...p, selected: p.id === id })));

  const scanPrinter = async () => {
    if (!hasBluetooth) {
      alert(
        "Browser ini belum mendukung Web Bluetooth. Di iOS, klik tombol 'Thermal Langsung' untuk mencetak langsung via Share App Printer atau AirPrint 57mm/80mm, atau buka TataNota lewat browser Bluefy untuk cetak Bluetooth langsung."
      );
      return;
    }
    try {
      setScanning(true);
      const bt = (navigator as NavigatorWithBluetooth).bluetooth;
      const device = bt
        ? await bt.requestDevice({
            acceptAllDevices: true,
            optionalServices: [
              "000018f0-0000-1000-8000-00805f9b34fb",
              "0000ff00-0000-1000-8000-00805f9b34fb",
              "49535343-fe7d-4ae5-8fa9-9fafd205e455",
              "e7810a71-73ae-499d-8c15-faa9aef0c3f2",
            ],
          })
        : null;
      if (device) {
        const p: PrinterDevice = {
          id: device.id || Date.now().toString(),
          name: device.name || `Printer ${device.id || Date.now()}`,
          type: "thermal",
        };
        setPrinters((prev) => {
          const exists = prev.find((x) => x.id === p.id);
          if (exists) {
            return prev.map((x) =>
              x.id === p.id ? { ...p, selected: true } : { ...x, selected: false }
            );
          }
          return prev
            .map((x) => ({ ...x, selected: false }))
            .concat({ ...p, selected: true });
        });
      }
    } catch (e) {
      console.error("Scan failed", e);
    } finally {
      setScanning(false);
    }
  };

  const addPrinter = () => {
    const finalName = name.trim();
    if (!finalName) return;
    const p: PrinterDevice = {
      id: Date.now().toString(),
      name: finalName,
      type,
    };
    setPrinters((prev) =>
      prev
        .map((x) => ({ ...x, selected: false }))
        .concat({ ...p, selected: true })
    );
    setName("");
  };

  const selected = printers.find((p) => p.selected);

  return (
    <div className="space-y-3">
      {/* Platform Capability Banner */}
      {isIOS && !hasBluetooth ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-pink-200/80 bg-pink-50/80 p-3 text-xs text-pink-900 dark:border-pink-500/25 dark:bg-pink-950/30 dark:text-pink-200">
          <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-pink-600 dark:text-pink-400" />
          <div className="space-y-1">
            <p className="font-semibold">Mode Cetak Langsung iOS (Tanpa Download TXT)</p>
            <p className="text-[11px] leading-relaxed text-pink-800/90 dark:text-pink-300/85">
              Safari iOS membatasi akses Web Bluetooth langsung. Klik tombol{" "}
              <strong>Thermal Langsung</strong> untuk langsung mengirim ke{" "}
              <strong>App Printer Thermal</strong> lewat Share iOS atau mencetak
              lewat <strong>AirPrint 57mm / 80mm</strong>. Jika ingin cetak Bluetooth
              ESC/POS langsung dalam 1 klik di iOS, buka TataNota menggunakan
              browser gratis <strong>Bluefy</strong> di App Store.
            </p>
          </div>
        </div>
      ) : hasBluetooth ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/70 px-3 py-2 text-xs text-emerald-800 dark:border-emerald-500/25 dark:bg-emerald-950/30 dark:text-emerald-200">
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Bluetooth className="h-3.5 w-3.5" />
            Web Bluetooth ESC/POS aktif — siap cetak langsung ke printer thermal
            57mm &amp; 80mm.
          </span>
          <button
            type="button"
            onClick={() => {
              clearCachedBluetoothPrinter();
              alert("Koneksi printer Bluetooth direset. Anda dapat memilih printer lain saat mencetak.");
            }}
            className="inline-flex items-center gap-1 rounded-lg bg-white/80 px-2 py-1 text-[11px] font-semibold text-emerald-700 hover:bg-white dark:bg-slate-900/60 dark:text-emerald-300"
          >
            <Unplug className="h-3 w-3" />
            Ganti Printer
          </button>
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative min-w-[200px] flex-1">
          <PrinterIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <select
            value={selected?.id || ""}
            onChange={(e) => selectPrinter(e.target.value)}
            className="block w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs font-medium text-slate-700 shadow-2xs focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="">Pilih Printer Thermal Tersimpan</option>
            {printers.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} {p.type === "thermal" ? "(Thermal)" : "(Lainnya)"}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={scanPrinter}
          disabled={scanning || !hasBluetooth}
          className="inline-flex items-center gap-1.5 rounded-xl bg-pink-600 px-3.5 py-2 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-pink-700 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <Bluetooth className="h-3.5 w-3.5" />
          {scanning ? "Memindai..." : "Pindai Bluetooth"}
        </button>

        {selected && (
          <div className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/15 dark:text-emerald-300">
            <Check className="h-3.5 w-3.5" />
            <span className="max-w-[140px] truncate">{selected.name}</span>
            <button
              type="button"
              onClick={() => removePrinter(selected.id)}
              className="rounded p-0.5 text-emerald-700/70 hover:bg-emerald-100 hover:text-red-600 dark:text-emerald-300/70 dark:hover:bg-red-500/20"
              title="Hapus printer tersimpan"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {!hasBluetooth && !isIOS && (
        <div className="flex flex-wrap items-center gap-2">
          <input
            placeholder="Tambah nama printer manual..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="min-w-[180px] flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:border-pink-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
          <select
            value={type}
            onChange={(e) => setType(e.target.value as PrinterDevice["type"])}
            className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-pink-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="thermal">Thermal</option>
            <option value="other">Lainnya</option>
          </select>
          <button
            type="button"
            onClick={addPrinter}
            className="inline-flex items-center gap-1 rounded-xl bg-pink-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-pink-700"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah
          </button>
        </div>
      )}
    </div>
  );
}
