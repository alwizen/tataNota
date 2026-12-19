"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { usePwa } from "@/components/PwaProvider";
import {
  LayoutDashboard,
  Users,
  FileText,
  Package,
  LayoutTemplate,
  LogOut,
  Plus,
  Download,
  Smartphone,
  ChevronDown,
  UserPen,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ThemeToggle";
import { EditProfileModal } from "@/components/EditProfileModal";
import { useEffect, useRef, useState } from "react";

const navigation = [
  { name: "Beranda", href: "/dashboard", icon: LayoutDashboard },
  { name: "Klien", href: "/dashboard/clients", icon: Users },
  { name: "Tagihan", href: "/dashboard/invoices", icon: FileText },
  { name: "Katalog", href: "/dashboard/catalog", icon: Package },
  { name: "Template", href: "/dashboard/layouts", icon: LayoutTemplate },
];

const mobileBottomNav = [
  { name: "Beranda", href: "/dashboard", icon: LayoutDashboard },
  { name: "Klien", href: "/dashboard/clients", icon: Users },
  { name: "Tagihan", href: "/dashboard/invoices", icon: FileText },
  { name: "Template", href: "/dashboard/layouts", icon: LayoutTemplate },
];

export function Sidebar() {
  const pathname = usePathname();
  const { signOut, user, displayName } = useAuth();
  const { canInstall, promptInstall } = usePwa();
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [desktopProfileMenuOpen, setDesktopProfileMenuOpen] = useState(false);
  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const desktopMenuRef = useRef<HTMLDivElement>(null);

  const userName = displayName || user?.displayName || "Pengguna";

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setProfileMenuOpen(false);
      }
      if (
        desktopMenuRef.current &&
        !desktopMenuRef.current.contains(e.target as Node)
      ) {
        setDesktopProfileMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMobileLogout = () => {
    setProfileMenuOpen(false);
    if (window.confirm("Yakin ingin keluar dari akun TataNota?")) {
      signOut();
    }
  };

  const isRouteActive = (href: string) =>
    href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(href);

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden h-screen w-[264px] shrink-0 flex-col border-r border-slate-200/80 bg-white dark:border-slate-800/80 dark:bg-slate-900 md:flex print:hidden">
        {/* Brand Header */}
        <div className="flex h-16 shrink-0 items-center border-b border-slate-100 px-5 dark:border-slate-800/80">
          <Link href="/dashboard" className="flex items-center gap-2.5 focus:outline-none">
            <img
              src="/logo.svg"
              alt="TataNota"
              className="h-9 w-auto object-contain dark:hidden"
            />
            <img
              src="/dark.svg"
              alt="TataNota"
              className="hidden h-9 w-auto object-contain dark:block"
            />
          </Link>
        </div>

        {/* Quick CTA + Navigation */}
        <div className="flex flex-1 flex-col overflow-y-auto px-3.5 py-5 custom-scrollbar">
          <Link
            href="/dashboard/invoices/new"
            className="mb-6 flex items-center justify-center gap-2 rounded-xl bg-pink-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm shadow-pink-600/25 transition-all hover:bg-pink-700 active:scale-[0.98]"
          >
            <Plus className="h-4 w-4 stroke-[2.5]" />
            Buat Tagihan
          </Link>

          <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Menu Utama
          </p>
          <nav className="flex-1 space-y-1">
            {navigation.map((item) => {
              const active = isRouteActive(item.href);

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    "group relative flex items-center rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
                    active
                      ? "bg-pink-50/90 text-pink-700 font-semibold dark:bg-pink-500/10 dark:text-pink-300"
                      : "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100"
                  )}
                >
                  {active && (
                    <span className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-gradient-to-b from-pink-500 to-pink-600" />
                  )}
                  <item.icon
                    className={cn(
                      "mr-3 h-[18px] w-[18px] shrink-0 transition-colors",
                      active
                        ? "text-pink-600 dark:text-pink-400"
                        : "text-slate-400 group-hover:text-slate-600 dark:text-slate-500 dark:group-hover:text-slate-300"
                    )}
                    aria-hidden="true"
                  />
                  {item.name}
                </Link>
              );
            })}
          </nav>

          {/* Install PWA Banner inside sidebar */}
          {canInstall && (
            <div className="mt-4 rounded-2xl border border-pink-200/70 bg-gradient-to-br from-pink-50/90 to-pink-100/60 p-3.5 dark:border-pink-500/20 dark:from-pink-950/50 dark:to-pink-900/30">
              <div className="flex items-start gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-pink-600 text-white shadow-xs">
                  <Smartphone className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">
                    Pasang Aplikasi
                  </p>
                  <p className="mt-0.5 text-[11px] leading-snug text-slate-600 dark:text-slate-400">
                    Akses lebih cepat & tetap siap saat offline.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={promptInstall}
                className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition-all hover:bg-slate-800 dark:bg-pink-500 dark:text-slate-950 dark:hover:bg-pink-400"
              >
                <Download className="h-3.5 w-3.5" />
                Pasang Sekarang
              </button>
            </div>
          )}
        </div>

        {/* User Footer */}
        <div
          ref={desktopMenuRef}
          className="relative border-t border-slate-100 p-3.5 dark:border-slate-800/80"
        >
          {desktopProfileMenuOpen && (
            <div className="absolute bottom-full left-3.5 right-3.5 z-50 mb-2 origin-bottom rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-xl shadow-slate-900/15 dark:border-slate-800 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => {
                  setDesktopProfileMenuOpen(false);
                  setEditProfileOpen(true);
                }}
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-pink-50 hover:text-pink-700 dark:text-slate-200 dark:hover:bg-pink-500/10 dark:hover:text-pink-300"
              >
                <UserPen className="h-4 w-4" aria-hidden="true" />
                Edit Profil
              </button>
              <button
                type="button"
                onClick={() => {
                  setDesktopProfileMenuOpen(false);
                  signOut();
                }}
                className="mt-0.5 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Keluar Akun
              </button>
            </div>
          )}

          <div className="flex items-center gap-2 rounded-xl bg-slate-50/80 p-2 dark:bg-slate-800/50">
            <button
              type="button"
              onClick={() => setDesktopProfileMenuOpen((v) => !v)}
              aria-expanded={desktopProfileMenuOpen}
              aria-label="Menu akun"
              className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg p-0.5 text-left transition-colors hover:bg-slate-100/80 dark:hover:bg-slate-700/50"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-pink-600 text-sm font-bold text-white ring-2 ring-white dark:ring-slate-900">
                {user?.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt="Profil"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <span>{userName[0]?.toUpperCase() || "U"}</span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {userName}
                </p>
                <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                  {user?.email}
                </p>
              </div>
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform",
                  desktopProfileMenuOpen && "rotate-180 text-pink-500"
                )}
              />
            </button>
            <ThemeToggle />
          </div>
        </div>
      </aside>

      {/* Mobile Sticky Top Header */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-slate-200/80 bg-white/85 backdrop-blur-xl pt-safe dark:border-slate-800/80 dark:bg-slate-900/85 md:hidden print:hidden">
        <div className="flex h-14 items-center justify-between px-4">
          <Link href="/dashboard" className="flex items-center">
            <img
              src="/logo.svg"
              alt="TataNota"
              className="h-7 w-auto object-contain dark:hidden"
            />
            <img
              src="/dark.svg"
              alt="TataNota"
              className="hidden h-7 w-auto object-contain dark:block"
            />
          </Link>

          <div className="flex items-center gap-1.5">
            <Link
              href="/dashboard/catalog"
              className={cn(
                "inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-semibold transition-colors",
                isRouteActive("/dashboard/catalog")
                  ? "bg-pink-50 text-pink-700 ring-1 ring-pink-500/20 dark:bg-pink-500/15 dark:text-pink-300"
                  : "border border-slate-200/80 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              )}
              aria-label="Katalog Barang & Jasa"
            >
              <Package className="h-3.5 w-3.5" />
              <span>Katalog</span>
            </Link>

            {canInstall && (
              <button
                type="button"
                onClick={promptInstall}
                className="inline-flex items-center gap-1.5 rounded-xl bg-pink-50 px-2.5 py-1.5 text-xs font-semibold text-pink-700 ring-1 ring-pink-500/20 transition-colors hover:bg-pink-100 dark:bg-pink-500/15 dark:text-pink-300"
              >
                <Download className="h-3.5 w-3.5" />
                Pasang
              </button>
            )}

            <ThemeToggle className="h-8 w-8 rounded-lg" />

            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setProfileMenuOpen((v) => !v)}
                className="flex items-center gap-1 rounded-full border border-slate-200/80 bg-slate-50 p-0.5 pr-2 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
                aria-label="Menu akun"
              >
                <div className="flex h-7 w-7 items-center justify-center overflow-hidden rounded-full bg-pink-600 text-xs font-bold text-white">
                  {user?.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt="Profil"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <span>{userName[0]?.toUpperCase() || "U"}</span>
                  )}
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-60 origin-top-right rounded-2xl border border-slate-200/80 bg-white p-2 shadow-xl shadow-slate-900/10 dark:border-slate-800 dark:bg-slate-900">
                  <div className="border-b border-slate-100 px-3 py-2.5 dark:border-slate-800">
                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                      {userName}
                    </p>
                    <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                      {user?.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      setEditProfileOpen(true);
                    }}
                    className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-pink-50 hover:text-pink-700 dark:text-slate-200 dark:hover:bg-pink-500/10 dark:hover:text-pink-300"
                  >
                    <UserPen className="h-4 w-4" />
                    Edit Profil
                  </button>
                  <button
                    type="button"
                    onClick={handleMobileLogout}
                    className="mt-0.5 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-500/10"
                  >
                    <LogOut className="h-4 w-4" />
                    Keluar Akun
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Native-Style Bottom Tab Bar */}
      <nav
        aria-label="Navigasi utama"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/80 bg-white/90 backdrop-blur-xl pb-safe dark:border-slate-800/80 dark:bg-slate-900/90 md:hidden print:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5 items-center px-2 pt-1.5">
          {mobileBottomNav.slice(0, 2).map((item) => {
            const active = isRouteActive(item.href);
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[10px] font-semibold transition-colors",
                  active
                    ? "text-pink-600 dark:text-pink-400"
                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                )}
              >
                <item.icon
                  className={cn("h-5 w-5", active && "stroke-[2.25]")}
                  aria-hidden="true"
                />
                <span>{item.name}</span>
              </Link>
            );
          })}

          {/* Center Primary Create Button */}
          <div className="flex justify-center">
            <Link
              href="/dashboard/invoices/new"
              aria-label="Buat Tagihan Baru"
              className="-mt-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-pink-600 text-white shadow-lg shadow-pink-600/30 ring-4 ring-white transition-transform active:scale-95 dark:ring-slate-900"
            >
              <Plus className="h-6 w-6 stroke-[2.5]" />
            </Link>
          </div>

          {mobileBottomNav.slice(2).map((item) => {
            const active = isRouteActive(item.href);
            return (
              <Link
                key={item.name}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[10px] font-semibold transition-colors",
                  active
                    ? "text-pink-600 dark:text-pink-400"
                    : "text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                )}
              >
                <item.icon
                  className={cn("h-5 w-5", active && "stroke-[2.25]")}
                  aria-hidden="true"
                />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </div>
      </nav>
      <EditProfileModal
        isOpen={editProfileOpen}
        onClose={() => setEditProfileOpen(false)}
      />
    </>
  );
}
