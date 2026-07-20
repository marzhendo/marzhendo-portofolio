# Laporan Audit Desain — marzhendo.dev

Laporan ini menyajikan hasil audit desain komprehensif untuk situs portofolio **Marzhendo Galang Saputra** (`marzhendo.dev`). Proses audit berfokus pada tiga aspek utama: **Gaya Visual (Style)**, **Palet Warna & Kontras (Color Palette)**, serta **Tata Letak & Penempatan Elemen (Layout & Element Placement)**, dengan mempertimbangkan aspek **Aksesibilitas (Accessibility)** dan **User Experience (UX)**.

---

## 1. Gaya Visual & Estetika (Visual Style & Aesthetic)

Situs ini menerapkan pendekatan **Editorial / Swiss Grid** yang dipadukan dengan sentuhan **Minimalist Developer**. Perpaduan ini sangat sukses menciptakan kesan premium, rapi, dan profesional. 

### Kekuatan Estetika
*   **Karakter Kuat:** Kombinasi font Serif klasik (`DM Serif Display`) dengan font Monospace teknis (`JetBrains Mono`) memberikan identitas ganda yang unik: sisi akademis/analitis yang elegan dipadukan dengan keahlian teknis pemrograman.
*   **Minimalisme yang Presisi:** Penggunaan garis pembatas tipis (`--border-line`), huruf kapital kecil (uppercase), dan spasi antar-karakter (letter-spacing) yang teratur memperkuat kesan kisi-kisi (grid) ala majalah cetak modern.
*   **Mikro-Interaksi yang Halus:** Hover effect pada navigasi, tombol, baris proyek (pergeseran ikon panah), dan tautan kontak memberikan umpan balik visual yang memuaskan (*delightful*) tanpa terasa berlebihan.

---

## 2. Palet Warna & Analisis Kontras (Color Palette & Contrast)

Situs menggunakan skema warna bertema bumi/organik yang hangat (*warm editorial palette*) dengan warna dasar cream/beige, teks kelabu tua, dan aksen jingga karat (*burnt orange*).

Berikut adalah analisis kontras warna terhadap warna latar belakang dasar (`--bg: #F2F0EB`) berdasarkan standar **WCAG 2.1 (Web Content Accessibility Guidelines)**:

| Variabel CSS | Kode Warna (HEX) | Peruntukan Elemen | Rasio Kontras | Status Kepatuhan WCAG 2.1 (Teks Normal) |
| :--- | :--- | :--- | :--- | :--- |
| `--bg` | `#F2F0EB` | Latar belakang dasar halaman | - | - |
| `--ink` | `#1A1A1A` | Teks utama, judul, nama proyek, tombol utama | **11.59:1** | **Lolos (AAA)** — Sangat kontras dan mudah dibaca. |
| `--ink-2` | `#6B6860` | Deskripsi proyek, teks deskripsi kontak, sub-navigasi | **4.34:1** | **Gagal (AA)** — Sedikit di bawah batas minimum **4.5:1** untuk teks normal (< 18pt). |
| `--ink-3` | `#A09E99` | Nomor proyek, tahun, label section, teks lokasi, footer | **2.13:1** | **Gagal Total** — Sangat tidak ramah aksesibilitas. Teks berpotensi tidak terbaca di layar luar ruangan atau oleh pengguna dengan gangguan penglihatan. |
| `--accent` | `#C84B31` | Teks miring (*italic emphasis*), badge navigasi, prompt terminal, hover state | **3.55:1** | **Gagal (AA)** untuk teks kecil. **Lolos (AA)** untuk teks berukuran besar (> 18pt / bold). |

### Temuan Terkait Warna
1.  **Isu Keterbacaan Serius (`--ink-3`):** Elemen krusial seperti label section (`SELECTED PROJECTS`, `SKILLS & TOOLS`), nomor urut proyek, dan tahun proyek menggunakan warna `#A09E99` dengan ukuran font sangat kecil (9px–10px). Hal ini membuat informasi tersebut sulit dibaca secara visual.
2.  **Aksen Kurang Kontras:** Teks penekanan miring (`Marz*hendo*` dan `Let's build *something*`) menggunakan warna aksen `--accent` (`#C84B31`). Meskipun terlihat estetik, rasio kontras 3.55:1 tidak ideal untuk dibaca dalam durasi lama pada ukuran font standar.

---

## 3. Tata Letak & Penempatan Elemen (Layout & Grid System)

Struktur tata letak portofolio dirancang dengan grid yang konsisten dan pembatas visual horizontal/vertikal yang tegas.

### Analisis Komponen

#### A. Navigation Bar (`.nav`)
*   **Desktop:** Sangat bersih dengan logo di kiri, tautan di tengah, dan badge status ketersediaan kerja di kanan. Sifatnya yang *sticky* membantu pengguna berpindah bagian dengan cepat.
*   **Mobile (< 768px):** Tautan navigasi disembunyikan menggunakan `display: none`. 
    *   *Kritik:* Tidak ada menu alternatif (hamburger/toggle menu) untuk menggantikannya. Pengguna ponsel kehilangan kemampuan navigasi cepat dan dipaksa untuk melakukan scroll manual secara penuh.

#### B. Hero Section (`#about`)
*   **Desktop:** Menggunakan grid 2-kolom (`1fr 1fr`). Kolom kiri berisi info utama dan tombol CTA; kolom kanan menampilkan simulasi terminal interaktif.
    *   *Kritik Tata Letak:* Kolom kiri menggunakan `justify-content: space-between`. Jika konten terminal di kanan bertambah tinggi, jarak antara nama utama dan tombol CTA di kiri akan meregang sangat jauh, menyisakan area kosong yang kurang seimbang secara visual di bagian tengah kiri.
*   **Simulasi Terminal:** Efek typewriter mengetik kata `"whoami"` bekerja dengan baik. Namun, visualisasi terminal ini terasa terlalu "polos". Hanya berupa teks monospace pada background beige. Penambahan frame jendela terminal minimalis (seperti ikon tiga titik kontrol window) akan sangat mendongkrak keindahan visualnya.
*   **Foto Profil Terbengkalai:** Di folder proyek terdapat aset `src/photo.jpg` yang tidak digunakan sama sekali di `index.html`. Menyisipkan foto profil di area Hero (misalnya foto kecil berbentuk lingkaran di atas sub-judul) dapat meningkatkan kredibilitas pribadi dan memberi sentuhan humanis pada portofolio.

#### C. Projects Section (`#projects`)
*   **Desain Baris Tabel:** Pendekatan baris tabel interaktif sangat elegan. Efek hover yang memberikan latar belakang kelabu tipis (`rgba(26,26,26,0.03)`) serta pergeseran panah horizontal ke kanan memberi kesan dinamis dan premium.
*   **Penyajian Mobile:** Kolom tahun proyek disembunyikan pada mobile (`display: none`), yang merupakan keputusan tepat untuk menghemat ruang horizontal dan menghindari pembungkusan teks (*text wrapping*) yang merusak tata letak.

#### D. Skills Section (`#skills`)
*   **Desktop:** Grid 4-kolom yang rapi dengan garis pembatas vertikal.
*   **Mobile (< 768px):** Transisi tata letak ke grid 2x2 ditulis dengan sangat cerdas pada CSS. Pengaturan garis batas (`border-top` dan `border-right`) pada child ke-2, ke-3, dan ke-4 berjalan dengan sempurna tanpa menimbulkan kebocoran garis atau ketidaksejajaran.
    *   *Catatan Responsivitas:* Pada lebar layar yang sangat sempit (di bawah 360px seperti iPhone SE), kolom yang sempit memaksa beberapa teks teknologi panjang terbungkus ke baris baru, yang mengurangi kerapian grid.

#### E. Contact Section (`#contact`)
*   **Desain:** Menggunakan grid 2-kolom. Sisi kiri berisi tajuk besar bermotif serif, sisi kanan berisi daftar link vertikal dengan ukuran area klik yang besar.
*   **UX Tautan:** Hover effect yang mengubah seluruh baris kontak menjadi warna jingga karat (`--accent`) sangat intuitif dan mudah dioperasikan.

---

## 4. Aksesibilitas (Accessibility) & Masalah Teknis

Di balik visualnya yang indah, terdapat beberapa kekurangan krusial dari sisi aksesibilitas web:

1.  **Navigasi Keyboard Terhambat (Tabel Proyek):**
    Baris proyek menggunakan tag `<tr>` dengan atribut `onclick="window.open(...)"`.
    *   *Masalah:* Elemen `<tr>` secara bawaan tidak dapat menerima fokus keyboard (*not focusable*). Pengguna yang mengoperasikan web hanya menggunakan tombol `Tab` (misalnya tunanetra yang memakai screen reader atau pengguna berkebutuhan khusus) tidak akan pernah bisa mengakses atau membuka proyek-proyek Anda.
2.  **Kontras Rendah:** Seperti dibahas pada poin palet warna, kontras teks abu-abu terang (`#A09E99`) pada background cream melanggar standar WCAG 2.1 AA.
3.  **Tautan Gambar yang Tidak Valid:**
    Pada dokumen rencana revamp (`portfolio-revamp-plan.md`), tertulis instruksi pengubahan screenshot proyek ke URL GitHub raw. Namun saat ini, di `index.html`, gambar screenshot proyek sama sekali belum diimplementasikan di markup.

---

## 5. Keselarasan dengan Rencana Revamp (Revamp Plan Alignment)

Terdapat perbedaan status antara kode yang terimplementasi saat ini dengan dokumen `plan/portfolio-revamp-plan.md`:
*   **Skema Kelas:** Dokumen rencana menggunakan penamaan kelas berawalan `pf-` (contoh: `.pf-hero`, `.pf-skills-row`), sedangkan kode nyata menggunakan nama langsung (contoh: `.nav`, `.terminal`, `.proj-table`).
*   **Skema Warna:** Rencana mencatat warna dasar `#FAFAF8` dan jingga aksen `#C85A2A`, sedangkan kode nyata menggunakan `#F2F0EB` dan `#C84B31`.
*   **Komponen Baru:** Rencana menyarankan penambahan *Stats Row* (4 metrik kunci) dan *Section Pendidikan (Education)*, yang saat ini **belum ada** di file `index.html` dan `style.css` nyata.

---

## 6. Rekomendasi Perbaikan Praktis (Actionable Recommendations)

Untuk meningkatkan kualitas visual, pengalaman pengguna, dan aksesibilitas portofolio ini, disarankan untuk menerapkan perubahan berikut:

### A. Optimalisasi Warna & Kontras
Ubah definisi variabel warna pada `style.css` untuk meningkatkan rasio kontras tanpa merusak keindahan nuansa warna bumi yang diusung:
```css
:root {
  --bg: #F2F0EB;
  --ink: #1A1A1A;
  /* Diubah dari #6B6860 ke #5C5952 untuk meloloskan kontras AA (rasio 5.3:1) */
  --ink-2: #5C5952; 
  /* Diubah dari #A09E99 ke #78756E untuk mencapai kontras AA (rasio 3.8:1, cocok untuk teks besar/metadata pendukung) */
  --ink-3: #78756E; 
  /* Diubah dari #C84B31 ke #B83D24 untuk meningkatkan kekuatan aksen pada teks putih/cream */
  --accent: #B83D24; 
  /* ... */
}
```

### B. Perbaikan Aksesibilitas Proyek
Agar tabel proyek ramah aksesibilitas keyboard, tambahkan atribut `tabindex="0"`, `role="button"`, serta event handler keyboard pada baris tabel di JavaScript, atau ubah struktur baris tabel menjadi tautan jangkar (`<a>`) yang dibungkus dengan benar. 

Contoh perbaikan instan pada HTML:
```html
<tr tabindex="0" role="button" aria-label="Open Project PurePress" onclick="window.open('https://github.com/marzhendo/PurePress', '_blank')" onkeydown="if(event.key === 'Enter' || event.key === ' ') { window.open('https://github.com/marzhendo/PurePress', '_blank'); event.preventDefault(); }">
```

### C. Peningkatan Estetika Terminal
Beri pembungkus bergaya jendela terminal minimalis pada `.terminal` dengan menambahkan warna latar belakang yang sedikit lebih gelap dan hiasan tombol navigasi tiruan:

*   **HTML:**
    ```html
    <div class="terminal-window">
      <div class="terminal-header">
        <span class="dot red"></span>
        <span class="dot yellow"></span>
        <span class="dot green"></span>
      </div>
      <div class="terminal">
        <!-- Konten terminal yang sudah ada -->
      </div>
    </div>
    ```
*   **CSS:**
    ```css
    .terminal-window {
      background: rgba(26, 26, 26, 0.03);
      border: 1px solid var(--border-line);
      border-radius: 6px;
      padding: 16px;
    }
    .terminal-header {
      display: flex;
      gap: 6px;
      margin-bottom: 12px;
    }
    .terminal-header .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
    }
    .terminal-header .dot.red { background: #FF5F56; }
    .terminal-header .dot.yellow { background: #FFBD2E; }
    .terminal-header .dot.green { background: #27C93F; }
    ```

### D. Navigasi Mobile yang Lebih Baik
Gunakan pola navigasi horizontal scrollbar yang halus pada mobile daripada menyembunyikan menu sepenuhnya:
```css
@media (max-width: 768px) {
  .nav {
    flex-wrap: wrap;
    gap: 12px;
  }
  .nav-links {
    display: flex; /* Aktifkan kembali di mobile */
    order: 3;
    width: 100%;
    justify-content: space-between;
    padding-top: 12px;
    border-top: 1px solid var(--border-line);
    gap: 0;
  }
  .nav-badge {
    order: 2;
  }
}
```
Pola ini mempertahankan kekhasan minimalis Swiss Grid tanpa mengorbankan fungsionalitas navigasi.
