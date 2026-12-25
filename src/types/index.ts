import type { Timestamp } from "firebase/firestore";

export interface InvoiceItem {
  id: string;
  itemName: string;
  name?: string;
  qty: number;
  unit?: string;
  price: number | "";
  discountType: "percentage" | "nominal";
  discountValue: number;
}

export interface Client {
  id: string;
  userId?: string;
  name: string;
  address: string;
  phone: string;
  email?: string;
  logoUrl?: string | null;
  defaultLayoutId?: string | null;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type TemplateBlockType =
  | "header"
  | "title"
  | "meta"
  | "items"
  | "totals"
  | "paid_stamp"
  | "notes"
  | "custom_text"
  | "signature"
  | "divider"
  | "footer";

export interface TemplateBlock {
  id: string;
  type: TemplateBlockType;
  visible: boolean;
  // Header options
  showLogo?: boolean;
  showName?: boolean;
  showAddress?: boolean;
  showContact?: boolean;
  tagline?: string;
  // Title / Footer / Custom text options
  heading?: string;
  subheading?: string;
  body?: string;
  align?: "left" | "center" | "right" | "justify";
  boxStyle?: "plain" | "tinted" | "accent";
  // Meta (recipient card) & Items (table) styles
  metaStyle?: "tinted" | "plain";
  tableStyle?: "colored" | "monochrome";
  // Meta labels
  invoiceNoLabel?: string;
  dateLabel?: string;
  dueDateLabel?: string;
  customerLabel?: string;
  // Items column labels
  colDesc?: string;
  colQty?: string;
  colPrice?: string;
  colTotal?: string;
  // Totals labels
  subtotalLabel?: string;
  ppnLabel?: string;
  grandTotalLabel?: string;
  // Paid stamp
  stampText?: string;
  stampStyle?: "watermark" | "badge" | "notice";
  paidNotice?: string;
  // Notes
  notesLabel?: string;
  extraNote?: string;
  // Signature
  leftSignLabel?: string;
  rightSignLabel?: string;
  rightSignName?: string;
  // Divider
  dividerStyle?: "solid" | "dashed" | "dotted";
}

export interface VisualTemplateColors {
  headerLine?: string;
  metaCard?: string;
  tableHeader?: string;
  tableRow?: string;
  footerLine?: string;
}

export interface VisualTemplateConfig {
  version: 1;
  accentColor: string;
  colors?: VisualTemplateColors;
  themeId?: string;
  logoGrayscale?: boolean;
  fontFamily: "sans" | "serif" | "mono";
  fontSize: "sm" | "md" | "lg";
  blocks: TemplateBlock[];
}

export type LayoutFormatType = "A4_half_page" | "thermal_58mm" | "thermal_80mm";

export interface LayoutTemplateDoc {
  id: string;
  userId?: string;
  name: string;
  type: LayoutFormatType;
  templateHtml: string;
  templateCss: string;
  visualConfig?: VisualTemplateConfig;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Invoice {
  id: string;
  userId?: string;
  clientId: string;
  invoiceNumber: string;
  date: string;
  dueDate?: string;
  customerName?: string;
  customerAddress?: string;
  notes?: string;
  usePpn?: boolean;
  items: InvoiceItem[];
  subtotal: number;
  ppnAmount: number;
  grandTotal: number;
  total?: number;
  status: "draft" | "paid";
  isPaid?: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface PrinterDevice {
  id: string;
  name: string;
  type: "thermal" | "other";
  selected?: boolean;
}

export interface CatalogItem {
  id: string;
  userId?: string;
  name: string;
  defaultPrice: number;
  clientId?: string | null;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}
