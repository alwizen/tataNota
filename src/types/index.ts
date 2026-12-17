import type { Timestamp } from "firebase/firestore";

export interface InvoiceItem {
  id: string;
  itemName: string;
  name?: string;
  qty: number;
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

export interface LayoutTemplateDoc {
  id: string;
  userId?: string;
  name: string;
  type: "A4_half_page" | "thermal_58mm";
  templateHtml: string;
  templateCss: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface Invoice {
  id: string;
  userId?: string;
  clientId: string;
  invoiceNumber: string;
  date: string;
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
