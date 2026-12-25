import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import type {
  Client,
  Invoice,
  InvoiceItem,
  LayoutTemplateDoc,
  TemplateBlock,
} from "@/types";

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

export function formatQtyWithUnit(qty: number | string, unit?: string): string {
  const cleanUnit = (unit || "").trim();
  if (!cleanUnit || cleanUnit === "-") return String(qty ?? "");
  return `${qty ?? ""} ${cleanUnit}`;
}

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

export function formatInvoiceToTxt(
  invoice: Invoice | null,
  client: Client | null,
  lineWidth = 40,
  layout?: LayoutTemplateDoc | null
) {
  const padLeft = (s: string, w: number) =>
    s.length >= w ? s.slice(0, w) : " ".repeat(w - s.length) + s;

  const wrapText = (text: string, w: number) => {
    const words = text.trim().split(/\s+/).filter(Boolean);
    const out: string[] = [];
    let line = "";
    words.forEach((word) => {
      if ((line + (line ? " " : "") + word).length <= w) {
        line = line ? line + " " + word : word;
      } else {
        if (line) out.push(line);
        if (word.length > w) {
          for (let i = 0; i < word.length; i += w) {
            out.push(word.slice(i, i + w));
          }
          line = "";
        } else {
          line = word;
        }
      }
    });
    if (line) out.push(line);
    return out;
  };

  const lines: string[] = [];

  const pushBlankIfNeeded = () => {
    if (lines.length > 0 && lines[lines.length - 1] !== "") {
      lines.push("");
    }
  };

  const formatNoSpace = (num: number) => {
    try {
      return formatCurrency(num)
        .replace(/\u00A0/g, "")
        .replace(/\s+/g, " ")
        .replace(/Rp\s?/, "Rp");
    } catch {
      return String(num);
    }
  };

  const centerText = (s: string, w: number) => {
    if (!s) return "";
    const leftPad = Math.max(0, Math.floor((w - s.length) / 2));
    return " ".repeat(leftPad) + s;
  };

  const pushAlignedLines = (
    text: string,
    align: "left" | "center" | "right" | "justify" = "left",
    w = lineWidth
  ) => {
    const paragraphs = text.replace(/\r\n/g, "\n").split("\n");
    paragraphs.forEach((para) => {
      const trimmed = para.trim();
      if (!trimmed) {
        lines.push("");
        return;
      }
      wrapText(trimmed, w).forEach((l) => {
        if (align === "center") {
          lines.push(centerText(l, w));
        } else if (align === "right") {
          lines.push(padLeft(l, w));
        } else {
          lines.push(l);
        }
      });
    });
  };

  const pushCenteredWrapped = (text: string, w: number) => {
    pushAlignedLines(text, "center", w);
  };

  const formatTwoCol = (left: string, right: string, w: number) => {
    const gap = w - left.length - right.length;
    if (gap >= 1) {
      return left + " ".repeat(gap) + right;
    }
    return `${left}\n${padLeft(right, w)}`;
  };

  const computeItemTotal = (it: InvoiceItem) => {
    const sub = (it.qty || 0) * Number(it.price || 0);
    const disc =
      it.discountType === "percentage"
        ? sub * ((it.discountValue || 0) / 100)
        : it.discountValue || 0;
    return Math.max(0, sub - disc);
  };

  const contactParts = [client?.phone?.trim(), client?.email?.trim()].filter(
    Boolean
  );

  const tokenValues: Record<string, string> = {
    clientName: client?.name || "",
    clientAddress: client?.address || "",
    clientPhone: client?.phone || "",
    clientEmail: client?.email || "",
    clientContact: contactParts.join(" - "),
    invoiceNumber: invoice?.invoiceNumber || "",
    date: invoice?.date || "",
    dateFormatted: formatDateIndonesian(invoice?.date),
    dueDate: invoice?.dueDate || "",
    dueDateFormatted: formatDateIndonesian(invoice?.dueDate),
    customerName: invoice?.customerName || "",
    customerAddress: invoice?.customerAddress || "",
    notes: invoice?.notes?.trim() || "",
    subtotal: formatNoSpace(invoice?.subtotal || 0),
    ppnAmount: formatNoSpace(invoice?.ppnAmount || 0),
    grandTotal: formatNoSpace(invoice?.grandTotal || invoice?.total || 0),
  };

  const replaceTokens = (raw?: string) => {
    if (!raw) return "";
    return raw.replace(/{{(\w+)}}/g, (_m, key: string) => tokenValues[key] ?? "");
  };

  const pushItemsList = () => {
    (invoice?.items || []).forEach((it: InvoiceItem) => {
      const name =
        (it.itemName || it.name || "").replace(/\s+/g, " ").trim() || "-";
      wrapText(name, lineWidth).forEach((l) => lines.push(l));

      const qtyLabel = formatQtyWithUnit(it.qty || "", it.unit);
      const price = formatNoSpace(Number(it.price || 0));
      const total = formatNoSpace(computeItemTotal(it));
      lines.push(formatTwoCol(`${qtyLabel} x ${price}`, total, lineWidth));
      if (it.discountValue && it.discountValue > 0) {
        const discLabel =
          it.discountType === "percentage"
            ? `${it.discountValue}%`
            : formatNoSpace(it.discountValue);
        lines.push(`  Diskon: ${discLabel}`);
      }
    });
  };

  // Custom Visual Template mode: render exact block order, visibility, labels & custom copy
  const visualBlocks = layout?.visualConfig?.blocks;
  if (visualBlocks && visualBlocks.length > 0) {
    const visibleBlocks = visualBlocks.filter((b: TemplateBlock) => b.visible);

    visibleBlocks.forEach((block: TemplateBlock) => {
      switch (block.type) {
        case "header": {
          const headerAlign = block.align || "center";
          if (block.showName !== false && client?.name) {
            pushAlignedLines(client.name, headerAlign, lineWidth);
          }
          if (block.tagline?.trim()) {
            pushAlignedLines(
              replaceTokens(block.tagline),
              headerAlign,
              lineWidth
            );
          }
          if (block.showAddress !== false && client?.address?.trim()) {
            pushAlignedLines(client.address, headerAlign, lineWidth);
          }
          if (block.showContact !== false && contactParts.length > 0) {
            pushAlignedLines(
              contactParts.join(" - "),
              headerAlign,
              lineWidth
            );
          }
          break;
        }

        case "title": {
          const titleAlign = block.align || "center";
          const heading = replaceTokens(block.heading || "NOTA TAGIHAN").trim();
          const subheading = replaceTokens(block.subheading).trim();
          if (heading) pushAlignedLines(heading, titleAlign, lineWidth);
          if (subheading) pushAlignedLines(subheading, titleAlign, lineWidth);
          break;
        }

        case "divider": {
          const ch =
            block.dividerStyle === "solid"
              ? "="
              : block.dividerStyle === "dotted"
                ? "."
                : "-";
          lines.push(ch.repeat(lineWidth));
          break;
        }

        case "meta": {
          const noLabel = (block.invoiceNoLabel || "No. Tagihan").trim();
          const dateLabel = (block.dateLabel || "Tanggal").trim();
          const dueLabel = (block.dueDateLabel || "Jatuh Tempo").trim();
          const custLabel = (block.customerLabel || "Pelanggan").trim();

          pushAlignedLines(
            `${noLabel}: ${invoice?.invoiceNumber || ""}`,
            "left",
            lineWidth
          );
          pushAlignedLines(
            `${dateLabel}: ${invoice?.date || ""}`,
            "left",
            lineWidth
          );
          if (invoice?.dueDate) {
            pushAlignedLines(
              `${dueLabel}: ${invoice.dueDate}`,
              "left",
              lineWidth
            );
          }
          if (invoice?.customerName?.trim()) {
            pushAlignedLines(
              `${custLabel}: ${invoice.customerName.trim()}`,
              "left",
              lineWidth
            );
          }
          if (invoice?.customerAddress?.trim()) {
            pushAlignedLines(invoice.customerAddress, "left", lineWidth);
          }
          break;
        }

        case "items": {
          pushItemsList();
          break;
        }

        case "totals": {
          const subLbl = (block.subtotalLabel || "Subtotal").trim();
          const ppnLbl = (block.ppnLabel || "PPN (11%)").trim();
          const grandLbl = (block.grandTotalLabel || "Total").trim();

          if (typeof invoice?.subtotal !== "undefined") {
            lines.push(
              formatTwoCol(
                subLbl,
                formatNoSpace(invoice.subtotal || 0),
                lineWidth
              )
            );
          }
          if (invoice?.usePpn) {
            lines.push(
              formatTwoCol(
                ppnLbl,
                formatNoSpace(invoice.ppnAmount || 0),
                lineWidth
              )
            );
          }
          lines.push(
            formatTwoCol(
              grandLbl,
              formatNoSpace(invoice?.grandTotal || invoice?.total || 0),
              lineWidth
            )
          );
          break;
        }

        case "paid_stamp": {
          if (invoice?.status === "paid" || invoice?.isPaid) {
            const stamp = replaceTokens(
              block.stampText || "*** LUNAS ***"
            ).trim();
            if (stamp) {
              pushBlankIfNeeded();
              pushAlignedLines(stamp, "center", lineWidth);
              lines.push("");
            }
          }
          break;
        }

        case "notes": {
          const invNotes = invoice?.notes?.trim() || "";
          const extraNote = replaceTokens(block.extraNote).trim();
          if (invNotes || extraNote) {
            pushBlankIfNeeded();
            const label = (block.notesLabel || "Catatan:").trim();
            if (label) lines.push(label);
            if (invNotes) pushAlignedLines(invNotes, "left", lineWidth);
            if (extraNote) pushAlignedLines(extraNote, "left", lineWidth);
          }
          break;
        }

        case "custom_text": {
          const heading = replaceTokens(block.heading).trim();
          const body = replaceTokens(block.body).trim();
          if (heading || body) {
            pushBlankIfNeeded();
            const textAlign = block.align || "left";
            if (heading) pushAlignedLines(heading, textAlign, lineWidth);
            if (body) pushAlignedLines(body, textAlign, lineWidth);
          }
          break;
        }

        case "signature": {
          const leftLbl = (block.leftSignLabel || "Penerima").trim();
          const rightLbl = (block.rightSignLabel || "Hormat Kami").trim();
          const rightName = replaceTokens(block.rightSignName).trim();
          const lineLen = Math.min(12, Math.max(8, Math.floor(lineWidth / 2) - 3));
          const sigSlot = `(${".".repeat(lineLen)})`;

          pushBlankIfNeeded();
          lines.push(formatTwoCol(leftLbl, rightLbl, lineWidth));
          lines.push("");
          lines.push("");
          lines.push(formatTwoCol(sigSlot, sigSlot, lineWidth));
          if (rightName) {
            lines.push(padLeft(rightName, lineWidth));
          }
          break;
        }

        case "footer": {
          const body = replaceTokens(block.body || "Terima kasih!").trim();
          if (body) {
            pushBlankIfNeeded();
            pushAlignedLines(body, block.align || "center", lineWidth);
          }
          break;
        }
      }
    });

    while (lines.length > 0 && lines[lines.length - 1] === "") {
      lines.pop();
    }
    return lines.join("\n");
  }

  // System default thermal layout
  if (client?.name) pushCenteredWrapped(client.name, lineWidth);
  if (client?.address) pushCenteredWrapped(client.address, lineWidth);
  if (client?.phone) pushCenteredWrapped(`Tel: ${client.phone}`, lineWidth);
  lines.push("-".repeat(lineWidth));
  lines.push(`No: ${invoice?.invoiceNumber || ""}`);
  lines.push(`Tanggal: ${invoice?.date || ""}`);
  if (invoice?.dueDate) lines.push(`Jatuh Tempo: ${invoice.dueDate}`);
  if (invoice?.customerName) lines.push(`Kepada: ${invoice.customerName}`);
  if (invoice?.customerAddress) {
    wrapText(invoice.customerAddress, lineWidth).forEach((l) => lines.push(l));
  }
  lines.push("-".repeat(lineWidth));

  pushItemsList();

  lines.push("-".repeat(lineWidth));
  if (typeof invoice?.subtotal !== "undefined") {
    lines.push(
      formatTwoCol(
        "Subtotal",
        formatNoSpace(invoice.subtotal || 0),
        lineWidth
      )
    );
  }
  if (invoice?.usePpn) {
    lines.push(
      formatTwoCol(
        "PPN (11%)",
        formatNoSpace(invoice.ppnAmount || 0),
        lineWidth
      )
    );
  }
  lines.push(
    formatTwoCol(
      "Total",
      formatNoSpace(invoice?.grandTotal || invoice?.total || 0),
      lineWidth
    )
  );

  lines.push("");
  if (invoice?.notes) {
    lines.push("Catatan:");
    const noteLines = wrapText(invoice.notes, lineWidth);
    noteLines.forEach((n) => lines.push(n));
    lines.push("");
  }

  if (invoice?.status === "paid" || invoice?.isPaid) {
    const stamp = "*** LUNAS ***";
    const leftPad = Math.max(0, Math.floor((lineWidth - stamp.length) / 2));
    lines.push("");
    lines.push(" ".repeat(leftPad) + stamp);
    lines.push("");
  }

  lines.push(centerText("Terima kasih!", lineWidth));

  return lines.join("\n");
}
