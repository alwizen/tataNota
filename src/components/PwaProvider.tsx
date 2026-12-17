"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { Download, RefreshCw, Share, PlusSquare, WifiOff, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

interface PwaContextType {
  canInstall: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  isOnline: boolean;
  hasUpdate: boolean;
  promptInstall: () => Promise<void>;
  openIosGuide: () => void;
  applyUpdate: () => void;
}

const PwaContext = createContext<PwaContextType>({
  canInstall: false,
  isInstalled: false,
  isIOS: false,
  isOnline: true,
  hasUpdate: false,
  promptInstall: async () => {},
  openIosGuide: () => {},
  applyUpdate: () => {},
});

export const usePwa = () => useContext(PwaContext);

const emptySubscribe = () => () => {};

function subscribeOnline(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

function subscribeStandalone(callback: () => void) {
  const query = window.matchMedia("(display-mode: standalone)");
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

function getStandaloneSnapshot(): boolean {
  const iosStandalone =
    "standalone" in window.navigator &&
    Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);
  return window.matchMedia("(display-mode: standalone)").matches || iosStandalone;
}

function getIsIOSSnapshot(): boolean {
  return /iPad|iPhone|iPod/.test(window.navigator.userAgent) && !("MSStream" in window);
}

export function PwaProvider({ children }: { children: React.ReactNode }) {
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [installedViaPrompt, setInstalledViaPrompt] = useState(false);
  const [hasUpdate, setHasUpdate] = useState(false);
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);
  const [showIosGuide, setShowIosGuide] = useState(false);

  const isOnline = useSyncExternalStore(
    subscribeOnline,
    () => window.navigator.onLine,
    () => true
  );

  const isStandalone = useSyncExternalStore(
    subscribeStandalone,
    getStandaloneSnapshot,
    () => false
  );

  const isIOS = useSyncExternalStore(
    emptySubscribe,
    getIsIOSSnapshot,
    () => false
  );

  const isInstalled = isStandalone || installedViaPrompt;

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const handleAppInstalled = () => {
      setInstalledViaPrompt(true);
      setDeferredPrompt(null);
    };
    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .then((registration) => {
          if (registration.waiting) {
            setWaitingWorker(registration.waiting);
            setHasUpdate(true);
          }

          registration.addEventListener("updatefound", () => {
            const newWorker = registration.installing;
            if (!newWorker) return;
            newWorker.addEventListener("statechange", () => {
              if (
                newWorker.state === "installed" &&
                navigator.serviceWorker.controller
              ) {
                setWaitingWorker(newWorker);
                setHasUpdate(true);
              }
            });
          });
        })
        .catch((err) => {
          console.error("Service worker registration failed:", err);
        });
    }

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleBeforeInstallPrompt
      );
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  const promptInstall = useCallback(async () => {
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setInstalledViaPrompt(true);
      }
      setDeferredPrompt(null);
    } else if (isIOS && !isInstalled) {
      setShowIosGuide(true);
    }
  }, [deferredPrompt, isIOS, isInstalled]);

  const applyUpdate = useCallback(() => {
    if (waitingWorker) {
      waitingWorker.postMessage({ type: "SKIP_WAITING" });
    }
    window.location.reload();
  }, [waitingWorker]);

  const canInstall = !isInstalled && (Boolean(deferredPrompt) || isIOS);

  return (
    <PwaContext.Provider
      value={{
        canInstall,
        isInstalled,
        isIOS,
        isOnline,
        hasUpdate,
        promptInstall,
        openIosGuide: () => setShowIosGuide(true),
        applyUpdate,
      }}
    >
      {children}

      {/* Offline Status Pill */}
      {!isOnline && (
        <div className="fixed top-3 left-1/2 z-[60] -translate-x-1/2 print:hidden">
          <div className="flex items-center gap-2 rounded-full border border-amber-300/60 bg-amber-50/95 px-3.5 py-1.5 text-xs font-semibold text-amber-800 shadow-lg backdrop-blur-md dark:border-amber-500/30 dark:bg-amber-950/90 dark:text-amber-200">
            <WifiOff className="h-3.5 w-3.5" />
            <span>Mode Offline — data lokal tetap tersedia</span>
          </div>
        </div>
      )}

      {/* SW Update Toast */}
      {hasUpdate && (
        <div className="fixed bottom-24 right-4 z-[60] md:bottom-6 print:hidden">
          <div className="flex items-center gap-3 rounded-2xl border border-teal-200/80 bg-white/95 px-4 py-3 shadow-xl backdrop-blur-md dark:border-teal-800/60 dark:bg-slate-900/95">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-400">
              <RefreshCw className="h-4 w-4" />
            </div>
            <div className="text-xs">
              <p className="font-semibold text-slate-900 dark:text-white">
                Pembaruan tersedia
              </p>
              <p className="text-slate-500 dark:text-slate-400">
                Muat ulang untuk versi TataNota terbaru
              </p>
            </div>
            <button
              type="button"
              onClick={applyUpdate}
              className="rounded-lg bg-teal-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-teal-700"
            >
              Perbarui
            </button>
          </div>
        </div>
      )}

      {/* iOS Add to Home Screen Guide Modal */}
      {showIosGuide && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/60 p-4 backdrop-blur-sm sm:items-center print:hidden">
          <div className="w-full max-w-sm rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/icons/icon-192x192.png"
                  alt="TataNota"
                  className="h-11 w-11 rounded-2xl border border-slate-200 shadow-sm dark:border-slate-700"
                />
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Pasang TataNota
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Akses cepat langsung dari layar utama iOS
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowIosGuide(false)}
                className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
                aria-label="Tutup panduan"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <ol className="mt-5 space-y-3 text-sm text-slate-600 dark:text-slate-300">
              <li className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-100 text-sky-600 dark:bg-sky-900/40 dark:text-sky-400">
                  <Share className="h-4 w-4" />
                </span>
                <span>
                  Ketuk tombol <strong>Bagikan (Share)</strong> di bilah bawah Safari.
                </span>
              </li>
              <li className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-teal-100 text-teal-600 dark:bg-teal-900/40 dark:text-teal-400">
                  <PlusSquare className="h-4 w-4" />
                </span>
                <span>
                  Pilih <strong>Tambah ke Layar Utama</strong> (Add to Home Screen).
                </span>
              </li>
              <li className="flex items-center gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/70">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-400">
                  <Download className="h-4 w-4" />
                </span>
                <span>
                  Ketuk <strong>Tambah</strong> di pojok kanan atas untuk menyelesaikan.
                </span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIosGuide(false)}
              className="mt-5 w-full rounded-xl bg-gradient-to-r from-teal-600 to-sky-600 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:brightness-110"
            >
              Mengerti
            </button>
          </div>
        </div>
      )}
    </PwaContext.Provider>
  );
}
