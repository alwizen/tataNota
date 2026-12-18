"use client";

import { useAuth } from "@/context/AuthContext";
import { usePwa } from "@/components/PwaProvider";
import { ThemeToggle } from "@/components/ThemeToggle";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Printer,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Download,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

export default function LoginPage() {
  const { user, signInWithGoogle, loading, authError } = useAuth();
  const { canInstall, promptInstall } = usePwa();
  const router = useRouter();
  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    if (user) {
      router.replace("/dashboard");
    }
  }, [user, router]);

  const handleGoogleSignIn = async () => {
    try {
      setSigningIn(true);
      await signInWithGoogle();
    } finally {
      setSigningIn(false);
    }
  };

  if (loading || user) {
    return null;
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-50 dark:bg-slate-950 transition-colors">
      {/* Subtle Ambient Brand Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-[480px] w-[720px] -translate-x-1/2 rounded-full bg-gradient-to-r from-pink-400/20 via-pink-300/15 to-pink-500/20 blur-3xl dark:from-pink-500/15 dark:via-pink-400/10 dark:to-pink-600/15"
      />

      {/* Floating Top Bar */}
      <div className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-4 pt-5 sm:px-6">
        <Link href="/" className="flex items-center gap-2 focus:outline-none">
          <img
            src="/logo.svg"
            alt="TataNota"
            className="h-8 w-auto object-contain dark:hidden"
          />
          <img
            src="/dark.svg"
            alt="TataNota"
            className="hidden h-8 w-auto object-contain dark:block"
          />
        </Link>
        <div className="flex items-center gap-2.5">
          {canInstall && (
            <button
              type="button"
              onClick={promptInstall}
              className="inline-flex items-center gap-1.5 rounded-xl border border-pink-200 bg-white/90 px-3 py-2 text-xs font-semibold text-pink-700 shadow-xs backdrop-blur transition-colors hover:bg-pink-50 dark:border-pink-500/30 dark:bg-slate-900/90 dark:text-pink-300 dark:hover:bg-pink-950/60"
            >
              <Download className="h-3.5 w-3.5" />
              Pasang Aplikasi
            </button>
          )}
          <ThemeToggle />
        </div>
      </div>

      {/* Main Split Card */}
      <div className="relative z-10 flex min-h-[calc(100vh-68px)] items-center justify-center px-4 py-8 sm:px-6 lg:px-8">
        <div className="w-full max-w-5xl overflow-hidden rounded-[28px] border border-slate-200/80 bg-white/90 shadow-2xl shadow-slate-900/8 backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-900/90 dark:shadow-black/40">
          <div className="grid lg:grid-cols-[1.1fr_0.9fr]">
            {/* Brand Hero Panel */}
            <div className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-slate-900 via-pink-950 to-slate-950 px-7 py-9 text-white sm:px-10 sm:py-12">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-20"
                style={{
                  backgroundImage:
                    "radial-gradient(rgba(255,255,255,0.45) 1px, transparent 1px)",
                  backgroundSize: "20px 20px",
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full bg-pink-400/25 blur-3xl"
              />

              <div className="relative">
                <div className="inline-flex items-center gap-2 rounded-full border border-pink-400/25 bg-pink-400/10 px-3.5 py-1 text-xs font-semibold text-pink-200 backdrop-blur">
                  <Sparkles className="h-3.5 w-3.5" />
                  Manajemen Nota & Invoice Modern
                </div>

                <h1 className="mt-6 text-2xl font-bold tracking-tight text-white sm:text-3xl leading-tight">
                  Buat, kelola, dan cetak tagihan bisnis Anda dalam hitungan detik.
                </h1>

                <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-300">
                  Dirancang untuk operasional harian multi-klien — dari cetak
                  kertas A4 hingga printer kasir thermal 57mm &amp; 80mm langsung dari
                  perangkat Anda.
                </p>
              </div>

              <div className="relative mt-8 space-y-3">
                <div className="flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-xs">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-pink-500/20 text-pink-300">
                    <Printer className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Cetak A4 &amp; Resi Thermal 57mm / 80mm
                    </p>
                    <p className="text-xs text-slate-300">
                      Dukung template kustom, Bluetooth thermal, dan ekspor TXT.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-xs">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-pink-500/20 text-pink-300">
                    <Smartphone className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Mendukung PWA & Mode Offline
                    </p>
                    <p className="text-xs text-slate-300">
                      Pasang langsung ke layar utama ponsel atau desktop Anda.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3.5 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 backdrop-blur-xs">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Tersinkronisasi Aman di Cloud
                    </p>
                    <p className="text-xs text-slate-300">
                      Data klien, tagihan, dan template tersimpan rapi per akun.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Sign-in Form Panel */}
            <div className="flex flex-col justify-center px-7 py-10 sm:px-10 lg:px-12">
              <div className="mb-8">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-pink-500/15 to-pink-400/10 ring-1 ring-pink-500/20">
                  <img
                    src="/fav.svg"
                    alt="TataNota"
                    className="h-8 w-8 object-contain"
                  />
                </div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-pink-600 dark:text-pink-400">
                  Selamat Datang
                </p>
                <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Masuk ke TataNota
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                  Gunakan akun Google Anda untuk mengakses dasbor tagihan dan
                  direktori klien.
                </p>
              </div>

              {authError && (
                <div className="mb-4 flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50/90 p-3.5 text-xs leading-relaxed text-red-700 dark:border-red-500/30 dark:bg-red-950/40 dark:text-red-300">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{authError}</span>
                </div>
              )}

              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={signingIn}
                className="group flex w-full items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-800 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-pink-300 hover:bg-slate-50/80 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-pink-500 focus:ring-offset-2 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:border-pink-500/50 dark:hover:bg-slate-700/80 dark:focus:ring-offset-slate-900"
              >
                {signingIn ? (
                  <Loader2 className="h-5 w-5 animate-spin text-pink-600 dark:text-pink-400" />
                ) : (
                  <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.79-.07-1.54-.19-2.27h-11.3v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                    />
                    <path
                      fill="#34A853"
                      d="M12.255 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96h-3.98v3.09C3.515 21.3 7.565 24 12.255 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.525 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62h-3.98a11.86 11.86 0 000 10.76l3.98-3.09z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12.255 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C18.205 1.19 15.495 0 12.255 0c-4.69 0-8.74 2.7-10.71 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                    />
                  </svg>
                )}
                <span>
                  {signingIn ? "Menghubungkan..." : "Lanjutkan dengan Google"}
                </span>
              </button>

              <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-slate-100 pt-6 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-pink-500" />
                  Gratis & cepat
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-pink-500" />
                  Tanpa kata sandi terpisah
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
