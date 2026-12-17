"use client";

export function isIOSDevice(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return false;
  }
  const ua = navigator.userAgent;
  const isClassicIOS = /iPad|iPhone|iPod/.test(ua);
  const isIPadOS =
    navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  return isClassicIOS || isIPadOS;
}

interface BluetoothCharacteristicLike {
  properties: {
    write?: boolean;
    writeWithoutResponse?: boolean;
  };
  writeValueWithoutResponse?: (data: BufferSource) => Promise<void>;
  writeValue: (data: BufferSource) => Promise<void>;
}

interface BluetoothServiceLike {
  getCharacteristics: () => Promise<BluetoothCharacteristicLike[]>;
}

interface BluetoothRemoteGATTServerLike {
  connect: () => Promise<BluetoothRemoteGATTServerLike>;
  disconnect: () => void;
  connected: boolean;
  getPrimaryServices: () => Promise<BluetoothServiceLike[]>;
}

interface BluetoothDeviceLike {
  id: string;
  name?: string;
  gatt?: BluetoothRemoteGATTServerLike;
}

interface NavigatorBluetoothLike {
  requestDevice: (options: {
    filters?: Array<{ services: string[] }>;
    acceptAllDevices?: boolean;
    optionalServices?: string[];
  }) => Promise<BluetoothDeviceLike>;
}

// Common GATT service UUIDs used by 58mm / 80mm BLE thermal printers
const THERMAL_SERVICE_UUIDS = [
  "000018f0-0000-1000-8000-00805f9b34fb",
  "0000ff00-0000-1000-8000-00805f9b34fb",
  "49535343-fe7d-4ae5-8fa9-9fafd205e455",
  "e7810a71-73ae-499d-8c15-faa9aef0c3f2",
  "0000ae30-0000-1000-8000-00805f9b34fb",
  "0000ffe0-0000-1000-8000-00805f9b34fb",
];

let cachedDevice: BluetoothDeviceLike | null = null;

export function supportsWebBluetooth(): boolean {
  if (typeof navigator === "undefined") return false;
  return (
    typeof (navigator as Navigator & { bluetooth?: NavigatorBluetoothLike })
      .bluetooth !== "undefined"
  );
}

/**
 * Encodes plain receipt text into standard ESC/POS byte stream
 * (Initialize printer -> Left align -> ASCII text -> Feed 4 lines -> Partial cut)
 */
export function encodeEscPosReceipt(text: string): Uint8Array {
  // Normalize special characters so basic thermal printers never print garbled symbols
  const safeText = text
    .replace(/\u00A0/g, " ")
    .replace(/[•·]/g, "-")
    .replace(/[“”]/g, '"')
    .replace(/[‘’]/g, "'")
    .replace(/—/g, "-");

  const encoder = new TextEncoder();
  const bodyBytes = encoder.encode(`${safeText}\n\n\n\n`);

  const initCmd = new Uint8Array([0x1b, 0x40]); // ESC @ (Initialize)
  const alignLeftCmd = new Uint8Array([0x1b, 0x61, 0x00]); // ESC a 0
  const cutCmd = new Uint8Array([0x1d, 0x56, 0x42, 0x00]); // GS V 66 0 (Feed & partial cut)

  const out = new Uint8Array(
    initCmd.length + alignLeftCmd.length + bodyBytes.length + cutCmd.length
  );
  let offset = 0;
  out.set(initCmd, offset);
  offset += initCmd.length;
  out.set(alignLeftCmd, offset);
  offset += alignLeftCmd.length;
  out.set(bodyBytes, offset);
  offset += bodyBytes.length;
  out.set(cutCmd, offset);

  return out;
}

/**
 * Connects to a BLE thermal printer (Android Chrome, Desktop Chrome, or iOS Bluefy)
 * and streams ESC/POS chunks directly to the writable GATT characteristic.
 */
export async function printViaWebBluetooth(
  receiptText: string
): Promise<{ printerName: string }> {
  const bt = (navigator as Navigator & { bluetooth?: NavigatorBluetoothLike })
    .bluetooth;
  if (!bt) {
    throw new Error("WEB_BLUETOOTH_UNSUPPORTED");
  }

  let device = cachedDevice;
  if (!device || !device.gatt) {
    device = await bt.requestDevice({
      acceptAllDevices: true,
      optionalServices: THERMAL_SERVICE_UUIDS,
    });
    cachedDevice = device;
  }

  if (!device.gatt) {
    throw new Error("Perangkat Bluetooth tidak mendukung GATT.");
  }

  const server = device.gatt.connected
    ? device.gatt
    : await device.gatt.connect();

  const services = await server.getPrimaryServices();
  let writableChar: BluetoothCharacteristicLike | null = null;

  for (const service of services) {
    const chars = await service.getCharacteristics();
    for (const c of chars) {
      if (c.properties.writeWithoutResponse || c.properties.write) {
        writableChar = c;
        break;
      }
    }
    if (writableChar) break;
  }

  if (!writableChar) {
    throw new Error(
      "Karakteristik cetak tidak ditemukan pada printer Bluetooth ini."
    );
  }

  const payload = encodeEscPosReceipt(receiptText);
  // Small chunk size (100 bytes) + brief pause avoids buffer overflow on budget 58mm printers
  const CHUNK_SIZE = 100;
  for (let i = 0; i < payload.length; i += CHUNK_SIZE) {
    const chunk = payload.slice(i, i + CHUNK_SIZE);
    if (
      writableChar.properties.writeWithoutResponse &&
      writableChar.writeValueWithoutResponse
    ) {
      await writableChar.writeValueWithoutResponse(chunk);
    } else {
      await writableChar.writeValue(chunk);
    }
    await new Promise((resolve) => setTimeout(resolve, 25));
  }

  return { printerName: device.name || "Printer Thermal" };
}

export function clearCachedBluetoothPrinter(): void {
  if (cachedDevice?.gatt?.connected) {
    try {
      cachedDevice.gatt.disconnect();
    } catch {
      // ignore disconnect errors
    }
  }
  cachedDevice = null;
}

/**
 * Opens iOS / mobile native Share Sheet with the formatted receipt text
 * so users can forward straight to thermal printer apps without saving a .txt file.
 */
export async function shareThermalReceipt(
  receiptText: string,
  title: string
): Promise<boolean> {
  if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
    await navigator.share({
      title,
      text: receiptText,
    });
    return true;
  }
  return false;
}
