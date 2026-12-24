"use client";

import React, { useMemo } from "react";
import { formatCurrency, formatQtyWithUnit } from "@/lib/utils";
import { compileVisualTemplate } from "@/lib/templateBuilder";
import type {
  Client,
  Invoice,
  InvoiceItem,
  LayoutFormatType,
  LayoutTemplateDoc,
} from "@/types";

interface PrintTemplateProps {
  invoice: Invoice | null;
  client: Client | null;
  layout: LayoutTemplateDoc | null;
  mode: LayoutFormatType;
}

// Executive compact A4 default template
const DEFAULT_A4_HTML = `
<div class="a4-sheet">
  <div class="a4-header">
    <div class="a4-brand">
      {{#if logo}}
        <img src="{{logo}}" class="a4-logo" alt="Logo" />
      {{/if}}
      <div class="a4-company">
        <h1>{{clientName}}</h1>
        {{#if clientAddress}}<p class="a4-company-sub">{{clientAddress}}</p>{{/if}}
        {{#if clientContact}}<p class="a4-company-sub">{{clientContact}}</p>{{/if}}
      </div>
    </div>
  </div>

  <div class="a4-accent-bar"></div>

  <div class="a4-meta-card">
    <div class="a4-bill-to">
      <div class="a4-kicker">Kepada</div>
      {{#if customerName}}
        <div class="a4-customer-name">{{customerName}}</div>
        {{#if customerAddress}}<div class="a4-customer-addr">{{customerAddress}}</div>{{/if}}
      {{/if}}
      {{#if noCustomer}}
        <div class="a4-customer-name">Pelanggan Umum</div>
      {{/if}}
    </div>

    <div class="a4-meta-table-wrap">
      <table class="a4-meta-table">
        <tr>
          <td class="a4-meta-key">No. Tagihan</td>
          <td class="a4-meta-val a4-mono">{{invoiceNumber}}</td>
        </tr>
        <tr>
          <td class="a4-meta-key">Tanggal</td>
          <td class="a4-meta-val">{{dateFormatted}}</td>
        </tr>
        {{#if dueDate}}
        <tr>
          <td class="a4-meta-key">Jatuh Tempo</td>
          <td class="a4-meta-val">{{dueDateFormatted}}</td>
        </tr>
        {{/if}}
      </table>
    </div>
  </div>

  <div class="a4-table-wrap">
    <table class="a4-items-table">
      <thead>
        <tr>
          <th class="col-no text-center">No</th>
          <th class="col-desc">Deskripsi</th>
          <th class="col-qty text-center">Qty</th>
          <th class="col-price text-right">Harga</th>
          <th class="col-total text-right">Jumlah</th>
        </tr>
      </thead>
      <tbody>
        {{items_html_numbered}}
      </tbody>
    </table>
    {{#if isPaid}}<div class="a4-watermark">LUNAS</div>{{/if}}
  </div>

  <div class="a4-bottom">
    <div class="a4-notes-col">
      {{#if notes}}
        <div class="a4-notes-box">
          <div class="a4-kicker">Catatan / Keterangan</div>
          <div class="a4-notes-text">{{notes}}</div>
        </div>
      {{/if}}
    </div>

    <div class="a4-summary-col">
      <div class="a4-summary-row">
        <span>Subtotal</span>
        <span class="a4-num">{{subtotal}}</span>
      </div>
      {{#if usePpn}}
      <div class="a4-summary-row">
        <span>PPN (11%)</span>
        <span class="a4-num">{{ppnAmount}}</span>
      </div>
      {{/if}}
      <div class="a4-summary-total">
        <span>Total Akhir</span>
        <span class="a4-num">{{grandTotal}}</span>
      </div>
    </div>
  </div>

  <div class="a4-footer-wrap">
    <div class="a4-footer-bar"></div>
    <div class="a4-footer">
      <span>Terima kasih atas kepercayaan Anda.</span>
      <span class="a4-footer-brand">{{clientName}}</span>
    </div>
  </div>
</div>
`;

const DEFAULT_A4_CSS = `
@page {
  size: A4 portrait;
  margin: 16mm 14mm 12mm 14mm;
}
.a4-sheet {
  position: relative;
  display: flex;
  flex-direction: column;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;
  color: #1e293b;
  padding: 36px 28px 24px 28px;
  width: 100%;
  min-height: 274mm;
  box-sizing: border-box;
  font-size: 11.5px;
  line-height: 1.4;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
@media print {
  .a4-sheet {
    padding: 4mm 0 0 0;
    min-height: 264mm;
  }
}
.a4-accent-bar {
  height: 2px;
  width: 100%;
  background: linear-gradient(90deg, #0f172a 0%, #db2777 65%, #ec4899 100%);
  border-radius: 2px;
  margin-bottom: 32px;
}
.a4-table-wrap {
  position: relative;
  margin-bottom: 14px;
}
.a4-watermark {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%) rotate(-18deg);
  font-size: 46px;
  font-weight: 900;
  letter-spacing: 10px;
  color: rgba(16, 185, 129, 0.18);
  border: 3.5px solid rgba(16, 185, 129, 0.24);
  padding: 3px 18px;
  border-radius: 10px;
  z-index: 5;
  pointer-events: none;
  white-space: nowrap;
}
.a4-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  margin-bottom: 14px;
}
.a4-brand {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  min-width: 0;
  flex: 1;
}
.a4-logo {
  max-width: 64px;
  max-height: 48px;
  object-fit: contain;
  flex-shrink: 0;
}
.a4-company h1 {
  margin: 0 0 3px 0;
  font-size: 16px;
  font-weight: 800;
  letter-spacing: -0.015em;
  color: #0f172a;
  line-height: 1.25;
}
.a4-company-sub {
  margin: 1px 0 0 0;
  font-size: 11px;
  color: #475569;
  line-height: 1.35;
}
.a4-doc-title {
  text-align: right;
  flex-shrink: 0;
}
.a4-doc-label {
  font-size: 20px;
  font-weight: 800;
  letter-spacing: 0.08em;
  color: #0f172a;
  line-height: 1.1;
}
.a4-paid-pill {
  display: inline-block;
  margin-top: 5px;
  padding: 2px 9px;
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: #047857;
  background-color: #ecfdf5;
  border: 1px solid #a7f3d0;
  border-radius: 999px;
}
.a4-meta-card {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  padding: 10px 14px;
  margin-bottom: 14px;
}
.a4-bill-to {
  flex: 1;
  min-width: 0;
}
.a4-kicker {
  font-size: 9px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: #64748b;
  margin-bottom: 3px;
}
.a4-customer-name {
  font-size: 12.5px;
  font-weight: 700;
  color: #0f172a;
  line-height: 1.3;
}
.a4-customer-addr {
  margin-top: 2px;
  font-size: 11px;
  color: #475569;
  white-space: pre-wrap;
}
.a4-meta-table-wrap {
  flex-shrink: 0;
}
.a4-meta-table {
  border-collapse: collapse;
  font-size: 11px;
}
.a4-meta-table td {
  padding: 2px 0;
}
.a4-meta-key {
  color: #64748b;
  padding-right: 12px !important;
  text-align: left;
}
.a4-meta-val {
  color: #0f172a;
  font-weight: 700;
  text-align: right;
}
.a4-mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10.5px;
}
.a4-items-table {
  width: 100%;
  border-collapse: collapse;
  border: 1px solid #e2e8f0;
}
.a4-items-table thead th {
  background-color: #0f172a;
  color: #ffffff;
  font-size: 10px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  padding: 7px 9px;
  text-align: left;
  white-space: nowrap;
}
.a4-items-table thead th.text-right { text-align: right; }
.a4-items-table thead th.text-center { text-align: center; }
.a4-items-table tbody td {
  padding: 6.5px 9px;
  border-bottom: 1px solid #e2e8f0;
  font-size: 11px;
  color: #1e293b;
  vertical-align: top;
}
.a4-items-table tbody tr:nth-child(even) {
  background-color: #f8fafc;
}
.a4-items-table tbody tr:last-child td {
  border-bottom: none;
}
.col-no { width: 32px; color: #64748b; }
.col-qty { width: 70px; white-space: nowrap; font-variant-numeric: tabular-nums; }
.col-price { width: 112px; white-space: nowrap; font-variant-numeric: tabular-nums; }
.col-total { width: 120px; white-space: nowrap; font-variant-numeric: tabular-nums; font-weight: 600; color: #0f172a; }
.text-right { text-align: right; }
.text-center { text-align: center; }
.a4-bottom {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20px;
  margin-top: 6px;
}
.a4-notes-col {
  flex: 1;
  min-width: 0;
}
.a4-notes-box {
  border-left: 3px solid #db2777;
  background-color: #f8fafc;
  padding: 8px 12px;
  border-radius: 0 5px 5px 0;
}
.a4-notes-text {
  font-size: 11px;
  color: #334155;
  white-space: pre-wrap;
  line-height: 1.45;
}
.a4-summary-col {
  width: 245px;
  flex-shrink: 0;
}
.a4-summary-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 4px 10px;
  font-size: 11.5px;
  color: #475569;
}
.a4-summary-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 4px;
  padding: 8px 10px;
  background-color: #f1f5f9;
  border-top: 2px solid #0f172a;
  border-radius: 0 0 5px 5px;
  font-size: 13.5px;
  font-weight: 800;
  color: #0f172a;
}
.a4-num {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}
.a4-footer-wrap {
  margin-top: auto;
  padding-top: 16px;
}
.a4-footer-bar {
  height: 2px;
  width: 100%;
  background: linear-gradient(90deg, #0f172a 0%, #db2777 65%, #ec4899 100%);
  border-radius: 2px;
  margin-bottom: 9px;
}
.a4-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 10px;
  color: #64748b;
}
.a4-footer-brand {
  font-weight: 600;
  color: #475569;
}
/* Responsive wrapper helpers */
.paper-wrapper { width: 100%; display: flex; justify-content: center; }
.paper { width: 100%; max-width: 210mm; box-sizing: border-box; }
.paper img { max-width: 100%; height: auto; }
`;

const DEFAULT_THERMAL_HTML = `
<div class="thermal-container">
  <div class="center">
    {{#if logo}}
      <img src="{{logo}}" class="logo" />
    {{/if}}
    <h2 class="bold">{{clientName}}</h2>
    <p>{{clientAddress}}</p>
    <p>{{clientPhone}}</p>
  </div>
  
  <div class="divider">================================</div>
  
  <p>Tagihan : {{invoiceNumber}}</p>
  <p>Tanggal : {{date}}</p>
  {{#if dueDate}}<p>Tempo   : {{dueDate}}</p>{{/if}}
  {{#if customerName}}<p>Cust    : {{customerName}}</p>{{/if}}
  
  <div class="divider">--------------------------------</div>

  <table class="items">
    {{items_html}}
  </table>
  
  <div class="divider">--------------------------------</div>
  
  <table class="totals">
    <tr>
      <td>Subtotal</td>
      <td class="right">{{subtotal}}</td>
    </tr>
    {{#if usePpn}}
    <tr>
      <td>PPN(11%)</td>
      <td class="right">{{ppnAmount}}</td>
    </tr>
    {{/if}}
    <tr class="bold">
      <td>Total</td>
      <td class="right">{{grandTotal}}</td>
    </tr>
  </table>

  {{#if isPaid}}<div class="stamp-lunas-thermal">*** LUNAS ***</div>{{/if}}
  
  <div class="center footer-block">
    <p>{{notes}}</p>
    <p>Terima Kasih!</p>
  </div>
</div>
`;

const DEFAULT_THERMAL_CSS = `
@page {
  size: 58mm auto;
  margin: 0;
}
.thermal-container {
  font-family: 'Courier New', Courier, monospace;
  font-size: 12px;
  width: 100%;
  max-width: 58mm;
  padding: 4mm;
  box-sizing: border-box;
  color: #000;
  line-height: 1.25;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.center { text-align: center; }
.logo { max-width: 40mm; max-height: 20mm; margin-bottom: 5px; filter: grayscale(100%); }
h2 { margin: 5px 0; font-size: 14px; text-transform: uppercase; }
p { margin: 2px 0; }
.footer-block { margin-top: 20px; }
.footer-block p { margin: 4px 0; }
.divider { margin: 5px 0; font-size: 10px; overflow: hidden; white-space: nowrap; }
.items { width: 100%; font-size: 12px; border-spacing: 0; }
.items td { padding: 2px 0; vertical-align: top; }
.right { text-align: right; }
.totals { width: 100%; border-spacing: 0; margin-top: 5px; margin-bottom: 12px; }
.totals td { padding: 2px 0; }
.bold { font-weight: bold; }
.stamp-lunas-thermal { text-align: center; font-size: 14px; font-weight: bold; border-top: 2px dashed #000; border-bottom: 2px dashed #000; margin: 12px 0; padding: 5px 0; }

/* Responsive helpers for thermal */
.paper-wrapper { width: 100%; display: flex; justify-content: center; }
.paper { width: 100%; max-width: 58mm; box-sizing: border-box; }
`;

const DEFAULT_THERMAL_80_HTML = `
<div class="thermal-container thermal-80">
  <div class="center">
    {{#if logo}}
      <img src="{{logo}}" class="logo" />
    {{/if}}
    <h2 class="bold">{{clientName}}</h2>
    <p>{{clientAddress}}</p>
    <p>{{clientPhone}}</p>
  </div>
  
  <div class="divider">================================================</div>
  
  <p>Tagihan : {{invoiceNumber}}</p>
  <p>Tanggal : {{date}}</p>
  {{#if dueDate}}<p>Tempo   : {{dueDate}}</p>{{/if}}
  {{#if customerName}}<p>Cust    : {{customerName}}</p>{{/if}}
  
  <div class="divider">------------------------------------------------</div>

  <table class="items">
    {{items_html}}
  </table>
  
  <div class="divider">------------------------------------------------</div>
  
  <table class="totals">
    <tr>
      <td>Subtotal</td>
      <td class="right">{{subtotal}}</td>
    </tr>
    {{#if usePpn}}
    <tr>
      <td>PPN(11%)</td>
      <td class="right">{{ppnAmount}}</td>
    </tr>
    {{/if}}
    <tr class="bold">
      <td>Total</td>
      <td class="right">{{grandTotal}}</td>
    </tr>
  </table>

  {{#if isPaid}}<div class="stamp-lunas-thermal">*** LUNAS ***</div>{{/if}}
  
  <div class="center footer-block">
    <p>{{notes}}</p>
    <p>Terima Kasih!</p>
  </div>
</div>
`;

const DEFAULT_THERMAL_80_CSS = `
@page {
  size: 80mm auto;
  margin: 0;
}
.thermal-container {
  font-family: 'Courier New', Courier, monospace;
  font-size: 13px;
  width: 100%;
  max-width: 80mm;
  padding: 5mm;
  box-sizing: border-box;
  color: #000;
  line-height: 1.3;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.center { text-align: center; }
.logo { max-width: 52mm; max-height: 22mm; margin-bottom: 6px; filter: grayscale(100%); }
h2 { margin: 5px 0; font-size: 15px; text-transform: uppercase; }
p { margin: 2px 0; }
.footer-block { margin-top: 20px; }
.footer-block p { margin: 4px 0; }
.divider { margin: 6px 0; font-size: 10px; overflow: hidden; white-space: nowrap; }
.items { width: 100%; font-size: 13px; border-spacing: 0; }
.items td { padding: 2.5px 0; vertical-align: top; }
.right { text-align: right; white-space: nowrap; }
.totals { width: 100%; border-spacing: 0; margin-top: 6px; margin-bottom: 12px; }
.totals td { padding: 2.5px 0; }
.bold { font-weight: bold; }
.stamp-lunas-thermal { text-align: center; font-size: 15px; font-weight: bold; border-top: 2px dashed #000; border-bottom: 2px dashed #000; margin: 12px 0; padding: 6px 0; }

/* Responsive helpers for thermal 80mm */
.paper-wrapper { width: 100%; display: flex; justify-content: center; }
.paper { width: 100%; max-width: 80mm; box-sizing: border-box; }
`;

function formatDateIndonesian(isoDate?: string): string {
  if (!isoDate) return "";
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return isoDate;
  const parsed = new Date(
    Number(match[1]),
    Number(match[2]) - 1,
    Number(match[3])
  );
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(parsed);
}

export function PrintTemplate({
  invoice,
  client,
  layout,
  mode,
}: PrintTemplateProps) {
  const isThermal = mode === "thermal_58mm" || mode === "thermal_80mm";

  const resolvedTemplate = useMemo(() => {
    if (layout?.visualConfig?.blocks?.length) {
      return compileVisualTemplate(layout.visualConfig, mode);
    }
    const defaultHtml =
      mode === "thermal_80mm"
        ? DEFAULT_THERMAL_80_HTML
        : mode === "thermal_58mm"
          ? DEFAULT_THERMAL_HTML
          : DEFAULT_A4_HTML;
    const defaultCss =
      mode === "thermal_80mm"
        ? DEFAULT_THERMAL_80_CSS
        : mode === "thermal_58mm"
          ? DEFAULT_THERMAL_CSS
          : DEFAULT_A4_CSS;
    return {
      templateHtml: layout?.templateHtml || defaultHtml,
      templateCss: layout?.templateCss || defaultCss,
    };
  }, [layout, mode]);

  const finalHtmlTemplate = resolvedTemplate.templateHtml;
  const finalCssTemplate = resolvedTemplate.templateCss;

  const compiledHtml = useMemo(() => {
    if (!invoice || !client) return "";

    let html = finalHtmlTemplate;

    const calcItemTotal = (item: InvoiceItem) => {
      const sub = item.qty * Number(item.price || 0);
      const disc =
        item.discountType === "percentage"
          ? sub * (item.discountValue / 100)
          : item.discountValue;
      return Math.max(0, sub - disc);
    };

    let itemsHtml = "";
    let itemsHtmlNumbered = "";

    const escapeHtml = (text: string) =>
      text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

    if (isThermal) {
      invoice.items.forEach((item: InvoiceItem) => {
        const qtyDisplay = escapeHtml(formatQtyWithUnit(item.qty, item.unit));
        itemsHtml += `
          <tr><td colspan="2">${item.itemName}</td></tr>
          <tr>
            <td>${qtyDisplay} x ${formatCurrency(Number(item.price || 0))}</td>
            <td class="right">${formatCurrency(calcItemTotal(item))}</td>
          </tr>
        `;
      });
      itemsHtmlNumbered = itemsHtml;
    } else {
      invoice.items.forEach((item: InvoiceItem, idx: number) => {
        const qtyDisplay = escapeHtml(formatQtyWithUnit(item.qty, item.unit));
        const discountMarkup =
          item.discountValue > 0
            ? `<div style="color:#64748b;font-size:10px;margin-top:2px;">Diskon: ${item.discountType === "percentage"
              ? `${item.discountValue}%`
              : formatCurrency(item.discountValue)
            }</div>`
            : "";

        itemsHtml += `
          <tr>
            <td>${item.itemName}${discountMarkup}</td>
            <td class="text-center">${qtyDisplay}</td>
            <td class="text-right">${formatCurrency(Number(item.price || 0))}</td>
            <td class="text-right">${formatCurrency(calcItemTotal(item))}</td>
          </tr>
        `;

        itemsHtmlNumbered += `
          <tr>
            <td class="col-no text-center">${idx + 1}</td>
            <td class="col-desc">${item.itemName}${discountMarkup}</td>
            <td class="col-qty text-center">${qtyDisplay}</td>
            <td class="col-price text-right">${formatCurrency(Number(item.price || 0))}</td>
            <td class="col-total text-right">${formatCurrency(calcItemTotal(item))}</td>
          </tr>
        `;
      });
    }

    html = html.replace(/{{items_html_numbered}}/g, itemsHtmlNumbered);
    html = html.replace(/{{items_html}}/g, itemsHtml);

    if (client.logoUrl) {
      html = html.replace(
        /{{#if logo}}([\s\S]*?){{\/if}}/g,
        (_m: string, inner: string) =>
          inner.replace(/{{logo}}/g, client.logoUrl || "")
      );
    } else {
      html = html.replace(/{{#if logo}}([\s\S]*?){{\/if}}/g, "");
    }

    if (invoice.usePpn) {
      html = html.replace(/{{#if usePpn}}([\s\S]*?){{\/if}}/g, "$1");
    } else {
      html = html.replace(/{{#if usePpn}}([\s\S]*?){{\/if}}/g, "");
    }

    if (invoice.status === "paid") {
      html = html.replace(/{{#if isPaid}}([\s\S]*?){{\/if}}/g, "$1");
    } else {
      html = html.replace(/{{#if isPaid}}([\s\S]*?){{\/if}}/g, "");
    }

    const contactParts = [client.phone?.trim(), client.email?.trim()].filter(
      Boolean
    );

    const variables: Record<string, string> = {
      logo: client.logoUrl || "",
      clientName: client.name || "",
      clientAddress: client.address || "",
      clientPhone: client.phone || "",
      clientEmail: client.email || "",
      clientContact: contactParts.join("  •  "),
      invoiceNumber: invoice.invoiceNumber || "",
      date: invoice.date || "",
      dateFormatted: formatDateIndonesian(invoice.date),
      dueDate: invoice.dueDate || "",
      dueDateFormatted: formatDateIndonesian(invoice.dueDate),
      customerName: invoice.customerName || "",
      customerAddress: invoice.customerAddress || "",
      notes: invoice.notes?.trim() || "",
      subtotal: formatCurrency(invoice.subtotal),
      ppnAmount: formatCurrency(invoice.ppnAmount),
      grandTotal: formatCurrency(invoice.grandTotal),
    };

    const resolveCondition = (key: string) => {
      if (key === "logo") return !!client.logoUrl;
      if (key === "usePpn") return !!invoice.usePpn;
      if (key === "isPaid") return invoice.status === "paid";
      if (key === "noCustomer") return !variables.customerName.trim();
      return !!variables[key]?.toString().trim();
    };

    // Resolve innermost {{#if ...}}...{{/if}} blocks first so nested conditions never corrupt closing tags
    const innermostIfRegex =
      /{{#if\s+([^}]+)}}((?:(?!{{#if\b)[\s\S])*?){{\/if}}/g;
    for (let pass = 0; pass < 10; pass++) {
      const nextHtml = html.replace(
        innermostIfRegex,
        (_match: string, key: string, content: string) =>
          resolveCondition(key.trim()) ? content : ""
      );
      if (nextHtml === html) break;
      html = nextHtml;
    }

    Object.keys(variables).forEach((key) => {
      const regex = new RegExp(`{{${key}}}`, "g");
      html = html.replace(regex, variables[key] || "");
    });

    return html;
  }, [invoice, client, finalHtmlTemplate, isThermal]);

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: finalCssTemplate }} />
      <div
        dangerouslySetInnerHTML={{ __html: compiledHtml }}
        className={mode === "A4_half_page" ? "print-a4-half" : "print-thermal"}
      />
    </>
  );
}
