import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "TataNota — Kelola Tagihan & Invoice",
    short_name: "TataNota",
    description:
      "Aplikasi pembuat dan pengelola tagihan modern untuk multi-klien dengan cetak A4 serta thermal 57mm & 80mm.",
    start_url: "/dashboard",
    scope: "/",
    id: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#0b1120",
    theme_color: "#db2777",
    lang: "id",
    categories: ["business", "finance", "productivity"],
    icons: [
      {
        src: "/icons/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icons/icon-maskable-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      {
        name: "Buat Tagihan Baru",
        short_name: "Buat Tagihan",
        description: "Buat tagihan atau nota baru dengan cepat",
        url: "/dashboard/invoices/new",
        icons: [{ src: "/icons/icon-192x192.png", sizes: "192x192" }],
      },
      {
        name: "Daftar Tagihan",
        short_name: "Tagihan",
        description: "Lihat dan cetak daftar tagihan",
        url: "/dashboard/invoices",
        icons: [{ src: "/icons/icon-192x192.png", sizes: "192x192" }],
      },
      {
        name: "Direktori Klien",
        short_name: "Klien",
        description: "Kelola data klien Anda",
        url: "/dashboard/clients",
        icons: [{ src: "/icons/icon-192x192.png", sizes: "192x192" }],
      },
    ],
  };
}
