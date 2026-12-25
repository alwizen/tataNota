import type {
  Client,
  Invoice,
  LayoutFormatType,
  TemplateBlock,
  TemplateBlockType,
  VisualTemplateColors,
  VisualTemplateConfig,
} from "@/types";

export interface NotaColorTheme {
  id: string;
  name: string;
  description: string;
  accentColor: string;
  colors: Required<VisualTemplateColors>;
  tableStyle: "colored" | "monochrome";
  metaStyle: "tinted" | "plain";
  logoGrayscale: boolean;
}

function buildThemeColors(color: string): Required<VisualTemplateColors> {
  return {
    headerLine: color,
    metaCard: color,
    tableHeader: color,
    tableRow: color,
    footerLine: color,
  };
}

export const NOTA_COLOR_THEMES: NotaColorTheme[] = [
  {
    id: "mono-full",
    name: "Hitam Putih Full",
    description: "Seluruh nota & logo hitam putih",
    accentColor: "#0f172a",
    colors: buildThemeColors("#0f172a"),
    tableStyle: "monochrome",
    metaStyle: "plain",
    logoGrayscale: true,
  },
  {
    id: "mono-logo",
    name: "Hitam Putih + Logo",
    description: "Teks & tabel hitam putih, logo tetap berwarna",
    accentColor: "#0f172a",
    colors: buildThemeColors("#0f172a"),
    tableStyle: "monochrome",
    metaStyle: "plain",
    logoGrayscale: false,
  },
  {
    id: "executive",
    name: "Eksekutif Gelap",
    description: "Garis & tabel gelap yang elegan",
    accentColor: "#0f172a",
    colors: buildThemeColors("#0f172a"),
    tableStyle: "colored",
    metaStyle: "tinted",
    logoGrayscale: false,
  },
  {
    id: "blue",
    name: "Profesional Biru",
    description: "Biru bersih untuk kesan tepercaya",
    accentColor: "#0284c7",
    colors: buildThemeColors("#0284c7"),
    tableStyle: "colored",
    metaStyle: "tinted",
    logoGrayscale: false,
  },
  {
    id: "emerald",
    name: "Hijau Segar",
    description: "Hijau tenang dan rapi",
    accentColor: "#059669",
    colors: buildThemeColors("#059669"),
    tableStyle: "colored",
    metaStyle: "tinted",
    logoGrayscale: false,
  },
  {
    id: "pink",
    name: "Pink Lembut",
    description: "Aksen pink ramah dan modern",
    accentColor: "#db2777",
    colors: buildThemeColors("#db2777"),
    tableStyle: "colored",
    metaStyle: "tinted",
    logoGrayscale: false,
  },
  {
    id: "violet",
    name: "Ungu Elegan",
    description: "Ungu mewah dan profesional",
    accentColor: "#7c3aed",
    colors: buildThemeColors("#7c3aed"),
    tableStyle: "colored",
    metaStyle: "tinted",
    logoGrayscale: false,
  },
  {
    id: "red",
    name: "Merah Tegas",
    description: "Merah berani dan menonjol",
    accentColor: "#dc2626",
    colors: buildThemeColors("#dc2626"),
    tableStyle: "colored",
    metaStyle: "tinted",
    logoGrayscale: false,
  },
  {
    id: "amber",
    name: "Oranye Hangat",
    description: "Oranye hangat dan bersemangat",
    accentColor: "#d97706",
    colors: buildThemeColors("#d97706"),
    tableStyle: "colored",
    metaStyle: "tinted",
    logoGrayscale: false,
  },
];

export const BLOCK_CATALOG: Record<
  TemplateBlockType,
  { label: string; description: string; repeatable?: boolean }
> = {
  header: {
    label: "Kop Usaha",
    description: "Logo, nama usaha, alamat, kontak & slogan",
  },
  title: {
    label: "Judul Dokumen",
    description: "Contoh: TAGIHAN, NOTA PENJUALAN, atau KWITANSI",
  },
  meta: {
    label: "Info Nota & Penerima",
    description: "Nomor tagihan, tanggal, dan nama pelanggan",
  },
  items: {
    label: "Daftar Barang / Jasa",
    description: "Tabel rincian barang, qty, harga, dan subtotal",
  },
  totals: {
    label: "Ringkasan Total",
    description: "Subtotal, PPN 11% (jika aktif), dan Total Akhir",
  },
  paid_stamp: {
    label: "Stempel Lunas",
    description: "Tampil otomatis saat status tagihan Lunas",
  },
  notes: {
    label: "Catatan Tagihan",
    description: "Menampilkan catatan dari form tagihan",
  },
  custom_text: {
    label: "Teks / Kata Sendiri",
    description: "Info rekening transfer, garansi, promo, atau pesan bebas",
    repeatable: true,
  },
  signature: {
    label: "Kolom Tanda Tangan",
    description: "Area tanda tangan penerima & pengirim",
  },
  divider: {
    label: "Garis Pemisah",
    description: "Garis pembatas antar bagian nota",
    repeatable: true,
  },
  footer: {
    label: "Pesan Penutup",
    description: "Ucapan terima kasih di bagian bawah nota",
  },
};

export const FRIENDLY_TOKENS = [
  { label: "Nama Usaha", token: "{{clientName}}" },
  { label: "No. Tagihan", token: "{{invoiceNumber}}" },
  { label: "Tanggal", token: "{{dateFormatted}}" },
  { label: "Jatuh Tempo", token: "{{dueDateFormatted}}" },
  { label: "Nama Pelanggan", token: "{{customerName}}" },
  { label: "Total Akhir", token: "{{grandTotal}}" },
];

export const SAMPLE_CLIENT: Client = {
  id: "sample-client",
  name: "CV Maju Karya Bersama",
  address: "Jl. Sudirman No. 48, Bandung",
  phone: "0812-3456-7890",
  email: "halo@majukarya.id",
  logoUrl: "/icons/icon-192x192.png",
};

export const SAMPLE_INVOICE: Invoice = {
  id: "sample-invoice",
  clientId: "sample-client",
  invoiceNumber: "INV-202612-0042",
  date: "2026-12-17",
  dueDate: "2026-12-24",
  customerName: "Bpk. Hendra Wijaya",
  customerAddress: "Jl. Melati Indah No. 12, Jakarta",
  notes: "Mohon lakukan pembayaran maksimal 7 hari kerja.",
  usePpn: true,
  items: [
    {
      id: "1",
      itemName: "JASA DESAIN KEMASAN",
      qty: 1,
      price: 450000,
      discountType: "nominal",
      discountValue: 0,
    },
    {
      id: "2",
      itemName: "CETAK STIKER VINYL A3",
      qty: 5,
      price: 35000,
      discountType: "percentage",
      discountValue: 10,
    },
  ],
  subtotal: 607500,
  ppnAmount: 66825,
  grandTotal: 674325,
  status: "paid",
};

export function createBlock(type: TemplateBlockType): TemplateBlock {
  const id = `${type}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  switch (type) {
    case "header":
      return {
        id,
        type,
        visible: true,
        showLogo: true,
        showName: true,
        showAddress: true,
        showContact: true,
        tagline: "",
        align: "left",
      };
    case "title":
      return {
        id,
        type,
        visible: true,
        heading: "NOTA TAGIHAN",
        subheading: "",
        align: "left",
      };
    case "meta":
      return {
        id,
        type,
        visible: true,
        invoiceNoLabel: "No. Nota",
        dateLabel: "Tanggal",
        dueDateLabel: "Jatuh Tempo",
        customerLabel: "Kepada Yth:",
        metaStyle: "tinted",
      };
    case "items":
      return {
        id,
        type,
        visible: true,
        colDesc: "Deskripsi Barang/Jasa",
        colQty: "Qty",
        colPrice: "Harga",
        colTotal: "Total",
        tableStyle: "colored",
      };
    case "totals":
      return {
        id,
        type,
        visible: true,
        subtotalLabel: "Subtotal",
        ppnLabel: "PPN (11%)",
        grandTotalLabel: "Total Akhir",
      };
    case "paid_stamp":
      return {
        id,
        type,
        visible: true,
        stampText: "LUNAS",
        stampStyle: "watermark",
        paidNotice:
          "Invoice has already been paid, no further actions are needed.",
      };
    case "notes":
      return {
        id,
        type,
        visible: true,
        notesLabel: "Catatan:",
        extraNote: "",
      };
    case "custom_text":
      return {
        id,
        type,
        visible: true,
        heading: "Info Pembayaran",
        body: "Transfer ke BCA 123-456-7890 a.n. Nama Usaha Anda.\nKonfirmasi pembayaran via WhatsApp setelah transfer.",
        align: "left",
        boxStyle: "tinted",
      };
    case "signature":
      return {
        id,
        type,
        visible: true,
        leftSignLabel: "Penerima",
        rightSignLabel: "Hormat Kami",
        rightSignName: "",
      };
    case "divider":
      return {
        id,
        type,
        visible: true,
        dividerStyle: "solid",
      };
    case "footer":
      return {
        id,
        type,
        visible: true,
        body: "Terima kasih atas kepercayaan Anda!",
        align: "center",
      };
  }
}

export function getPresetConfig(
  preset: "a4_modern" | "a4_receipt" | "thermal_compact"
): VisualTemplateConfig {
  if (preset === "thermal_compact") {
    return {
      version: 1,
      accentColor: "#0f172a",
      themeId: "mono-full",
      colors: buildThemeColors("#0f172a"),
      logoGrayscale: true,
      fontFamily: "mono",
      fontSize: "sm",
      blocks: [
        {
          id: "header-1",
          type: "header",
          visible: true,
          showLogo: true,
          showAddress: true,
          showContact: true,
          tagline: "",
          align: "center",
        },
        {
          id: "divider-1",
          type: "divider",
          visible: true,
          dividerStyle: "dashed",
        },
        {
          id: "meta-1",
          type: "meta",
          visible: true,
          invoiceNoLabel: "No",
          dateLabel: "Tgl",
          customerLabel: "Pelanggan",
        },
        {
          id: "divider-2",
          type: "divider",
          visible: true,
          dividerStyle: "dashed",
        },
        {
          id: "items-1",
          type: "items",
          visible: true,
          colDesc: "Item",
          colQty: "Qty",
          colPrice: "Harga",
          colTotal: "Total",
        },
        {
          id: "divider-3",
          type: "divider",
          visible: true,
          dividerStyle: "dashed",
        },
        {
          id: "totals-1",
          type: "totals",
          visible: true,
          subtotalLabel: "Subtotal",
          ppnLabel: "PPN (11%)",
          grandTotalLabel: "Total",
        },
        {
          id: "paid-1",
          type: "paid_stamp",
          visible: true,
          stampText: "*** LUNAS ***",
          stampStyle: "badge",
          paidNotice:
            "Invoice has already been paid, no further actions are needed.",
        },
        {
          id: "notes-1",
          type: "notes",
          visible: true,
          notesLabel: "Catatan:",
          extraNote: "",
        },
        {
          id: "footer-1",
          type: "footer",
          visible: true,
          body: "Terima kasih sudah berbelanja!\nBarang yang sudah dibeli tidak dapat ditukar.",
          align: "center",
        },
      ],
    };
  }

  if (preset === "a4_receipt") {
    return {
      version: 1,
      accentColor: "#ec4899",
      themeId: "pink",
      colors: buildThemeColors("#ec4899"),
      logoGrayscale: false,
      fontFamily: "serif",
      fontSize: "md",
      blocks: [
        {
          id: "header-1",
          type: "header",
          visible: true,
          showLogo: true,
          showAddress: true,
          showContact: true,
          tagline: "Layanan Profesional & Terpercaya",
          align: "center",
        },
        {
          id: "divider-1",
          type: "divider",
          visible: true,
          dividerStyle: "solid",
        },
        {
          id: "title-1",
          type: "title",
          visible: true,
          heading: "KWITANSI PEMBAYARAN",
          subheading: "Bukti pembayaran resmi",
          align: "center",
        },
        {
          id: "meta-1",
          type: "meta",
          visible: true,
          invoiceNoLabel: "No. Kwitansi",
          dateLabel: "Tanggal",
          customerLabel: "Diterima Dari:",
        },
        {
          id: "items-1",
          type: "items",
          visible: true,
          colDesc: "Keterangan",
          colQty: "Jml",
          colPrice: "Harga",
          colTotal: "Jumlah",
        },
        {
          id: "totals-1",
          type: "totals",
          visible: true,
          subtotalLabel: "Subtotal",
          ppnLabel: "PPN (11%)",
          grandTotalLabel: "Total Diterima",
        },
        {
          id: "paid-1",
          type: "paid_stamp",
          visible: true,
          stampText: "LUNAS",
          stampStyle: "watermark",
          paidNotice:
            "Invoice has already been paid, no further actions are needed.",
        },
        {
          id: "signature-1",
          type: "signature",
          visible: true,
          leftSignLabel: "Penyetor",
          rightSignLabel: "Penerima",
          rightSignName: "",
        },
        {
          id: "footer-1",
          type: "footer",
          visible: true,
          body: "Simpan kwitansi ini sebagai bukti pembayaran yang sah.",
          align: "center",
        },
      ],
    };
  }

  // Default: a4_modern (mirrors the executive Standar A4 layout)
  return {
    version: 1,
    accentColor: "#0f172a",
    themeId: "executive",
    colors: buildThemeColors("#0f172a"),
    logoGrayscale: false,
    fontFamily: "sans",
    fontSize: "md",
    blocks: [
      {
        id: "header-1",
        type: "header",
        visible: true,
        showLogo: true,
        showAddress: true,
        showContact: true,
        tagline: "",
        align: "left",
      },
      {
        id: "title-1",
        type: "title",
        visible: true,
        heading: "INVOICE",
        subheading: "",
        align: "left",
      },
      {
        id: "meta-1",
        type: "meta",
        visible: true,
        invoiceNoLabel: "No. Tagihan",
        dateLabel: "Tanggal",
        customerLabel: "Kepada",
      },
      {
        id: "items-1",
        type: "items",
        visible: true,
        colDesc: "Deskripsi",
        colQty: "Qty",
        colPrice: "Harga",
        colTotal: "Jumlah",
      },
      {
        id: "totals-1",
        type: "totals",
        visible: true,
        subtotalLabel: "Subtotal",
        ppnLabel: "PPN (11%)",
        grandTotalLabel: "Total Akhir",
      },
      {
        id: "paid-1",
        type: "paid_stamp",
        visible: true,
        stampText: "LUNAS",
        stampStyle: "watermark",
        paidNotice:
          "Invoice has already been paid, no further actions are needed.",
      },
      {
        id: "notes-1",
        type: "notes",
        visible: true,
        notesLabel: "Catatan / Keterangan",
        extraNote: "",
      },
      {
        id: "footer-1",
        type: "footer",
        visible: true,
        body: "Terima kasih atas kepercayaan Anda.",
        align: "center",
      },
    ],
  };
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatUserText(text?: string): string {
  if (!text) return "";
  return escapeHtml(text).replace(/\n/g, "<br/>");
}

function sanitizeColor(color?: string): string {
  if (color && /^#[0-9a-fA-F]{3,8}$/.test(color)) return color;
  return "#db2777";
}

function hexToRgba(color: string, alpha: number): string {
  let hex = color.replace("#", "");
  if (hex.length === 3) {
    hex = hex
      .split("")
      .map((c) => c + c)
      .join("");
  }
  if (hex.length === 8) hex = hex.slice(0, 6);
  if (hex.length !== 6) return `rgba(219, 39, 119, ${alpha})`;
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function resolveColors(config: VisualTemplateConfig) {
  const accent = sanitizeColor(config.accentColor);
  const pick = (color?: string) =>
    color && /^#[0-9a-fA-F]{3,8}$/.test(color) ? color : accent;
  return {
    headerLine: pick(config.colors?.headerLine),
    metaCard: pick(config.colors?.metaCard),
    tableHeader: pick(config.colors?.tableHeader),
    tableRow: pick(config.colors?.tableRow),
    footerLine: pick(config.colors?.footerLine),
  };
}

export function compileVisualTemplate(
  config: VisualTemplateConfig,
  type: LayoutFormatType
): { templateHtml: string; templateCss: string } {
  const isThermal = type === "thermal_58mm" || type === "thermal_80mm";
  const isThermal80 = type === "thermal_80mm";
  const thermalWidth = isThermal80 ? "80mm" : "58mm";
  const accent = sanitizeColor(config.accentColor);
  const colors = resolveColors(config);
  const isMonoTheme =
    config.themeId === "mono-full" || config.themeId === "mono-logo";
  const stampColor = isMonoTheme ? "#0f172a" : "#10b981";

  const fontStack =
    config.fontFamily === "serif"
      ? "Georgia, 'Times New Roman', serif"
      : config.fontFamily === "mono"
        ? "'Courier New', Courier, monospace"
        : "Inter, 'Segoe UI', Arial, sans-serif";

  const baseFontPx = isThermal
    ? config.fontSize === "lg"
      ? isThermal80
        ? 14
        : 13
      : config.fontSize === "sm"
        ? isThermal80
          ? 12
          : 11
        : isThermal80
          ? 13
          : 12
    : config.fontSize === "lg"
      ? 13.5
      : config.fontSize === "sm"
        ? 10.5
        : 11.5;

  const visibleBlocks = config.blocks.filter((b) => b.visible);

  // Separate watermark stamp so it overlays cleanly centered over the items table
  const watermarkBlock = visibleBlocks.find(
    (b) =>
      b.type === "paid_stamp" &&
      !isThermal &&
      b.stampStyle !== "badge" &&
      b.stampStyle !== "notice"
  );
  const watermarkHtml = watermarkBlock
    ? `{{#if isPaid}}<div class="vb-stamp-watermark">${escapeHtml(
      watermarkBlock.stampText || "LUNAS"
    )}</div>{{/if}}`
    : "";
  // Paid notice renders below the notes block (A4 only)
  const noticeBlock = visibleBlocks.find(
    (b) => b.type === "paid_stamp" && !isThermal && b.stampStyle === "notice"
  );
  const noticeHtml = noticeBlock
    ? `{{#if isPaid}}<div class="vb-paid-notice">${formatUserText(
      noticeBlock.paidNotice ||
      "Invoice has already been paid, no further actions are needed."
    )}</div>{{/if}}`
    : "";
  const hasVisibleItemsBlock = visibleBlocks.some((b) => b.type === "items");

  const renderBlock = (block: TemplateBlock): string => {
    const alignClass =
      block.align === "center"
        ? "vb-center"
        : block.align === "right"
          ? "vb-right"
          : block.align === "justify"
            ? "vb-justify"
            : "vb-left";

    switch (block.type) {
      case "header": {
        const headerAlign = isThermal ? "center" : block.align;
        const headerClass =
          headerAlign === "center"
            ? "vb-header-center"
            : headerAlign === "right"
              ? "vb-header-right"
              : headerAlign === "justify"
                ? "vb-header-justify"
                : "vb-header-row";
        return `
<div class="vb-header ${headerClass}">
  ${block.showLogo !== false
            ? `{{#if logo}}<img src="{{logo}}" class="vb-logo" alt="Logo" />{{/if}}`
            : ""
          }
  <div class="vb-company">
    ${block.showName !== false ? `<h1>{{clientName}}</h1>` : ""}
    ${block.tagline ? `<p class="vb-tagline">${formatUserText(block.tagline)}</p>` : ""}
    ${block.showAddress !== false ? `{{#if clientAddress}}<p class="vb-muted">{{clientAddress}}</p>{{/if}}` : ""}
    ${block.showContact !== false
            ? `{{#if clientContact}}<p class="vb-muted">{{clientContact}}</p>{{/if}}`
            : ""
          }
  </div>
</div>
${!isThermal ? `<div class="vb-accent-bar"></div>` : ""}`;
      }

      case "title":
        return `
<div class="vb-title ${alignClass}">
  <h2>${formatUserText(block.heading || "NOTA TAGIHAN")}</h2>
  ${block.subheading ? `<p class="vb-subtitle">${formatUserText(block.subheading)}</p>` : ""}
</div>`;

      case "meta": {
        const noLabel = escapeHtml(block.invoiceNoLabel || "No. Tagihan");
        const dateLabel = escapeHtml(block.dateLabel || "Tanggal");
        const dueLabel = escapeHtml(block.dueDateLabel || "Jatuh Tempo");
        const custLabel = escapeHtml(block.customerLabel || "Ditagihkan Kepada");
        if (isThermal) {
          return `
<div class="vb-meta-thermal">
  <p><strong>${noLabel}:</strong> {{invoiceNumber}}</p>
  <p><strong>${dateLabel}:</strong> {{date}}</p>
  {{#if dueDate}}<p><strong>${dueLabel}:</strong> {{dueDate}}</p>{{/if}}
  {{#if customerName}}<p><strong>${custLabel}:</strong> {{customerName}}</p>{{/if}}
  {{#if customerAddress}}<p>{{customerAddress}}</p>{{/if}}
</div>`;
        }
        return `
<div class="vb-meta ${block.metaStyle === "plain" ? "vb-meta-plain" : "vb-meta-tinted"}">
  <div class="vb-meta-bill">
    <div class="vb-meta-kicker">${custLabel}</div>
    {{#if customerName}}<div class="vb-meta-customer">{{customerName}}</div>{{/if}}
    {{#if customerAddress}}<div class="vb-muted">{{customerAddress}}</div>{{/if}}
    {{#if noCustomer}}<div class="vb-meta-customer">Pelanggan Umum</div>{{/if}}
  </div>
  <div class="vb-meta-info">
    <table class="vb-meta-table">
      <tr>
        <td class="vb-meta-key">${noLabel}</td>
        <td class="vb-meta-val vb-mono">{{invoiceNumber}}</td>
      </tr>
      <tr>
        <td class="vb-meta-key">${dateLabel}</td>
        <td class="vb-meta-val">{{dateFormatted}}</td>
      </tr>
      {{#if dueDate}}
      <tr>
        <td class="vb-meta-key">${dueLabel}</td>
        <td class="vb-meta-val">{{dueDateFormatted}}</td>
      </tr>
      {{/if}}
    </table>
  </div>
</div>`;
      }

      case "items": {
        if (isThermal) {
          return `
<table class="vb-items-thermal">
  <tbody>
    {{items_html}}
  </tbody>
</table>`;
        }
        return `
<div class="vb-items-wrap">
  <table class="vb-items-table ${block.tableStyle === "monochrome" ? "vb-items-mono" : ""}">
    <thead>
      <tr>
        <th class="col-no text-center">No</th>
        <th>${escapeHtml(block.colDesc || "Deskripsi Barang / Jasa")}</th>
        <th class="col-qty text-center">${escapeHtml(block.colQty || "Qty")}</th>
        <th class="col-price text-right">${escapeHtml(block.colPrice || "Harga Satuan")}</th>
        <th class="col-total text-right">${escapeHtml(block.colTotal || "Jumlah")}</th>
      </tr>
    </thead>
    <tbody>
      {{items_html_numbered}}
    </tbody>
  </table>
  ${watermarkHtml}
</div>`;
      }

      case "totals": {
        const subLbl = escapeHtml(block.subtotalLabel || "Subtotal");
        const ppnLbl = escapeHtml(block.ppnLabel || "PPN (11%)");
        const grandLbl = escapeHtml(block.grandTotalLabel || "Total Akhir");
        if (isThermal) {
          return `
<table class="vb-totals-thermal">
  <tr>
    <td>${subLbl}</td>
    <td class="right">{{subtotal}}</td>
  </tr>
  {{#if usePpn}}
  <tr>
    <td>${ppnLbl}</td>
    <td class="right">{{ppnAmount}}</td>
  </tr>
  {{/if}}
  <tr class="vb-grand-row">
    <td>${grandLbl}</td>
    <td class="right">{{grandTotal}}</td>
  </tr>
</table>`;
        }
        return `
<div class="vb-totals-wrap">
  <div class="vb-totals-box">
    <div class="vb-total-row">
      <span>${subLbl}</span>
      <span>{{subtotal}}</span>
    </div>
    {{#if usePpn}}
    <div class="vb-total-row">
      <span>${ppnLbl}</span>
      <span>{{ppnAmount}}</span>
    </div>
    {{/if}}
    <div class="vb-total-row vb-grand">
      <span>${grandLbl}</span>
      <span>{{grandTotal}}</span>
    </div>
  </div>
</div>`;
      }

      case "paid_stamp": {
        if (
          (watermarkBlock && block.id === watermarkBlock.id) ||
          (noticeBlock && block.id === noticeBlock.id)
        ) {
          return "";
        }
        const stampText = escapeHtml(block.stampText || "LUNAS");
        return `{{#if isPaid}}<div class="vb-stamp-badge">${stampText}</div>{{/if}}`;
      }

      case "notes": {
        const notesLbl = escapeHtml(block.notesLabel || "Catatan:");
        const extra = block.extraNote
          ? `<p class="vb-extra-note">${formatUserText(block.extraNote)}</p>`
          : "";
        return `
{{#if notes}}
<div class="vb-notes">
  <p class="vb-notes-title">${notesLbl}</p>
  <p class="vb-notes-body">{{notes}}</p>
  ${extra}
</div>
{{/if}}`;
      }

      case "custom_text": {
        const styleClass =
          block.boxStyle === "accent"
            ? "vb-custom-accent"
            : block.boxStyle === "tinted"
              ? "vb-custom-tinted"
              : "vb-custom-plain";
        return `
<div class="vb-custom ${styleClass} ${alignClass}">
  ${block.heading ? `<p class="vb-custom-heading">${formatUserText(block.heading)}</p>` : ""}
  ${block.body ? `<p class="vb-custom-body">${formatUserText(block.body)}</p>` : ""}
</div>`;
      }

      case "signature": {
        const leftLbl = escapeHtml(block.leftSignLabel || "Penerima");
        const rightLbl = escapeHtml(block.rightSignLabel || "Hormat Kami");
        const rightName = block.rightSignName
          ? `<p class="vb-sign-name">${escapeHtml(block.rightSignName)}</p>`
          : `<p class="vb-sign-name">{{clientName}}</p>`;
        return `
<div class="vb-signature">
  <div class="vb-sign-col">
    <p class="vb-sign-label">${leftLbl}</p>
    <div class="vb-sign-space"></div>
    <div class="vb-sign-line"></div>
  </div>
  <div class="vb-sign-col">
    <p class="vb-sign-label">${rightLbl}</p>
    <div class="vb-sign-space"></div>
    <div class="vb-sign-line"></div>
    ${rightName}
  </div>
</div>`;
      }

      case "divider": {
        const borderStyle =
          block.dividerStyle === "dashed"
            ? "dashed"
            : block.dividerStyle === "dotted"
              ? "dotted"
              : "solid";
        return `<hr class="vb-divider vb-divider-${borderStyle}" />`;
      }

      case "footer":
        if (!isThermal) {
          return `
<div class="vb-footer-wrap">
  <div class="vb-footer-bar"></div>
  <div class="vb-footer ${alignClass}">
    <p>${formatUserText(block.body || "Terima kasih!")}</p>
  </div>
</div>`;
        }
        return `
<div class="vb-footer ${alignClass}">
  <p>${formatUserText(block.body || "Terima kasih!")}</p>
</div>`;
    }
  };

  let noticePlaced = false;
  const blocksHtml = visibleBlocks
    .map((block) => {
      const html = renderBlock(block);
      if (block.type === "notes" && noticeHtml) {
        noticePlaced = true;
        return `${html}\n${noticeHtml}`;
      }
      if (block.type === "footer" && noticeHtml && !noticePlaced) {
        noticePlaced = true;
        return `${noticeHtml}\n${html}`;
      }
      return html;
    })
    .join("\n");
  const finalBlocksHtml =
    noticeHtml && !noticePlaced ? `${blocksHtml}\n${noticeHtml}` : blocksHtml;

  const templateHtml = `<div class="vb-root ${isThermal ? "vb-thermal" : "vb-a4"
    }">
  ${!hasVisibleItemsBlock ? watermarkHtml : ""}
  ${finalBlocksHtml}
</div>`;

  const templateCss = `
${isThermal
      ? `@page {
  size: ${thermalWidth} auto;
  margin: 0;
}`
      : `@page {
  size: A4 portrait;
  margin: 16mm 14mm 12mm 14mm;
}`
    }
.vb-root {
  position: relative;
  font-family: ${fontStack};
  font-size: ${baseFontPx}px;
  color: ${isThermal ? "#000000" : "#1e293b"};
  box-sizing: border-box;
  width: 100%;
  line-height: ${isThermal ? "1.3" : "1.42"};
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.vb-a4 {
  display: flex;
  flex-direction: column;
  min-height: 297mm;
  padding: 36px 28px 24px 28px;
}
@media print {
  .vb-a4 {
    padding: 4mm 0 0 0;
    min-height: 264mm;
  }
}
.vb-accent-bar {
  height: 2px;
  width: 100%;
  background: linear-gradient(90deg, ${colors.headerLine} 0%, ${hexToRgba(colors.headerLine, 0.7)} 65%, ${hexToRgba(colors.headerLine, 0.5)} 100%);
  border-radius: 2px;
  margin-bottom: 32px;
}
.vb-thermal {
  max-width: ${thermalWidth};
  padding: ${isThermal80 ? "5mm" : "4mm"};
}
.vb-left { text-align: left; }
.vb-center { text-align: center; }
.vb-right { text-align: right; }
.vb-justify { text-align: justify; }
.text-right, .right { text-align: right; font-variant-numeric: tabular-nums; white-space: nowrap; }
.text-center { text-align: center; }
.vb-muted {
  color: ${isThermal ? "#111111" : "#64748b"};
  font-size: 0.9em;
}
.vb-header {
  margin-bottom: ${isThermal ? "8px" : "12px"};
}
.vb-header-row {
  display: flex;
  align-items: center;
  gap: 14px;
}
.vb-header-center {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 5px;
}
.vb-header-right {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 14px;
  text-align: right;
}
.vb-header-justify {
  display: flex;
  flex-direction: column;
  gap: 4px;
  text-align: justify;
}
.vb-logo {
  max-width: ${isThermal ? (isThermal80 ? "48mm" : "34mm") : "68px"};
  max-height: ${isThermal ? (isThermal80 ? "22mm" : "18mm") : "52px"};
  object-fit: contain;
  filter: ${isThermal || config.logoGrayscale ? "grayscale(100%)" : "none"};
}
.vb-company h1 {
  margin: 0;
  font-size: ${isThermal ? "1.15em" : "1.42em"};
  font-weight: 800;
  color: ${isThermal ? "#000000" : "#0f172a"};
  line-height: 1.2;
}
.vb-company p {
  margin: 1.5px 0 0 0;
}
.vb-tagline {
  font-size: 0.9em;
  font-weight: 600;
  color: ${isThermal ? "#000000" : accent};
}
.vb-divider {
  border: 0;
  border-top: ${isThermal ? "1px" : "1.5px"} solid ${isThermal ? "#000000" : "#e2e8f0"};
  margin: ${isThermal ? "7px 0" : "10px 0"};
}
.vb-divider-dashed {
  border-top-style: dashed;
}
.vb-divider-dotted {
  border-top-style: dotted;
}
.vb-title {
  margin: ${isThermal ? "6px 0" : "4px 0 12px 0"};
}
.vb-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.vb-title-center {
  justify-content: center;
}
.vb-title-right {
  justify-content: flex-end;
}
.vb-title h2 {
  margin: 0;
  font-size: ${isThermal ? "1.1em" : "1.45em"};
  font-weight: 800;
  letter-spacing: 0.06em;
  color: ${isThermal ? "#000000" : accent};
}
.vb-paid-pill {
  display: inline-block;
  padding: 2px 9px;
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: #047857;
  background-color: #ecfdf5;
  border: 1px solid #a7f3d0;
  border-radius: 999px;
}
.vb-subtitle {
  margin: 2px 0 0 0;
  font-size: 0.88em;
  color: ${isThermal ? "#111111" : "#64748b"};
}
.vb-meta {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 14px;
  background-color: ${hexToRgba(colors.metaCard, 0.08)};
  border: 1px solid ${hexToRgba(colors.metaCard, 0.22)};
  border-radius: 6px;
  padding: 10px 14px;
}
.vb-meta-plain {
  background-color: transparent;
  border-color: #e2e8f0;
}
.vb-meta-bill {
  flex: 1;
  min-width: 0;
}
.vb-meta-kicker {
  font-size: 9px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #64748b;
  margin-bottom: 2px;
}
.vb-meta-customer {
  font-size: 1.08em;
  font-weight: 700;
  color: #0f172a;
}
.vb-meta-info {
  flex-shrink: 0;
}
.vb-meta-table {
  border-collapse: collapse;
  font-size: 0.96em;
}
.vb-meta-table td {
  padding: 2px 0;
}
.vb-meta-key {
  color: #64748b;
  padding-right: 12px !important;
  text-align: left;
}
.vb-meta-val {
  color: #0f172a;
  font-weight: 700;
  text-align: right;
}
.vb-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 0.94em;
}
.col-no { width: 32px; color: #64748b; }
.col-qty { width: 70px; white-space: nowrap; font-variant-numeric: tabular-nums; }
.col-price { width: 112px; white-space: nowrap; font-variant-numeric: tabular-nums; }
.col-total { width: 120px; white-space: nowrap; font-variant-numeric: tabular-nums; font-weight: 600; color: #0f172a; }
.vb-meta-thermal p {
  margin: 2px 0;
  font-size: 0.92em;
}
.vb-items-wrap {
  position: relative;
  margin: 10px 0 12px 0;
}
.vb-items-table {
  width: 100%;
  border-collapse: collapse;
  border: 1px solid #e2e8f0;
}
.vb-items-table th {
  background-color: ${colors.tableHeader};
  color: #ffffff;
  font-weight: 700;
  padding: 7px 9px;
  text-align: left;
  font-size: 0.86em;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  white-space: nowrap;
}
.vb-items-table th.text-right { text-align: right; }
.vb-items-table th.text-center { text-align: center; }
.vb-items-table td {
  padding: 6.5px 9px;
  border-bottom: 1px solid #e2e8f0;
  vertical-align: top;
}
.vb-items-table tbody tr:nth-child(even) {
  background-color: ${hexToRgba(colors.tableRow, 0.1)};
}
.vb-items-table.vb-items-mono {
  border-color: #000000;
}
.vb-items-mono th {
  background-color: #ffffff;
  color: #000000;
  border-bottom: 2px solid #000000;
}
.vb-items-mono td {
  border-bottom: 1px solid #000000;
  color: #000000;
}
.vb-items-mono tbody tr:nth-child(even) {
  background-color: transparent;
}
.vb-items-mono .col-no,
.vb-items-mono .col-total {
  color: #000000;
}
.vb-items-thermal {
  width: 100%;
  border-collapse: collapse;
  margin: 6px 0;
  font-size: 0.95em;
}
.vb-items-thermal td {
  padding: 2px 0;
  vertical-align: top;
}
.vb-totals-wrap {
  display: flex;
  justify-content: flex-end;
  margin: 8px 0 12px 0;
}
.vb-totals-box {
  width: 245px;
}
.vb-total-row {
  display: flex;
  justify-content: space-between;
  padding: 4px 10px;
  font-variant-numeric: tabular-nums;
}
.vb-total-row.vb-grand {
  margin-top: 4px;
  padding: 8px 10px;
  background-color: ${accent}12;
  border-top: 2px solid ${accent};
  border-radius: 0 0 5px 5px;
  font-size: 1.15em;
  font-weight: 800;
  color: ${accent};
}
.vb-totals-thermal {
  width: 100%;
  border-collapse: collapse;
  margin: 6px 0 10px 0;
}
.vb-totals-thermal td {
  padding: 2px 0;
}
.vb-totals-thermal .vb-grand-row td {
  font-weight: 800;
  padding-top: 5px;
  border-top: 1px dashed #000000;
}
.vb-stamp-watermark {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%) rotate(-18deg);
  font-size: 46px;
  font-weight: 900;
  letter-spacing: 0.14em;
  color: ${hexToRgba(stampColor, 0.18)};
  border: 3.5px solid ${hexToRgba(stampColor, 0.24)};
  padding: 3px 18px;
  border-radius: 10px;
  pointer-events: none;
  z-index: 10;
  white-space: nowrap;
}
.vb-stamp-badge {
  text-align: center;
  font-weight: 800;
  letter-spacing: 0.08em;
  margin: 8px 0;
  padding: ${isThermal ? "4px 6px" : "5px 12px"};
  border-top: ${isThermal ? "1.5px dashed #000" : `1.5px solid ${accent}`};
  border-bottom: ${isThermal ? "1.5px dashed #000" : `1.5px solid ${accent}`};
  color: ${isThermal ? "#000000" : accent};
}
.vb-paid-notice {
  text-align: center;
  margin-top: auto;
  padding-top: 18px;
  font-size: 0.95em;
  font-weight: 600;
  color: ${isMonoTheme ? "#0f172a" : accent};
}
.vb-notes {
  margin: 8px 0;
  font-size: 0.92em;
  ${isThermal ? "" : `border-left: 3px solid ${accent}; background-color: #f8fafc; padding: 7px 11px; border-radius: 0 5px 5px 0;`}
}
.vb-notes-title {
  margin: 0 0 2px 0;
  font-size: 0.85em;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  font-weight: 700;
  color: ${isThermal ? "#000000" : "#64748b"};
}
.vb-notes-body {
  margin: 0;
  white-space: pre-wrap;
  color: ${isThermal ? "#111111" : "#334155"};
}
.vb-extra-note {
  margin: 4px 0 0 0;
  color: ${isThermal ? "#111111" : "#475569"};
}
.vb-custom {
  margin: ${isThermal ? "7px 0" : "9px 0"};
  font-size: 0.92em;
}
.vb-custom-tinted {
  background-color: ${isThermal ? "transparent" : "#f8fafc"};
  border: 1px ${isThermal ? "dashed #000" : "solid #e2e8f0"};
  border-radius: ${isThermal ? "0" : "6px"};
  padding: ${isThermal ? "5px" : "8px 12px"};
}
.vb-custom-accent {
  background-color: ${isThermal ? "transparent" : `${accent}0f`};
  border-left: ${isThermal ? "2px solid #000" : `3px solid ${accent}`};
  border-radius: ${isThermal ? "0" : "0 6px 6px 0"};
  padding: ${isThermal ? "4px 6px" : "8px 12px"};
}
.vb-custom-heading {
  margin: 0 0 2px 0;
  font-weight: 700;
  color: ${isThermal ? "#000000" : "#0f172a"};
}
.vb-custom-body {
  margin: 0;
  color: ${isThermal ? "#111111" : "#334155"};
}
.vb-signature {
  display: flex;
  justify-content: space-between;
  gap: ${isThermal ? "10px" : "48px"};
  margin: ${isThermal ? "14px 0 8px 0" : "18px 0 10px 0"};
  text-align: center;
}
.vb-sign-col {
  flex: 1;
  max-width: 175px;
}
.vb-sign-label {
  margin: 0;
  font-size: 0.88em;
  color: ${isThermal ? "#000000" : "#475569"};
}
.vb-sign-space {
  height: ${isThermal ? "30px" : "44px"};
}
.vb-sign-line {
  border-top: 1px solid ${isThermal ? "#000000" : "#94a3b8"};
}
.vb-sign-name {
  margin: 3px 0 0 0;
  font-size: 0.88em;
  font-weight: 700;
}
.vb-footer-wrap {
  margin-top: auto;
  padding-top: 16px;
}
.vb-footer-bar {
  height: 2px;
  width: 100%;
  background: linear-gradient(90deg, ${colors.footerLine} 0%, ${hexToRgba(colors.footerLine, 0.7)} 65%, ${hexToRgba(colors.footerLine, 0.5)} 100%);
  border-radius: 2px;
  margin-bottom: 9px;
}
.vb-footer {
  margin-top: ${isThermal ? "10px" : "0"};
  padding-top: ${isThermal ? "6px" : "0"};
  ${isThermal ? "border-top: 1px dashed #000;" : ""}
  font-size: 0.85em;
  color: ${isThermal ? "#000000" : "#64748b"};
}
.vb-footer p {
  margin: 0;
}
.paper-wrapper { width: 100%; display: flex; justify-content: center; }
.paper { width: 100%; max-width: ${isThermal ? thermalWidth : "210mm"}; box-sizing: border-box; }
.paper img { max-width: 100%; height: auto; }
`.trim();

  return { templateHtml, templateCss };
}
