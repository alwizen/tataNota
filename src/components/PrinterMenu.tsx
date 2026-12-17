"use client";

import React, { useEffect, useState } from "react";
import { Bluetooth, Plus, Trash2, Check, Printer as PrinterIcon } from "lucide-react";
import type { PrinterDevice } from "@/types";

interface NavigatorWithBluetooth extends Navigator {
  bluetooth?: {
    requestDevice: (options: { acceptAllDevices: boolean }) => Promise<{ id?: string; name?: string } | null>;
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

  useEffect(() => {
    setHasBluetooth(
      typeof navigator !== "undefined" &&
        typeof (navigator as NavigatorWithBluetooth).bluetooth !== "undefined"
    );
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

  const removePrinter = (id: string) =>
    setPrinters((prev) => prev.filter((p) => p.id !== id));
  const selectPrinter = (id: string) =>
    setPrinters((prev) => prev.map((p) => ({ ...p, selected: p.id === id })));

  const scanPrinter = async () => {
    if (!hasBluetooth) {
      alert(
        "Browser Anda tidak mendukung pemindaian Bluetooth. Gunakan fitur share atau tambahkan printer secara manual."
      );
      return;
    }
    try {
      setScanning(true);
      const bt = (navigator as NavigatorWithBluetooth).bluetooth;
      const device = bt ? await bt.requestDevice({ acceptAllDevices: true }) : null;
      if (device) {
        const p: PrinterDevice = {
          id: device.id || Date.now().toString(),
          name: device.name || `Device ${device.id || Date.now()}`,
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
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[200px]">
          <PrinterIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <select
            value={selected?.id || ""}
            onChange={(e) => selectPrinter(e.target.value)}
            className="block w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs font-medium text-slate-700 shadow-2xs focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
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
          className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white shadow-2xs transition-colors hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-45"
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
              className="rounded p-0.5 text-emerald-700/70 hover:bg-emerald-100 hover:text-rose-600 dark:text-emerald-300/70 dark:hover:bg-rose-500/20"
              title="Hapus printer tersimpan"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {!hasBluetooth && (
        <div className="flex flex-wrap items-center gap-2">
          <input
            placeholder="Tambah nama printer manual..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="min-w-[180px] flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
          <select
            value={type}
            onChange={(e) => setType(e.target.value as PrinterDevice["type"])}
            className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-700 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="thermal">Thermal</option>
            <option value="other">Lainnya</option>
          </select>
          <button
            type="button"
            onClick={addPrinter}
            className="inline-flex items-center gap-1 rounded-xl bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-teal-700"
          >
            <Plus className="h-3.5 w-3.5" />
            Tambah
          </button>
        </div>
      )}

      <p className="text-[11px] text-slate-500 dark:text-slate-400">
        Tip: Pada iOS/Safari, gunakan tombol <strong>Cetak Thermal Langsung</strong> (Share) atau aplikasi printer pihak ketiga untuk mencetak struk 58mm.
      </p>
    </div>
  );
}
