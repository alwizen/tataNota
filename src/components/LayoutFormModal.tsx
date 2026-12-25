"use client";

import { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/context/AuthContext";
import { db } from "@/lib/firebase";
import {
  collection,
  addDoc,
  updateDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";
import {
  X,
  Loader2,
  GripVertical,
  Eye,
  EyeOff,
  Trash2,
  ChevronUp,
  ChevronDown,
  ChevronRight,
  Plus,
  Sparkles,
  Palette,
  Type,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  CheckCircle2,
  Clock,
  FileText,
  Receipt,
  Wand2,
} from "lucide-react";
import type {
  LayoutFormatType,
  LayoutTemplateDoc,
  TemplateBlock,
  TemplateBlockType,
  VisualTemplateConfig,
} from "@/types";
import type { NotaColorTheme } from "@/lib/templateBuilder";
import {
  BLOCK_CATALOG,
  FRIENDLY_TOKENS,
  NOTA_COLOR_THEMES,
  SAMPLE_CLIENT,
  SAMPLE_INVOICE,
  compileVisualTemplate,
  createBlock,
  getPresetConfig,
} from "@/lib/templateBuilder";
import { PrintTemplate } from "@/components/PrintTemplate";

export interface InitialTemplateDraft {
  name: string;
  type: LayoutFormatType;
  visualConfig: VisualTemplateConfig;
}

interface LayoutFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  layoutToEdit?: LayoutTemplateDoc | null;
  initialTemplate?: InitialTemplateDraft | null;
  onSuccess: () => void;
}

export function LayoutFormModal({
  isOpen,
  onClose,
  layoutToEdit,
  initialTemplate,
  onSuccess,
}: LayoutFormModalProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState("");
  const [formatType, setFormatType] = useState<LayoutFormatType>(
    "A4_half_page"
  );
  const [config, setConfig] = useState<VisualTemplateConfig>(() =>
    getPresetConfig("a4_modern")
  );
  const [expandedBlockId, setExpandedBlockId] = useState<string | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverId, setDragOverId] = useState<string | null>(null);
  const [mobileTab, setMobileTab] = useState<"editor" | "preview">("editor");
  const [previewPaid, setPreviewPaid] = useState(true);
  const [isLegacyNotice, setIsLegacyNotice] = useState(false);
  const [isThemeOpen, setIsThemeOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    if (layoutToEdit) {
      setName(layoutToEdit.name || "");
      const docType = layoutToEdit.type || "A4_half_page";
      setFormatType(docType);
      if (layoutToEdit.visualConfig?.blocks?.length) {
        setConfig(layoutToEdit.visualConfig);
        setIsLegacyNotice(false);
        setExpandedBlockId(layoutToEdit.visualConfig.blocks[0]?.id || null);
      } else {
        // Older HTML-only template: load matching visual preset so user can upgrade cleanly
        const preset =
          docType === "thermal_58mm" || docType === "thermal_80mm"
            ? getPresetConfig("thermal_compact")
            : getPresetConfig("a4_modern");
        setConfig(preset);
        setIsLegacyNotice(true);
        setExpandedBlockId(preset.blocks[0]?.id || null);
      }
    } else if (initialTemplate) {
      setName(initialTemplate.name);
      setFormatType(initialTemplate.type);
      setConfig(initialTemplate.visualConfig);
      setIsLegacyNotice(false);
      setExpandedBlockId(initialTemplate.visualConfig.blocks[0]?.id || null);
    } else {
      setName("");
      setFormatType("A4_half_page");
      const fresh = getPresetConfig("a4_modern");
      setConfig(fresh);
      setIsLegacyNotice(false);
      setExpandedBlockId(fresh.blocks[2]?.id || fresh.blocks[0]?.id || null);
    }
    setMobileTab("editor");
  }, [layoutToEdit, initialTemplate, isOpen]);

  const compiled = useMemo(
    () => compileVisualTemplate(config, formatType),
    [config, formatType]
  );

  const previewLayout = useMemo<LayoutTemplateDoc>(
    () => ({
      id: "preview",
      name: name || "Pratinjau Template",
      type: formatType,
      templateHtml: compiled.templateHtml,
      templateCss: compiled.templateCss,
      visualConfig: config,
    }),
    [name, formatType, compiled, config]
  );

  const previewInvoice = useMemo(
    () => ({
      ...SAMPLE_INVOICE,
      status: previewPaid ? ("paid" as const) : ("draft" as const),
    }),
    [previewPaid]
  );

  if (!isOpen) return null;

  const isThermalFormat =
    formatType === "thermal_58mm" || formatType === "thermal_80mm";

  const handleFormatChange = (nextType: LayoutFormatType) => {
    const wasThermal =
      formatType === "thermal_58mm" || formatType === "thermal_80mm";
    const willBeThermal =
      nextType === "thermal_58mm" || nextType === "thermal_80mm";
    setFormatType(nextType);
    if (!layoutToEdit && wasThermal !== willBeThermal) {
      const preset = willBeThermal
        ? getPresetConfig("thermal_compact")
        : getPresetConfig("a4_modern");
      setConfig(preset);
      setExpandedBlockId(preset.blocks[0]?.id || null);
    }
  };

  const applyPreset = (
    presetKey: "a4_modern" | "a4_receipt" | "thermal_compact",
    targetFormat?: LayoutFormatType
  ) => {
    const nextConfig = getPresetConfig(presetKey);
    setConfig(nextConfig);
    setFormatType(
      targetFormat ??
      (presetKey === "thermal_compact" ? "thermal_58mm" : "A4_half_page")
    );
    setExpandedBlockId(nextConfig.blocks[0]?.id || null);
  };

  const applyColorTheme = (theme: NotaColorTheme) => {
    setConfig((prev) => ({
      ...prev,
      themeId: theme.id,
      accentColor: theme.accentColor,
      colors: { ...theme.colors },
      logoGrayscale: theme.logoGrayscale,
      blocks: prev.blocks.map((b) =>
        b.type === "items"
          ? { ...b, tableStyle: theme.tableStyle }
          : b.type === "meta"
            ? { ...b, metaStyle: theme.metaStyle }
            : b
      ),
    }));
  };

  const updateBlock = (id: string, patch: Partial<TemplateBlock>) => {
    setConfig((prev) => ({
      ...prev,
      blocks: prev.blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)),
    }));
  };

  const toggleBlockVisibility = (id: string) => {
    setConfig((prev) => ({
      ...prev,
      blocks: prev.blocks.map((b) =>
        b.id === id ? { ...b, visible: !b.visible } : b
      ),
    }));
  };

  const removeBlock = (id: string) => {
    setConfig((prev) => ({
      ...prev,
      blocks: prev.blocks.filter((b) => b.id !== id),
    }));
    if (expandedBlockId === id) {
      setExpandedBlockId(null);
    }
  };

  const addBlock = (type: TemplateBlockType) => {
    const newBlock = createBlock(type);
    setConfig((prev) => ({
      ...prev,
      blocks: [...prev.blocks, newBlock],
    }));
    setExpandedBlockId(newBlock.id);
  };

  const moveBlockByIndex = (fromIndex: number, toIndex: number) => {
    if (
      fromIndex === toIndex ||
      toIndex < 0 ||
      toIndex >= config.blocks.length
    ) {
      return;
    }
    setConfig((prev) => {
      const next = [...prev.blocks];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      return { ...prev, blocks: next };
    });
  };

  const handleDragStart = (id: string) => {
    setDraggedId(id);
  };

  const handleDragOver = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (draggedId && draggedId !== targetId) {
      setDragOverId(targetId);
    }
  };

  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!draggedId || draggedId === targetId) {
      setDraggedId(null);
      setDragOverId(null);
      return;
    }
    const fromIndex = config.blocks.findIndex((b) => b.id === draggedId);
    const toIndex = config.blocks.findIndex((b) => b.id === targetId);
    if (fromIndex !== -1 && toIndex !== -1) {
      moveBlockByIndex(fromIndex, toIndex);
    }
    setDraggedId(null);
    setDragOverId(null);
  };

  const handleDragEnd = () => {
    setDraggedId(null);
    setDragOverId(null);
  };

  const appendToken = (
    blockId: string,
    field: "body" | "heading" | "extraNote",
    currentValue: string | undefined,
    token: string
  ) => {
    const base = currentValue || "";
    const sep = base && !base.endsWith(" ") && !base.endsWith("\n") ? " " : "";
    updateBlock(blockId, { [field]: `${base}${sep}${token}` });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!name.trim()) {
      alert("Nama template wajib diisi.");
      return;
    }

    setLoading(true);
    const { templateHtml, templateCss } = compileVisualTemplate(
      config,
      formatType
    );

    const data = {
      name: name.trim(),
      type: formatType,
      visualConfig: config,
      templateHtml,
      templateCss,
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

  const existingTypes = new Set(config.blocks.map((b) => b.type));
  const addableCoreTypes = (
    Object.keys(BLOCK_CATALOG) as TemplateBlockType[]
  ).filter((t) => !BLOCK_CATALOG[t].repeatable && !existingTypes.has(t));

  const getBlockSummary = (block: TemplateBlock): string => {
    switch (block.type) {
      case "title":
        return block.heading || "NOTA TAGIHAN";
      case "header":
        return block.tagline || "Logo, nama & alamat usaha";
      case "meta":
        return `${block.invoiceNoLabel || "No."} · ${block.dateLabel || "Tanggal"}`;
      case "items":
        return `${block.colDesc || "Deskripsi"} · ${block.colTotal || "Total"}`;
      case "totals":
        return block.grandTotalLabel || "Total Akhir";
      case "paid_stamp":
        return block.stampStyle === "notice"
          ? "Teks status di bawah catatan"
          : `Stempel "${block.stampText || "LUNAS"}"`;
      case "notes":
        return block.notesLabel || "Catatan";
      case "custom_text":
        return block.heading || block.body?.slice(0, 32) || "Teks kustom";
      case "signature":
        return `${block.leftSignLabel || "Penerima"} & ${block.rightSignLabel || "Hormat Kami"}`;
      case "divider":
        return block.dividerStyle === "dashed"
          ? "Garis putus-putus"
          : block.dividerStyle === "dotted"
            ? "Garis titik-titik"
            : "Garis lurus";
      case "footer":
        return block.body?.slice(0, 36) || "Ucapan penutup";
    }
  };

  const inputClass =
    "block w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder-slate-400 transition-colors focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:placeholder-slate-500";

  const renderAlignButtons = (
    value: "left" | "center" | "right" | "justify" | undefined,
    onChange: (next: "left" | "center" | "right" | "justify") => void,
    options: ("left" | "center" | "right" | "justify")[] = [
      "left",
      "center",
      "right",
    ]
  ) => (
    <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-800">
      {options.includes("left") && (
        <button
          type="button"
          onClick={() => onChange("left")}
          className={`rounded-md p-1.5 transition-colors ${(value || "left") === "left"
              ? "bg-white text-pink-600 shadow-2xs dark:bg-slate-900 dark:text-pink-400"
              : "text-slate-400 hover:text-slate-700"
            }`}
          title="Rata Kiri"
        >
          <AlignLeft className="h-3.5 w-3.5" />
        </button>
      )}
      {options.includes("center") && (
        <button
          type="button"
          onClick={() => onChange("center")}
          className={`rounded-md p-1.5 transition-colors ${value === "center"
              ? "bg-white text-pink-600 shadow-2xs dark:bg-slate-900 dark:text-pink-400"
              : "text-slate-400 hover:text-slate-700"
            }`}
          title="Rata Tengah"
        >
          <AlignCenter className="h-3.5 w-3.5" />
        </button>
      )}
      {options.includes("right") && (
        <button
          type="button"
          onClick={() => onChange("right")}
          className={`rounded-md p-1.5 transition-colors ${value === "right"
              ? "bg-white text-pink-600 shadow-2xs dark:bg-slate-900 dark:text-pink-400"
              : "text-slate-400 hover:text-slate-700"
            }`}
          title="Rata Kanan"
        >
          <AlignRight className="h-3.5 w-3.5" />
        </button>
      )}
      {options.includes("justify") && (
        <button
          type="button"
          onClick={() => onChange("justify")}
          className={`rounded-md p-1.5 transition-colors ${value === "justify"
              ? "bg-white text-pink-600 shadow-2xs dark:bg-slate-900 dark:text-pink-400"
              : "text-slate-400 hover:text-slate-700"
            }`}
          title="Rata Kanan Kiri"
        >
          <AlignJustify className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );

  const renderBlockFields = (block: TemplateBlock) => {
    switch (block.type) {
      case "header":
        return (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-3 text-xs text-slate-700 dark:text-slate-300">
                <label className="inline-flex cursor-pointer items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={block.showLogo !== false}
                    onChange={(e) =>
                      updateBlock(block.id, { showLogo: e.target.checked })
                    }
                    className="rounded border-slate-300 text-pink-600 focus:ring-pink-500"
                  />
                  Tampilkan Logo
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={block.showName !== false}
                    onChange={(e) =>
                      updateBlock(block.id, { showName: e.target.checked })
                    }
                    className="rounded border-slate-300 text-pink-600 focus:ring-pink-500"
                  />
                  Nama Usaha
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={block.showAddress !== false}
                    onChange={(e) =>
                      updateBlock(block.id, { showAddress: e.target.checked })
                    }
                    className="rounded border-slate-300 text-pink-600 focus:ring-pink-500"
                  />
                  Alamat
                </label>
                <label className="inline-flex cursor-pointer items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={block.showContact !== false}
                    onChange={(e) =>
                      updateBlock(block.id, { showContact: e.target.checked })
                    }
                    className="rounded border-slate-300 text-pink-600 focus:ring-pink-500"
                  />
                  Kontak
                </label>
              </div>
              {formatType === "A4_half_page" &&
                renderAlignButtons(
                  block.align,
                  (align) => updateBlock(block.id, { align }),
                  ["left", "center", "justify"]
                )}
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                Slogan / Subjudul Usaha (Opsional)
              </label>
              <input
                type="text"
                value={block.tagline || ""}
                onChange={(e) =>
                  updateBlock(block.id, { tagline: e.target.value })
                }
                placeholder="Contoh: Melayani dengan Cepat & Amanah"
                className={inputClass}
              />
            </div>
          </div>
        );

      case "title":
        return (
          <div className="space-y-3">
            <div className="flex items-end gap-2">
              <div className="flex-1">
                <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  Teks Judul Dokumen
                </label>
                <input
                  type="text"
                  value={block.heading || ""}
                  onChange={(e) =>
                    updateBlock(block.id, { heading: e.target.value })
                  }
                  placeholder="NOTA PENJUALAN / INVOICE / KWITANSI"
                  className={inputClass}
                />
              </div>
              {renderAlignButtons(block.align, (align) =>
                updateBlock(block.id, { align })
              )}
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                Keterangan Tambahan di Bawah Judul (Opsional)
              </label>
              <input
                type="text"
                value={block.subheading || ""}
                onChange={(e) =>
                  updateBlock(block.id, { subheading: e.target.value })
                }
                placeholder="Contoh: Bukti transaksi resmi"
                className={inputClass}
              />
            </div>
          </div>
        );

      case "meta":
        return (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                Label Nomor
              </label>
              <input
                type="text"
                value={block.invoiceNoLabel || ""}
                onChange={(e) =>
                  updateBlock(block.id, { invoiceNoLabel: e.target.value })
                }
                placeholder="No. Tagihan"
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                Label Tanggal
              </label>
              <input
                type="text"
                value={block.dateLabel || ""}
                onChange={(e) =>
                  updateBlock(block.id, { dateLabel: e.target.value })
                }
                placeholder="Tanggal"
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                Label Jatuh Tempo
              </label>
              <input
                type="text"
                value={block.dueDateLabel || ""}
                onChange={(e) =>
                  updateBlock(block.id, { dueDateLabel: e.target.value })
                }
                placeholder="Jatuh Tempo"
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                Label Penerima
              </label>
              <input
                type="text"
                value={block.customerLabel || ""}
                onChange={(e) =>
                  updateBlock(block.id, { customerLabel: e.target.value })
                }
                placeholder="Kepada"
                className={inputClass}
              />
            </div>
            {!isThermalFormat && (
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  Gaya Kartu Penerima
                </label>
                <select
                  value={block.metaStyle || "tinted"}
                  onChange={(e) =>
                    updateBlock(block.id, {
                      metaStyle: e.target.value as "tinted" | "plain",
                    })
                  }
                  className={inputClass}
                >
                  <option value="tinted">Dengan Latar Warna</option>
                  <option value="plain">Tanpa Latar (Putih)</option>
                </select>
              </div>
            )}
          </div>
        );

      case "items":
        return isThermalFormat ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Pada format Thermal {formatType === "thermal_80mm" ? "80mm" : "57mm"},
            daftar barang otomatis tampil ringkas (nama barang di atas, qty ×
            harga dan subtotal di bawah).
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                Kolom Barang
              </label>
              <input
                type="text"
                value={block.colDesc || ""}
                onChange={(e) =>
                  updateBlock(block.id, { colDesc: e.target.value })
                }
                placeholder="Deskripsi"
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                Kolom Qty
              </label>
              <input
                type="text"
                value={block.colQty || ""}
                onChange={(e) =>
                  updateBlock(block.id, { colQty: e.target.value })
                }
                placeholder="Qty"
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                Kolom Harga
              </label>
              <input
                type="text"
                value={block.colPrice || ""}
                onChange={(e) =>
                  updateBlock(block.id, { colPrice: e.target.value })
                }
                placeholder="Harga"
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                Kolom Total
              </label>
              <input
                type="text"
                value={block.colTotal || ""}
                onChange={(e) =>
                  updateBlock(block.id, { colTotal: e.target.value })
                }
                placeholder="Total"
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                Gaya Tabel
              </label>
              <select
                value={block.tableStyle || "colored"}
                onChange={(e) =>
                  updateBlock(block.id, {
                    tableStyle: e.target.value as "colored" | "monochrome",
                  })
                }
                className={inputClass}
              >
                <option value="colored">Berwarna</option>
                <option value="monochrome">Hitam Putih</option>
              </select>
            </div>
          </div>
        );

      case "totals":
        return (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                Label Subtotal
              </label>
              <input
                type="text"
                value={block.subtotalLabel || ""}
                onChange={(e) =>
                  updateBlock(block.id, { subtotalLabel: e.target.value })
                }
                placeholder="Subtotal"
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                Label Pajak / PPN
              </label>
              <input
                type="text"
                value={block.ppnLabel || ""}
                onChange={(e) =>
                  updateBlock(block.id, { ppnLabel: e.target.value })
                }
                placeholder="PPN (11%)"
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                Label Total Akhir
              </label>
              <input
                type="text"
                value={block.grandTotalLabel || ""}
                onChange={(e) =>
                  updateBlock(block.id, { grandTotalLabel: e.target.value })
                }
                placeholder="Total Akhir"
                className={inputClass}
              />
            </div>
          </div>
        );

      case "paid_stamp":
        return (
          <div className="space-y-2.5">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  Kata Stempel Saat Lunas
                </label>
                <input
                  type="text"
                  value={block.stampText || ""}
                  onChange={(e) =>
                    updateBlock(block.id, { stampText: e.target.value })
                  }
                  placeholder="LUNAS"
                  className={inputClass}
                />
              </div>
              {formatType === "A4_half_page" && (
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                    Tampilan Status Lunas
                  </label>
                  <select
                    value={block.stampStyle || "watermark"}
                    onChange={(e) => {
                      const stampStyle = e.target.value as
                        | "watermark"
                        | "badge"
                        | "notice";
                      updateBlock(block.id, {
                        stampStyle,
                        paidNotice:
                          stampStyle === "notice" && !block.paidNotice
                            ? "Invoice has already been paid, no further actions are needed."
                            : block.paidNotice,
                      });
                    }}
                    className={inputClass}
                  >
                    <option value="watermark">Cap Transparan di Tengah</option>
                    <option value="badge">Label Garis Sesuai Posisi Blok</option>
                    <option value="notice">Teks di Bawah Catatan (Center)</option>
                  </select>
                </div>
              )}
            </div>
            {formatType === "A4_half_page" &&
              block.stampStyle === "notice" && (
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                    Teks Status Lunas (Tampil di Bawah Catatan)
                  </label>
                  <textarea
                    rows={2}
                    value={block.paidNotice ?? ""}
                    onChange={(e) =>
                      updateBlock(block.id, { paidNotice: e.target.value })
                    }
                    placeholder="Invoice has already been paid, no further actions are needed."
                    className={inputClass}
                  />
                </div>
              )}
          </div>
        );

      case "notes":
        return (
          <div className="space-y-2.5">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                Judul Bagian Catatan
              </label>
              <input
                type="text"
                value={block.notesLabel || ""}
                onChange={(e) =>
                  updateBlock(block.id, { notesLabel: e.target.value })
                }
                placeholder="Catatan:"
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                Catatan Tambahan Tetap (Opsional)
              </label>
              <textarea
                rows={2}
                value={block.extraNote || ""}
                onChange={(e) =>
                  updateBlock(block.id, { extraNote: e.target.value })
                }
                placeholder="Akan selalu muncul di bawah catatan tagihan..."
                className={inputClass}
              />
            </div>
          </div>
        );

      case "custom_text":
        return (
          <div className="space-y-3">
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                  Judul Blok (Opsional)
                </label>
                <input
                  type="text"
                  value={block.heading || ""}
                  onChange={(e) =>
                    updateBlock(block.id, { heading: e.target.value })
                  }
                  placeholder="Contoh: Info Rekening / Garansi"
                  className={inputClass}
                />
              </div>
              <div className="flex items-end justify-between gap-2">
                <div className="flex-1">
                  <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                    Gaya Kotak
                  </label>
                  <select
                    value={block.boxStyle || "tinted"}
                    onChange={(e) =>
                      updateBlock(block.id, {
                        boxStyle: e.target.value as
                          | "plain"
                          | "tinted"
                          | "accent",
                      })
                    }
                    className={inputClass}
                  >
                    <option value="plain">Polos</option>
                    <option value="tinted">Kotak Lembut</option>
                    <option value="accent">Garis Warna Aksen</option>
                  </select>
                </div>
                {renderAlignButtons(block.align, (align) =>
                  updateBlock(block.id, { align })
                )}
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                Tulis Kata-Kata Anda Sendiri
              </label>
              <textarea
                rows={3}
                value={block.body || ""}
                onChange={(e) =>
                  updateBlock(block.id, { body: e.target.value })
                }
                placeholder="Tulis info transfer, syarat garansi, alamat medsos, atau pesan khusus..."
                className={inputClass}
              />
              <div className="mt-2 flex flex-wrap items-center gap-1.5">
                <span className="text-[10px] font-semibold text-slate-400">
                  Sisipkan otomatis:
                </span>
                {FRIENDLY_TOKENS.map((item) => (
                  <button
                    key={item.token}
                    type="button"
                    onClick={() =>
                      appendToken(block.id, "body", block.body, item.token)
                    }
                    className="rounded-md border border-pink-200 bg-pink-50/80 px-2 py-0.5 text-[10px] font-semibold text-pink-700 transition-colors hover:bg-pink-100 dark:border-pink-500/30 dark:bg-pink-500/15 dark:text-pink-300"
                  >
                    + {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        );

      case "signature":
        return (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                Tanda Tangan Kiri
              </label>
              <input
                type="text"
                value={block.leftSignLabel || ""}
                onChange={(e) =>
                  updateBlock(block.id, { leftSignLabel: e.target.value })
                }
                placeholder="Penerima"
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                Tanda Tangan Kanan
              </label>
              <input
                type="text"
                value={block.rightSignLabel || ""}
                onChange={(e) =>
                  updateBlock(block.id, { rightSignLabel: e.target.value })
                }
                placeholder="Hormat Kami"
                className={inputClass}
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                Nama Penanda Tangan (Opsional)
              </label>
              <input
                type="text"
                value={block.rightSignName || ""}
                onChange={(e) =>
                  updateBlock(block.id, { rightSignName: e.target.value })
                }
                placeholder="Kosongkan = Nama Klien"
                className={inputClass}
              />
            </div>
          </div>
        );

      case "divider":
        return (
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
              Model Garis:
            </span>
            {(
              [
                { id: "solid", label: "Lurus" },
                { id: "dashed", label: "Putus-putus" },
                { id: "dotted", label: "Titik-titik" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => updateBlock(block.id, { dividerStyle: opt.id })}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${(block.dividerStyle || "solid") === opt.id
                    ? "bg-pink-600 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                  }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        );

      case "footer":
        return (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
                Kata-Kata Penutup
              </label>
              {renderAlignButtons(
                block.align || "center",
                (align) => updateBlock(block.id, { align }),
                ["left", "center", "right"]
              )}
            </div>
            <textarea
              rows={2}
              value={block.body || ""}
              onChange={(e) => updateBlock(block.id, { body: e.target.value })}
              placeholder="Terima kasih atas kepercayaan Anda!"
              className={inputClass}
            />
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-semibold text-slate-400">
                Sisipkan otomatis:
              </span>
              {FRIENDLY_TOKENS.slice(0, 3).map((item) => (
                <button
                  key={item.token}
                  type="button"
                  onClick={() =>
                    appendToken(block.id, "body", block.body, item.token)
                  }
                  className="rounded-md border border-pink-200 bg-pink-50/80 px-2 py-0.5 text-[10px] font-semibold text-pink-700 hover:bg-pink-100 dark:border-pink-500/30 dark:bg-pink-500/15 dark:text-pink-300"
                >
                  + {item.label}
                </button>
              ))}
            </div>
          </div>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/65 p-0 backdrop-blur-xs sm:items-center sm:p-4">
      <div className="flex h-[96vh] w-full max-w-6xl flex-col overflow-hidden rounded-t-3xl border border-slate-200/80 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900 sm:h-[92vh] sm:rounded-3xl">
        {/* Top Modal Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5 dark:border-slate-800 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-pink-600 text-white shadow-xs">
              <Wand2 className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white sm:text-lg">
                {layoutToEdit ? "Edit Template Visual" : "Buat Template Visual"}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Susun bagian nota dengan drag &amp; drop dan tulis kata-kata
                Anda sendiri.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Mobile Editor / Preview Switcher */}
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-800 lg:hidden">
              <button
                type="button"
                onClick={() => setMobileTab("editor")}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${mobileTab === "editor"
                    ? "bg-white text-slate-900 shadow-2xs dark:bg-slate-900 dark:text-white"
                    : "text-slate-500 dark:text-slate-400"
                  }`}
              >
                Susun
              </button>
              <button
                type="button"
                onClick={() => setMobileTab("preview")}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${mobileTab === "preview"
                    ? "bg-white text-slate-900 shadow-2xs dark:bg-slate-900 dark:text-white"
                    : "text-slate-500 dark:text-slate-400"
                  }`}
              >
                Pratinjau
              </button>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-300"
              aria-label="Tutup editor"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Main Split Workspace */}
        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col overflow-hidden"
        >
          <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[440px_1fr] xl:grid-cols-[480px_1fr]">
            {/* LEFT PANEL: Visual Builder Controls */}
            <div
              className={`min-h-0 overflow-y-auto border-r border-slate-100 p-5 space-y-5 dark:border-slate-800 custom-scrollbar ${mobileTab === "preview" ? "hidden lg:block" : "block"
                }`}
            >
              {isLegacyNotice && (
                <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs text-amber-800 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-200">
                  Template ini sebelumnya dibuat dengan mode kode lama. Saat
                  disimpan, template akan diperbarui ke format Visual Drag &amp;
                  Drop agar lebih mudah diubah kapan saja.
                </div>
              )}

              {/* Name & Format */}
              <div className="space-y-3">
                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200">
                    Nama Template *
                  </label>
                  <input
                    required
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Contoh: Nota Toko Utama / Struk Kasir"
                    className="block w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder-slate-400 shadow-2xs transition-colors focus:border-pink-500 focus:outline-none focus:ring-2 focus:ring-pink-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold text-slate-700 dark:text-slate-200">
                    Ukuran Kertas
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => handleFormatChange("A4_half_page")}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition-all ${formatType === "A4_half_page"
                          ? "border-pink-500 bg-pink-50 text-pink-700 dark:bg-pink-500/15 dark:text-pink-300"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                        }`}
                    >
                      <FileText className="h-3.5 w-3.5 shrink-0" />
                      A4
                    </button>
                    <button
                      type="button"
                      onClick={() => handleFormatChange("thermal_58mm")}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition-all ${formatType === "thermal_58mm"
                          ? "border-pink-500 bg-pink-50 text-pink-700 dark:bg-pink-500/15 dark:text-pink-300"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                        }`}
                    >
                      <Receipt className="h-3.5 w-3.5 shrink-0" />
                      Thermal 57mm
                    </button>
                    <button
                      type="button"
                      onClick={() => handleFormatChange("thermal_80mm")}
                      className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold transition-all ${formatType === "thermal_80mm"
                          ? "border-pink-500 bg-pink-50 text-pink-700 dark:bg-pink-500/15 dark:text-pink-300"
                          : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                        }`}
                    >
                      <Receipt className="h-3.5 w-3.5 shrink-0" />
                      Thermal 80mm
                    </button>
                  </div>
                </div>

                {/* Quick Presets */}
                <div>
                  <span className="mb-1.5 flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    <Sparkles className="h-3 w-3 text-pink-500" />
                    Mulai cepat dari contoh siap pakai:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => applyPreset("a4_modern")}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-pink-300 hover:bg-pink-50 hover:text-pink-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    >
                      Nota Profesional A4
                    </button>
                    <button
                      type="button"
                      onClick={() => applyPreset("a4_receipt")}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-pink-300 hover:bg-pink-50 hover:text-pink-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    >
                      Kwitansi Resmi A4
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        applyPreset("thermal_compact", "thermal_58mm")
                      }
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-pink-300 hover:bg-pink-50 hover:text-pink-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    >
                      Struk Kasir 57mm
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        applyPreset("thermal_compact", "thermal_80mm")
                      }
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-pink-300 hover:bg-pink-50 hover:text-pink-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    >
                      Struk Kasir 80mm
                    </button>
                  </div>
                </div>
              </div>

              {/* Global Style Card */}
              <div className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 space-y-3 dark:border-slate-800 dark:bg-slate-800/40">
                <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-200">
                  <Palette className="h-3.5 w-3.5 text-pink-600 dark:text-pink-400" />
                  Warna &amp; Gaya Huruf
                </div>

                {formatType === "A4_half_page" && (
                  <div className="space-y-1.5">
                    <button
                      type="button"
                      onClick={() => setIsThemeOpen((v) => !v)}
                      className="flex w-full items-center justify-between gap-2 rounded-lg py-0.5 text-left"
                    >
                      <span className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        <ChevronRight
                          className={`h-3 w-3 transition-transform ${isThemeOpen ? "rotate-90" : ""}`}
                        />
                        Tema Warna Nota
                      </span>
                      <span className="truncate text-[10px] font-medium text-slate-400 dark:text-slate-500">
                        {NOTA_COLOR_THEMES.find(
                          (t) => t.id === config.themeId
                        )?.name || "Kustom"}
                      </span>
                    </button>
                    {isThemeOpen && (
                    <div className="grid grid-cols-1 gap-1.5">
                      {NOTA_COLOR_THEMES.map((theme) => {
                        const active = config.themeId === theme.id;
                        return (
                          <button
                            key={theme.id}
                            type="button"
                            onClick={() => applyColorTheme(theme)}
                            className={`flex items-center gap-2.5 rounded-xl border px-2.5 py-1.5 text-left transition-colors ${active
                                ? "border-pink-500 bg-pink-50 dark:border-pink-500/50 dark:bg-pink-500/15"
                                : "border-slate-200 bg-white hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-800/70"
                              }`}
                          >
                            <span className="flex shrink-0 gap-0.5">
                              {[
                                theme.colors.headerLine,
                                theme.colors.tableHeader,
                                theme.colors.metaCard,
                                theme.colors.footerLine,
                              ].map((color, i) => (
                                <span
                                  key={i}
                                  className="h-3.5 w-3.5 rounded-full ring-1 ring-black/10"
                                  style={{ backgroundColor: color }}
                                />
                              ))}
                              <span
                                className="h-3.5 w-3.5 rounded-full ring-1 ring-black/10"
                                style={{
                                  backgroundColor: theme.logoGrayscale
                                    ? "#94a3b8"
                                    : theme.accentColor,
                                }}
                                title={
                                  theme.logoGrayscale
                                    ? "Logo hitam putih"
                                    : "Logo berwarna"
                                }
                              />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-xs font-bold text-slate-800 dark:text-slate-100">
                                {theme.name}
                              </span>
                              <span className="block truncate text-[10px] text-slate-400 dark:text-slate-500">
                                {theme.description}
                              </span>
                            </span>
                            {active && (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-pink-600 dark:text-pink-400" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="mb-1 flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      <Type className="h-3 w-3" />
                      Gaya Huruf
                    </label>
                    <select
                      value={config.fontFamily}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          fontFamily: e.target
                            .value as VisualTemplateConfig["fontFamily"],
                        }))
                      }
                      className={inputClass}
                    >
                      <option value="sans">Modern (Sans)</option>
                      <option value="serif">Klasik (Serif)</option>
                      <option value="mono">Struk (Monospace)</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                      Ukuran Teks
                    </label>
                    <select
                      value={config.fontSize}
                      onChange={(e) =>
                        setConfig((prev) => ({
                          ...prev,
                          fontSize: e.target
                            .value as VisualTemplateConfig["fontSize"],
                        }))
                      }
                      className={inputClass}
                    >
                      <option value="sm">Ringkas</option>
                      <option value="md">Normal</option>
                      <option value="lg">Besar</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Draggable Block List */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    Susunan Bagian Nota ({config.blocks.length})
                  </p>
                  <span className="text-[11px] text-slate-400">
                    Seret atau pakai panah ↑↓
                  </span>
                </div>

                <div className="space-y-2">
                  {config.blocks.map((block, index) => {
                    const isExpanded = expandedBlockId === block.id;
                    const isDragged = draggedId === block.id;
                    const isDropTarget = dragOverId === block.id;
                    const meta = BLOCK_CATALOG[block.type];

                    return (
                      <div
                        key={block.id}
                        draggable
                        onDragStart={() => handleDragStart(block.id)}
                        onDragOver={(e) => handleDragOver(e, block.id)}
                        onDrop={(e) => handleDrop(e, block.id)}
                        onDragEnd={handleDragEnd}
                        className={`rounded-2xl border transition-all ${isDropTarget
                            ? "border-pink-500 ring-2 ring-pink-500/25 bg-pink-50/40 dark:bg-pink-500/10"
                            : isExpanded
                              ? "border-pink-300 bg-white shadow-xs dark:border-pink-500/40 dark:bg-slate-900"
                              : "border-slate-200/80 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/80 dark:hover:border-slate-700"
                          } ${isDragged ? "opacity-50" : ""} ${!block.visible ? "opacity-60" : ""
                          }`}
                      >
                        <div className="flex items-center gap-1.5 px-2.5 py-2.5">
                          {/* Drag Grip */}
                          <div
                            className="cursor-grab rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 active:cursor-grabbing dark:hover:bg-slate-800"
                            title="Seret untuk memindahkan urutan"
                          >
                            <GripVertical className="h-4 w-4" />
                          </div>

                          {/* Expandable Title */}
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedBlockId(isExpanded ? null : block.id)
                            }
                            className="flex min-w-0 flex-1 items-center gap-2 text-left"
                          >
                            <ChevronRight
                              className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform ${isExpanded ? "rotate-90 text-pink-600" : ""
                                }`}
                            />
                            <div className="min-w-0">
                              <p className="truncate text-xs font-bold text-slate-800 dark:text-slate-100">
                                {meta.label}
                              </p>
                              <p className="truncate text-[11px] text-slate-400 dark:text-slate-500">
                                {getBlockSummary(block)}
                              </p>
                            </div>
                          </button>

                          {/* Controls: Up / Down / Eye / Delete */}
                          <div className="flex shrink-0 items-center gap-0.5">
                            <button
                              type="button"
                              onClick={() => moveBlockByIndex(index, index - 1)}
                              disabled={index === 0}
                              className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-25 dark:hover:bg-slate-800"
                              title="Pindah ke atas"
                              aria-label="Pindah ke atas"
                            >
                              <ChevronUp className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveBlockByIndex(index, index + 1)}
                              disabled={index === config.blocks.length - 1}
                              className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-25 dark:hover:bg-slate-800"
                              title="Pindah ke bawah"
                              aria-label="Pindah ke bawah"
                            >
                              <ChevronDown className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => toggleBlockVisibility(block.id)}
                              className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-pink-600 dark:hover:bg-slate-800"
                              title={
                                block.visible
                                  ? "Sembunyikan bagian ini"
                                  : "Tampilkan bagian ini"
                              }
                            >
                              {block.visible ? (
                                <Eye className="h-3.5 w-3.5" />
                              ) : (
                                <EyeOff className="h-3.5 w-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => removeBlock(block.id)}
                              className="rounded-md p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10"
                              title="Hapus bagian ini"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="border-t border-slate-100 bg-slate-50/50 px-3.5 py-3 dark:border-slate-800 dark:bg-slate-800/30">
                            {renderBlockFields(block)}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Add New Block Section */}
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 p-3.5 space-y-2.5 dark:border-slate-700 dark:bg-slate-800/30">
                <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  Tambah Bagian Baru
                </p>

                <button
                  type="button"
                  onClick={() => addBlock("custom_text")}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-pink-50 px-3 py-2.5 text-xs font-bold text-pink-700 ring-1 ring-pink-500/25 transition-colors hover:bg-pink-100 dark:bg-pink-500/15 dark:text-pink-300 dark:hover:bg-pink-500/25"
                >
                  <Plus className="h-4 w-4" />
                  Tambah Blok Kata-Kata Sendiri
                </button>

                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => addBlock("divider")}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 hover:border-pink-300 hover:text-pink-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  >
                    <Plus className="h-3 w-3" />
                    Garis Pemisah
                  </button>
                  {addableCoreTypes.map((typeKey) => (
                    <button
                      key={typeKey}
                      type="button"
                      onClick={() => addBlock(typeKey)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-600 hover:border-pink-300 hover:text-pink-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                    >
                      <Plus className="h-3 w-3" />
                      {BLOCK_CATALOG[typeKey].label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* RIGHT PANEL: Live WYSIWYG Preview */}
            <div
              className={`bg-preview-grid flex min-h-0 flex-col overflow-hidden bg-slate-100/80 dark:bg-slate-950/70 ${mobileTab === "editor" ? "hidden lg:flex" : "flex"
                }`}
            >
              <div className="flex items-center justify-between border-b border-slate-200/80 bg-white/80 px-4 py-2.5 backdrop-blur-xs dark:border-slate-800 dark:bg-slate-900/80">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  <span>Pratinjau Langsung</span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                    {formatType === "thermal_80mm"
                      ? "Thermal 80mm"
                      : formatType === "thermal_58mm"
                        ? "Thermal 57mm"
                        : "A4"}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setPreviewPaid((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-colors ${previewPaid
                      ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-500/20 dark:bg-emerald-500/15 dark:text-emerald-300"
                      : "bg-slate-100 text-slate-600 ring-1 ring-slate-500/15 dark:bg-slate-800 dark:text-slate-300"
                    }`}
                >
                  {previewPaid ? (
                    <CheckCircle2 className="h-3 w-3" />
                  ) : (
                    <Clock className="h-3 w-3" />
                  )}
                  Contoh: {previewPaid ? "Lunas" : "Draft"}
                </button>
              </div>

              <div className="flex-1 overflow-auto p-4 sm:p-6 custom-scrollbar">
                <div className="mx-auto flex justify-center">
                  <div
                    className="bg-white shadow-xl shadow-slate-900/15 ring-1 ring-slate-900/5 transition-all"
                    style={{
                      width: "100%",
                      maxWidth:
                        formatType === "thermal_58mm"
                          ? "58mm"
                          : formatType === "thermal_80mm"
                            ? "80mm"
                            : "620px",
                    }}
                  >
                    <PrintTemplate
                      invoice={previewInvoice}
                      client={SAMPLE_CLIENT}
                      layout={previewLayout}
                      mode={formatType}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Modal Footer */}
          <div className="flex items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/80 px-5 py-3.5 dark:border-slate-800 dark:bg-slate-900/90 sm:px-6">
            <p className="hidden text-xs text-slate-500 dark:text-slate-400 sm:block">
              Template ini bisa dipilih sebagai default pada menu{" "}
              <strong>Klien</strong>.
            </p>
            <div className="ml-auto flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-pink-600 px-6 py-2 text-sm font-semibold text-white shadow-sm shadow-pink-600/25 transition-all hover:bg-pink-700 disabled:opacity-50"
              >
                {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                Simpan Template
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
