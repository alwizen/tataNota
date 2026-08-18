"use client";

import React, { useEffect, useState } from "react";

type Printer = {
  id: string;
  name: string;
  type: "thermal" | "other";
  selected?: boolean;
};

const STORAGE_KEY = 'tataNota_printers';

export default function PrinterMenu({ onChange }: { onChange?: (p: Printer | null) => void }) {
  const [printers, setPrinters] = useState<Printer[]>([]);
  const [scanning, setScanning] = useState(false);
  const [name, setName] = useState('');
  const [type, setType] = useState<Printer['type']>('thermal');

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setPrinters(JSON.parse(raw));
    } catch (e) {
      setPrinters([]);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(printers));
    if (onChange) onChange(printers.find(p => p.selected) || null);
  }, [printers]);

  const removePrinter = (id: string) => setPrinters(prev => prev.filter(p => p.id !== id));
  const selectPrinter = (id: string) => setPrinters(prev => prev.map(p => ({ ...p, selected: p.id === id })));

  const hasBluetooth = typeof (navigator as any).bluetooth !== 'undefined';

  const scanPrinter = async () => {
    if (!hasBluetooth) {
      alert('Browser Anda tidak mendukung pemindaian Bluetooth. Gunakan fitur share atau tambahkan printer secara manual.');
      return;
    }
    try {
      setScanning(true);
      const device = await (navigator as any).bluetooth.requestDevice({ acceptAllDevices: true });
      if (device) {
        const p: Printer = { id: device.id || Date.now().toString(), name: device.name || `Device ${device.id || Date.now()}`, type: 'thermal' };
        setPrinters(prev => {
          const exists = prev.find(x => x.id === p.id);
          if (exists) return prev.map(x => x.id === p.id ? { ...p, selected: true } : { ...x, selected: false });
          return prev.map(x => ({ ...x, selected: false })).concat({ ...p, selected: true });
        });
      }
    } catch (e) {
      console.error('Scan failed', e);
    } finally {
      setScanning(false);
    }
  };

  const addPrinter = (manualName?: string, manualType?: Printer['type']) => {
    const finalName = (manualName || name || '').trim();
    if (!finalName) return;
    const p: Printer = { id: Date.now().toString(), name: finalName, type: manualType || type };
    setPrinters(prev => prev.map(x => ({ ...x, selected: false })).concat({ ...p, selected: true }));
    setName('');
  };

  const selected = printers.find(p => p.selected);

  return (
    <div className="flex items-center gap-3">
      <select
        value={printers.find(p => p.selected)?.id || ''}
        onChange={(e) => selectPrinter(e.target.value)}
        className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 sm:text-sm rounded-lg p-2 shadow-sm"
      >
        <option value="">Pilih Printer (thermal)</option>
        {printers.map(p => (
          <option key={p.id} value={p.id}>{p.name} {p.type === 'thermal' ? '(thermal)' : ''}</option>
        ))}
      </select>

      <div className="flex items-center gap-2">
        <button type="button" onClick={scanPrinter} disabled={scanning || !hasBluetooth} className="bg-blue-600 text-white px-3 py-1 rounded-lg text-sm disabled:opacity-50">
          {scanning ? 'Memindai...' : 'Pindai Printer'}
        </button>

        {!hasBluetooth && (
          <div className="flex items-center gap-2">
            <input placeholder="Nama printer" value={name} onChange={(e) => setName(e.target.value)} className="px-2 py-1 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-700 text-sm" />
            <select value={type} onChange={(e) => setType(e.target.value as any)} className="px-2 py-1 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-700 text-sm">
              <option value="thermal">Thermal</option>
              <option value="other">Other</option>
            </select>
            <button type="button" onClick={() => addPrinter()} className="bg-green-600 text-white px-3 py-1 rounded-lg text-sm">Tambah</button>
          </div>
        )}
      </div>

      <div className="text-xs text-gray-500">Jika menggunakan iOS, gunakan opsi share atau app pihak ketiga untuk mencetak.</div>
      {selected && (
        <div className="ml-2 flex items-center gap-2">
          <span className="px-2 py-1 bg-green-600 text-white rounded-full text-xs font-medium">{selected.name}</span>
          <button onClick={() => removePrinter(selected.id)} className="text-xs text-red-500 hover:underline">Hapus</button>
        </div>
      )}
    </div>
  );
}
