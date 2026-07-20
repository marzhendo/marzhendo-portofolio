export type DemoType = "live-embed" | "showcase-only";

export interface Project {
  slug: string;
  title: string;
  year: string;
  description: string;
  stack: string[];
  demoType: DemoType;
  demoUrl?: string;
  screenshots?: string[];
  repoUrl: string;
}

export const projects: Project[] = [
  {
    slug: "get-ur-ats",
    title: "get-ur-ats",
    year: "2026",
    description: "An ATS-friendly resume builder and analyzer to help job seekers bypass automated screening systems.",
    stack: ["Next.js", "React", "Tailwind CSS", "Vercel"],
    demoType: "live-embed",
    demoUrl: "https://get-ur-ats.vercel.app/",
    repoUrl: "https://github.com/marzhendo/get-ur-ats"
  },
  {
    slug: "perintis",
    title: "Perintis",
    year: "2026",
    description: "An AI-powered application. Demonstrating scalable backend API integration and rate-limiting.",
    stack: ["FastAPI", "Python", "Next.js", "Gemini AI"],
    demoType: "live-embed",
    screenshots: [],
    demoUrl: "https://perintis-umkm.web.app/",
    repoUrl: "https://github.com/marzhendo/perintis"
  },
  {
    slug: "toko-jadi-pos",
    title: "Toko Jadi POS",
    year: "2026",
    description: "Point of Sale application designed for small businesses with inventory and cash flow management.",
    stack: ["Laravel", "Vue", "Tailwind CSS"],
    demoType: "showcase-only",
    screenshots: [
      "/screenshots/toko-jadi-pos/welcome-page.png",
      "/screenshots/toko-jadi-pos/login-page.png",
      "/screenshots/toko-jadi-pos/dashboard.png",
      "/screenshots/toko-jadi-pos/kasir.png",
      "/screenshots/toko-jadi-pos/master-produk.png",
      "/screenshots/toko-jadi-pos/stok.png",
      "/screenshots/toko-jadi-pos/data-pelanggan.png",
      "/screenshots/toko-jadi-pos/manajemen-kasbon.png",
      "/screenshots/toko-jadi-pos/titipan-barang.png",
      "/screenshots/toko-jadi-pos/produk-terlaris.png",
      "/screenshots/toko-jadi-pos/riwayat-transaksi.png",
      "/screenshots/toko-jadi-pos/laporan-penjualan.png",
      "/screenshots/toko-jadi-pos/untung-rugi.png"
    ],
    repoUrl: "https://github.com/marzhendo/toko-jadi-pos"
  },
  {
    slug: "hmif-erp",
    title: "HMIF ERP",
    year: "2026",
    description: "Internal ERP system for a student organization — covering member management, financial tracking, inventory, and event pipelines.",
    stack: ["Laravel 11", "Blade", "Tailwind", "MySQL", "Spatie"],
    demoType: "showcase-only",
    screenshots: [
      "/screenshots/hmif-erp/login-page.png",
      "/screenshots/hmif-erp/dashboard.png",
      "/screenshots/hmif-erp/dashboard-visualisasi.png",
      "/screenshots/hmif-erp/events.png",
      "/screenshots/hmif-erp/finance.png",
      "/screenshots/hmif-erp/inventory.png",
      "/screenshots/hmif-erp/member.png",
      "/screenshots/hmif-erp/organization.png"
    ],
    repoUrl: "https://github.com/marzhendo/HMIF-ERP"
  },
  {
    slug: "purepress",
    title: "PurePress",
    year: "2026",
    description: "High-performance, 100% offline desktop application for image and PDF compression. Fast, local, and privacy-first.",
    stack: ["Go", "Wails v2", "React", "Ghostscript"],
    demoType: "showcase-only",
    screenshots: [
      "/screenshots/purepress/dashboard.png",
      "/screenshots/purepress/batch-processing.png"
    ],
    repoUrl: "https://github.com/marzhendo/PurePress"
  },
  {
    slug: "vaultkey",
    title: "VaultKey",
    year: "2026",
    description: "Zero-knowledge local password manager. Credentials stay on your machine, encrypted with AES-256-GCM and Argon2id. No cloud, no compromise.",
    stack: ["Tauri", "Rust", "React", "SQLite"],
    demoType: "showcase-only",
    screenshots: [
      "/screenshots/vaultkey/setup.png",
      "/screenshots/vaultkey/dashboard.png",
      "/screenshots/vaultkey/add-entry.png",
      "/screenshots/vaultkey/generator.png"
    ],
    repoUrl: "https://github.com/marzhendo/VaultKey"
  }
];
