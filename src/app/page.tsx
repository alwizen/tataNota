"use client";

import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { usePwa } from "@/components/PwaProvider";
import { ThemeToggle } from "@/components/ThemeToggle";
import {
  ArrowRight,
  CheckCircle2,
  Download,
  FileText,
  Layers,
  Printer,
  Receipt,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Users,
  Wand2,
  WifiOff,
  Calculator,
  Bluetooth,
  Check,
  Heart,
} from "lucide-react";

const FEATURES = [
  {
    title: "Cetak A4 & Struk Thermal 57mm / 80mm",
    description:
      "Cetak PDF A4 yang rapi untuk keperluan kantor, atau kirim langsung ke printer kasir thermal 57mm & 80mm lewat Bluetooth ESC/POS, AirPrint, dan Share iOS.",
    icon: Printer,
    accent: "bg-pink-50 text-pink-600 dark:bg-pink-500/15 dark:text-pink-400",
  },
  {
    title: "Editor Template Drag & Drop",
    description:
      "Atur urutan bagian nota, warna merek, gaya huruf, info rekening transfer, hingga tanda tangan secara visual — tanpa perlu tahu HTML atau CSS.",
    icon: Wand2,
    accent: "bg-pink-50 text-pink-600 dark:bg-pink-500/15 dark:text-pink-400",
  },
  {
    title: "Manajemen Multi-Klien & Logo",
    description:
      "Kelola banyak profil usaha atau cabang dalam satu akun. Setiap klien dapat memiliki logo, alamat, kontak, dan template cetak default sendiri.",
    icon: Users,
    accent:
      "bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400",
  },
  {
    title: "Hitung Otomatis, Diskon & PPN 11%",
    description:
      "Format ribuan otomatis saat mengetik harga, dukungan diskon nominal (Rp) maupun persen (%), serta saklar PPN 11% yang langsung dihitung akurat.",
    icon: Calculator,
    accent:
      "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400",
  },
  {
    title: "Pantau Status Lunas & Duplikasi Cepat",
    description:
      "Tandai tagihan Lunas atau Draft dalam 1 klik dengan stempel LUNAS otomatis pada hasil cetak, pencarian instan, dan fitur duplikasi nota.",
    icon: Layers,
    accent:
      "bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400",
  },
  {
    title: "Mendukung PWA & Cache Offline",
    description:
      "Pasang TataNota ke layar utama HP Android, iOS, maupun Desktop. Data tetap tersimpan lokal sehingga cepat dibuka kapan saja.",
    icon: Smartphone,
    accent: "bg-red-50 text-red-600 dark:bg-red-500/15 dark:text-red-400",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Masuk & Tambahkan Profil Usaha",
    description:
      "Login cepat menggunakan akun Google tanpa kata sandi tambahan, lalu tambahkan profil klien beserta alamat dan logo usaha Anda.",
  },
  {
    step: "02",
    title: "Buat Tagihan dalam Hitungan Detik",
    description:
      "Pilih klien, masukkan daftar barang/jasa dengan format angka otomatis, tambahkan catatan rekening atau PPN 11% bila perlu.",
  },
  {
    step: "03",
    title: "Cetak A4, Thermal, atau Bagikan",
    description:
      "Pratinjau langsung hasil nota, lalu simpan sebagai PDF A4 profesional atau cetak langsung ke printer thermal 57mm maupun 80mm.",
  },
];

export default function LandingPage() {
  const { user, loading } = useAuth();
  const { canInstall, isInstalled, promptInstall } = usePwa();

  const primaryHref = user ? "/dashboard" : "/login";

  return (
    <div className="relative min-h-screen overflow-x-hidden bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-50">
      {/* Ambient Brand Gradient Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-44 left-1/2 h-[540px] w-[960px] -translate-x-1/2 rounded-full bg-gradient-to-r from-pink-400/20 via-pink-300/15 to-pink-500/20 blur-3xl dark:from-pink-500/15 dark:via-pink-400/10 dark:to-pink-600/15"
      />

      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/80 backdrop-blur-xl dark:border-slate-800/80 dark:bg-slate-950/80">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link href="/" className="flex items-center focus:outline-none">
            <img
              src="/logo.svg"
              alt="TataNota"
              className="h-8 w-auto object-contain dark:hidden sm:h-9"
            />
            <img
              src="/dark.svg"
              alt="TataNota"
              className="hidden h-8 w-auto object-contain dark:block sm:h-9"
            />
          </Link>

          <nav
            aria-label="Navigasi landing page"
            className="hidden items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300 md:flex"
          >
            <a
              href="#fitur"
              className="transition-colors hover:text-pink-600 dark:hover:text-pink-400"
            >
              Fitur
            </a>
            <a
              href="#cara-kerja"
              className="transition-colors hover:text-pink-600 dark:hover:text-pink-400"
            >
              Cara Kerja
            </a>
            <a
              href="#pwa"
              className="transition-colors hover:text-pink-600 dark:hover:text-pink-400"
            >
              Aplikasi PWA
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-2.5">
            {canInstall && (
              <button
                type="button"
                onClick={promptInstall}
                className="hidden items-center gap-1.5 rounded-xl border border-pink-200 bg-pink-50/80 px-3 py-2 text-xs font-semibold text-pink-700 transition-colors hover:bg-pink-100 dark:border-pink-500/30 dark:bg-pink-500/15 dark:text-pink-300 sm:inline-flex"
              >
                <Download className="h-3.5 w-3.5" />
                Pasang App
              </button>
            )}

            <ThemeToggle />

            {!loading && user ? (
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-xl bg-pink-600 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-pink-600/25 transition-all hover:bg-pink-700 sm:text-sm"
              >
                Buka Dasbor
                <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  className="hidden rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 sm:inline-flex"
                >
                  Masuk
                </Link>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-pink-600 px-4 py-2 text-xs font-semibold text-white shadow-sm shadow-pink-600/25 transition-all hover:bg-pink-700 sm:text-sm"
                >
                  Mulai Gratis
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative z-10 mx-auto max-w-6xl px-4 pt-12 pb-16 sm:px-6 sm:pt-16 lg:pt-20 lg:pb-24">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
          {/* Hero Copy */}
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-pink-200/80 bg-pink-50/90 px-3.5 py-1.5 text-xs font-semibold text-pink-700 shadow-2xs dark:border-pink-500/25 dark:bg-pink-500/10 dark:text-pink-300">
              <Sparkles className="h-3.5 w-3.5" />
              Invoice A4 &amp; Thermal 57/80mm · Siap Dipasang (PWA)
            </div>

            <h1 className="mt-6 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-5xl sm:leading-[1.12]">
              Buat &amp; Cetak Nota Bisnis{" "}
              <span className="bg-pink-600 hover:bg-pink-700 bg-clip-text text-transparent dark:from-pink-400 dark:to-pink-500">
                Lebih Cepat &amp; Profesional
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
              TataNota membantu UMKM, bengkel, toko, dan freelancer mengelola
              banyak klien, menyusun template nota secara drag &amp; drop tanpa
              koding, serta mencetak langsung ke PDF A4 maupun printer thermal
              57mm maupun 80mm.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href={primaryHref}
                className="inline-flex items-center justify-center gap-2 rounded-2xl bg-pink-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-pink-600/25 transition-all hover:-translate-y-0.5 hover:bg-pink-700 active:scale-[0.99]"
              >
                {user ? "Masuk ke Dasbor Anda" : "Mulai Buat Tagihan Gratis"}
                <ArrowRight className="h-4 w-4" />
              </Link>

              {canInstall ? (
                <button
                  type="button"
                  onClick={promptInstall}
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 shadow-xs transition-all hover:border-pink-300 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Download className="h-4 w-4 text-pink-600 dark:text-pink-400" />
                  Pasang di Perangkat
                </button>
              ) : (
                <a
                  href="#fitur"
                  className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 shadow-xs transition-all hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  Pelajari Fitur
                </a>
              )}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-pink-500" />
                Gratis digunakan
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-pink-500" />
                Login cepat via Google
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-pink-500" />
                Bisa dipakai di HP &amp; Laptop
              </span>
            </div>
          </div>

          {/* Hero Visual Mockup: Executive A4 Invoice + Floating Thermal Receipt */}
          <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
            {/* Soft Glow behind Mockup */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -inset-4 rounded-[36px] bg-gradient-to-tr from-pink-500/20 via-pink-400/15 to-pink-600/20 blur-2xl"
            />

            {/* Main A4 Invoice Preview Card */}
            <div className="relative rounded-3xl border border-slate-200/90 bg-white p-5 shadow-2xl shadow-slate-900/10 dark:border-slate-700/80 dark:bg-slate-900 sm:p-6">
              {/* Top Gradient Accent Bar (mirrors real A4 template!) */}
              <div className="mb-4 h-1.5 w-full rounded-full bg-gradient-to-r from-slate-900 via-pink-600 to-pink-500 dark:from-pink-400 dark:to-pink-500" />

              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-pink-600 text-xs font-extrabold text-white shadow-xs">
                    👋
                  </div>
                  <div>
                    <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                      solu8i project
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Jl. Otto Iskandardinata, Pekalongan · 0812-xxxx-xxxx
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs font-extrabold tracking-widest text-slate-900 dark:text-white">
                    INVOICE
                  </p>
                  <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700 ring-1 ring-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-300">
                    <Check className="h-2.5 w-2.5" />
                    LUNAS
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-200/80 bg-slate-50 px-3.5 py-2.5 text-[11px] dark:border-slate-800 dark:bg-slate-800/60">
                <div>
                  <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-400">
                    Ditagihkan Kepada
                  </span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    PT Mencari Cinta Sejati
                  </span>
                </div>
                <div className="text-right">
                  <span className="block font-mono font-bold text-slate-800 dark:text-slate-200">
                    INV-202612-0042
                  </span>
                  <span className="text-slate-500 dark:text-slate-400">
                    17 Desember 2026
                  </span>
                </div>
              </div>

              {/* Mini Table */}
              <div className="mt-4 overflow-hidden rounded-xl border border-slate-200/80 dark:border-slate-800">
                <div className="grid grid-cols-[1fr_auto_auto] gap-3 bg-slate-900 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-white dark:bg-slate-800">
                  <span>Deskripsi</span>
                  <span>Qty</span>
                  <span className="text-right">Jumlah</span>
                </div>
                <div className="divide-y divide-slate-100 text-xs dark:divide-slate-800">
                  <div className="grid grid-cols-[1fr_auto_auto] gap-3 px-3 py-2.5">
                    <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                      JASA FABRIKASI &amp; LAS
                    </span>
                    <span className="text-slate-500 tabular-nums">1</span>
                    <span className="font-semibold text-slate-900 tabular-nums dark:text-white">
                      Rp 1.500.000
                    </span>
                  </div>
                  <div className="grid grid-cols-[1fr_auto_auto] gap-3 bg-slate-50/70 px-3 py-2.5 dark:bg-slate-800/30">
                    <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                      BALL VALVE KUNINGAN 3&quot;
                    </span>
                    <span className="text-slate-500 tabular-nums">2</span>
                    <span className="font-semibold text-slate-900 tabular-nums dark:text-white">
                      Rp 4.200.000
                    </span>
                  </div>
                  <div className="grid grid-cols-[1fr_auto_auto] gap-3 px-3 py-2.5">
                    <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                      JASA PEMASANGAN
                    </span>
                    <span className="text-slate-500 tabular-nums">1</span>
                    <span className="font-semibold text-slate-900 tabular-nums dark:text-white">
                      Rp 850.000
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between rounded-xl bg-pink-50/80 px-3.5 py-2.5 ring-1 ring-pink-500/20 dark:bg-pink-500/10">
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  Total Akhir
                </span>
                <span className="text-base font-extrabold text-pink-700 tabular-nums dark:text-pink-300">
                  Rp 6.550.000
                </span>
              </div>

              {/* Floating Thermal Chip */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5 text-[11px] dark:border-slate-800">
                <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600 dark:text-slate-300">
                  <Receipt className="h-3.5 w-3.5 text-pink-600 dark:text-pink-400" />
                  Siap cetak A4, Thermal 57mm &amp; 80mm
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-pink-50 px-2.5 py-0.5 font-semibold text-pink-700 dark:bg-pink-500/15 dark:text-pink-300">
                  <Bluetooth className="h-3 w-3" />
                  ESC/POS Ready
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Highlights Strip */}
      <section className="border-y border-slate-200/80 bg-white/70 dark:border-slate-800/80 dark:bg-slate-900/50">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 lg:grid-cols-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pink-50 text-pink-600 dark:bg-pink-500/15 dark:text-pink-400">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                A4, 57mm &amp; 80mm
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                3 format cetak siap pakai
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-pink-50 text-pink-600 dark:bg-pink-500/15 dark:text-pink-400">
              <Wand2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                Drag &amp; Drop
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Edit nota tanpa koding
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400">
              <WifiOff className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                Offline-Ready
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Cache lokal &amp; PWA
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                Cloud Aman
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tersinkron per akun Google
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="fitur" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-pink-600 dark:text-pink-400">
            Fitur Lengkap
          </p>
          <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            Semua yang Anda butuhkan untuk mengelola nota harian
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-500 dark:text-slate-400 sm:text-base">
            Dirancang ringkas agar langsung bisa dipakai tim operasional maupun
            pemilik usaha tanpa perlu pelatihan rumit.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="group rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs transition-all duration-200 hover:-translate-y-1 hover:border-pink-300/70 hover:shadow-lg dark:border-slate-800/80 dark:bg-slate-900 dark:hover:border-pink-500/30"
            >
              <div
                className={`mb-4 flex h-11 w-11 items-center justify-center rounded-xl ${feature.accent}`}
              >
                <feature.icon className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works Section */}
      <section
        id="cara-kerja"
        className="border-y border-slate-200/80 bg-white/70 py-16 dark:border-slate-800/80 dark:bg-slate-900/40 sm:py-24"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-pink-600 dark:text-pink-400">
              Cara Kerja
            </p>
            <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Dari buat akun sampai cetak nota dalam 3 langkah
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
            {STEPS.map((item) => (
              <div
                key={item.step}
                className="relative rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs dark:border-slate-800/80 dark:bg-slate-900"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-pink-600 font-mono text-sm font-extrabold text-white shadow-xs">
                  {item.step}
                </span>
                <h3 className="mt-4 text-base font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PWA & Closing CTA Section */}
      <section id="pwa" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-slate-900 via-pink-950 to-slate-950 px-6 py-12 text-white shadow-2xl sm:px-12 sm:py-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage:
                "radial-gradient(rgba(255,255,255,0.45) 1px, transparent 1px)",
              backgroundSize: "22px 22px",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-pink-400/25 blur-3xl"
          />

          <div className="relative mx-auto max-w-3xl text-center">
            <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20 backdrop-blur">
              <img
                src="/fav.svg"
                alt="TataNota"
                className="h-10 w-10 object-contain"
              />
            </div>

            <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
              Siap merapikan nota dan tagihan usaha Anda?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Gunakan langsung lewat browser atau pasang sebagai aplikasi PWA di
              Android, iPhone/iPad, dan Desktop untuk akses 1 ketuk seperti
              aplikasi kasir native.
            </p>

            <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href={primaryHref}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-7 py-3.5 text-sm font-bold text-slate-900 shadow-lg transition-all hover:-translate-y-0.5 hover:bg-slate-100 sm:w-auto"
              >
                {user ? "Buka Dasbor Sekarang" : "Mulai Gratis Sekarang"}
                <ArrowRight className="h-4 w-4" />
              </Link>

              {canInstall && (
                <button
                  type="button"
                  onClick={promptInstall}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-white/25 bg-white/10 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur transition-colors hover:bg-white/20 sm:w-auto"
                >
                  <Download className="h-4 w-4" />
                  Pasang Aplikasi (PWA)
                </button>
              )}

              {isInstalled && (
                <span className="inline-flex items-center gap-1.5 rounded-2xl border border-emerald-400/30 bg-emerald-400/15 px-4 py-3 text-xs font-semibold text-emerald-200">
                  <CheckCircle2 className="h-4 w-4" />
                  Aplikasi sudah terpasang
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200/80 bg-white/70 dark:border-slate-800/80 dark:bg-slate-950">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 sm:flex-row sm:px-6">
          <p className="inline-flex flex-wrap items-center justify-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 sm:justify-start">
            <span>Dibuat dengan</span>
            <Heart
              className="h-3.5 w-3.5 fill-pink-500 text-pink-500"
              aria-label="cinta"
            />
            <span>di Tegal</span>
            <span>·</span>
            <a
              href="https://solu8i.tech"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-pink-600 transition-colors hover:text-pink-700 hover:underline dark:text-pink-400 dark:hover:text-pink-300"
            >
              solu8i.tech
            </a>
          </p>

          <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <a href="#fitur" className="hover:text-pink-600 dark:hover:text-pink-400">
              Fitur
            </a>
            <a
              href="#cara-kerja"
              className="hover:text-pink-600 dark:hover:text-pink-400"
            >
              Cara Kerja
            </a>
            <Link
              href={primaryHref}
              className="hover:text-pink-600 dark:hover:text-pink-400"
            >
              {user ? "Dasbor" : "Masuk"}
            </Link>
            <span>© {new Date().getFullYear()} TataNota</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
