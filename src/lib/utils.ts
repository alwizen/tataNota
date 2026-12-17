import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Client, Invoice, InvoiceItem } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}

export function formatInvoiceToTxt(
  invoice: Invoice | null,
  client: Client | null,
  lineWidth = 40
) {
  const padLeft = (s: string, w: number) => (s.length >= w ? s.slice(0, w) : ' '.repeat(w - s.length) + s);

  const wrapText = (text: string, w: number) => {
    const words = text.split(/\s+/);
    const out: string[] = [];
    let line = '';
    words.forEach((word) => {
      if ((line + (line ? ' ' : '') + word).length <= w) {
        line = line ? line + ' ' + word : word;
      } else {
        if (line) out.push(line);
        if (word.length > w) {
          // hard-break long word
          for (let i = 0; i < word.length; i += w) {
            out.push(word.slice(i, i + w));
          }
          line = '';
        } else {
          line = word;
        }
      }
    });
    if (line) out.push(line);
    return out;
  };

  const lines: string[] = [];

  const formatNoSpace = (num: number) => {
    try {
      // Remove non-breaking spaces and normalize spacing so alignment works
      return formatCurrency(num).replace(/\u00A0/g, '').replace(/\s+/g, ' ').replace(/Rp\s?/, 'Rp');
    } catch {
      return String(num);
    }
  };

  const centerText = (s: string, w: number) => {
    if (!s) return '';
    const leftPad = Math.max(0, Math.floor((w - s.length) / 2));
    return ' '.repeat(leftPad) + s;
  };

  if (client?.name) lines.push(centerText(client.name, lineWidth));
  if (client?.address) lines.push(centerText(client.address, lineWidth));
  if (client?.phone) lines.push(centerText(`Tel: ${client.phone}`, lineWidth));
  lines.push('-'.repeat(lineWidth));
  lines.push(`No: ${invoice?.invoiceNumber || ''}`);
  lines.push(`Tanggal: ${invoice?.date || ''}`);
  if (invoice?.dueDate) lines.push(`Jatuh Tempo: ${invoice.dueDate}`);
  if (invoice?.customerName) lines.push(`Kepada: ${invoice.customerName}`);
  if (invoice?.customerAddress) lines.push(invoice.customerAddress);
  lines.push('-'.repeat(lineWidth));

  // Items
  // Reserve some width on the right for price/total summary, keep most for name wrapping
  const reserveRight = 16;
  const nameW = Math.max(10, lineWidth - reserveRight);

  const computeItemTotal = (it: InvoiceItem) => {
    const sub = (it.qty || 0) * Number(it.price || 0);
    const disc = it.discountType === 'percentage'
      ? sub * ((it.discountValue || 0) / 100)
      : (it.discountValue || 0);
    return Math.max(0, sub - disc);
  };

  (invoice?.items || []).forEach((it: InvoiceItem) => {
    const name = (it.itemName || it.name || '').replace(/\s+/g, ' ').trim() || '-';
    const wrapped = wrapText(name, nameW);
    // push wrapped name lines
    wrapped.forEach((l) => lines.push(l));

    const qty = String(it.qty || '');
    const price = formatNoSpace(Number(it.price || 0));
    const total = formatNoSpace(computeItemTotal(it));
    const summary = `${qty} x ${price} = ${total}`;
    // Place summary right-aligned across the full line width so alignment matches preview
    lines.push(padLeft(summary, lineWidth));
    lines.push('');
  });

  lines.push('-'.repeat(lineWidth));
  if (typeof invoice?.subtotal !== 'undefined') {
    lines.push(padLeft(`Subtotal: ${formatNoSpace(invoice.subtotal || 0)}`, lineWidth));
  }
  if (invoice?.usePpn) {
    lines.push(padLeft(`PPN (11%): ${formatNoSpace(invoice.ppnAmount || 0)}`, lineWidth));
  }
  lines.push(padLeft(`Total: ${formatNoSpace(invoice?.grandTotal || invoice?.total || 0)}`, lineWidth));

  lines.push('');
  if (invoice?.notes) {
    lines.push('Catatan:');
    const noteLines = wrapText(invoice.notes, lineWidth);
    noteLines.forEach((n) => lines.push(n));
    lines.push('');
  }
  // Place LUNAS stamp before the farewell if invoice is paid

  if (invoice?.status === 'paid' || invoice?.isPaid) {
    const stamp = '*** LUNAS ***';
    const leftPad = Math.max(0, Math.floor((lineWidth - stamp.length) / 2));
    lines.push('');
    lines.push(' '.repeat(leftPad) + stamp);
    lines.push('');
  }

  lines.push(centerText('Terima kasih!', lineWidth));

  return lines.join('\n');
}
