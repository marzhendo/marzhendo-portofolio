# Portfolio Revamp Plan — marzhendo.dev
> Briefing untuk AI Agent (Antigravity IDE · Model: Claude)  
> Scope: Revamp kode existing · Output: Multi-file (HTML + CSS + JS)

---

## Konteks Proyek

Portfolio milik **Marzhendo Galang Saputra**, mahasiswa S1 Ilmu Komputer semester 4 Telkom University Purwokerto. Kode sumber sudah ada (`index.html`, `style.css`, `script.js`) — tugas agent adalah **merevamp**, bukan rebuild dari nol. Pertahankan identitas visual yang sudah ada (Swiss grid, DM Serif Display + DM Mono, burnt orange `#C85A2A`, background `#FAFAF8`).

---

## File Structure Target

```
/
├── index.html        ← markup utama (direvamp)
├── style.css         ← semua styling (direvamp)
├── script.js         ← interaktivitas (direvamp)
└── src/
    └── screenshots/  ← TIDAK diubah agent, dihandle manual
```

---

## Daftar Perubahan — Per File

### `index.html`

#### 1. Hero Section — Tambah foto + CTA button

**Lokasi:** `<section class="pf-hero">`

**Yang harus ditambah:**

- Elemen `<img>` untuk headshot di kolom kiri, di atas `.pf-hero-label`
- Markup placeholder: `<img src="src/photo.jpg" alt="Marzhendo Galang Saputra" class="pf-hero-photo">`
- Dua tombol CTA di bawah `.pf-hero-tags` (kolom kanan):
  - **Primary:** `<a href="src/cv.pdf" download class="pf-btn pf-btn-primary">Download CV</a>`
  - **Secondary:** `<a href="#projects" class="pf-btn pf-btn-secondary">See my work ↓</a>`

**Rewrite bio copy** — ganti teks di `.pf-hero-bio` dengan:
```
Semester 4 Computer Science student at Telkom University Purwokerto, building production-grade software. Shipped real desktop apps with Go, Rust, and Tauri — including a zero-knowledge password manager and an offline file converter.
```

#### 2. Stats Row — Ganti angka & label

**Lokasi:** `<div class="pf-stats">`

Ganti keempat stat dengan versi yang lebih verifiable:

| Num | Label lama | Num baru | Label baru |
|-----|-----------|----------|------------|
| 10+ | Projects Shipped | 4 | Open Source Projects |
| 2yr | Experience | 2024 | Building Since |
| 4 | Open Source Repos | IBM | AI Certified |
| ∞ | Coffee Consumed | ∞ | Coffee Consumed |

> Catatan: "IBM AI Certified" merujuk ke IBM SkillsBuild cert "Introduction to Artificial Intelligence" (May 2026).

#### 3. Section Pendidikan — Tambah section baru

**Lokasi:** Sisipkan antara `<!-- STATS -->` dan `<!-- PROJECTS -->`, sebelum `.pf-section-header#projects`.

**Markup:**
```html
<!-- EDUCATION -->
<div class="pf-section-header" id="education">
  <span class="pf-section-title">Education &amp; Credentials</span>
</div>
<div class="pf-education">
  <div class="pf-edu-card">
    <div class="pf-edu-left">
      <div class="pf-edu-degree">S1 Informatika</div>
      <div class="pf-edu-school">Telkom University Purwokerto</div>
      <div class="pf-edu-year">2023 — Present · Semester 4</div>
    </div>
    <div class="pf-edu-right">
      <div class="pf-edu-cert">
        <span class="pf-cert-badge">IBM SkillsBuild</span>
        Introduction to Artificial Intelligence · May 2026
      </div>
    </div>
  </div>
</div>
```

#### 4. Skills Section — Hapus progress bar, ganti level tags

**Lokasi:** `<div class="pf-skills">`

Ganti setiap `.pf-skill-row` dari format `name + bar` menjadi `name + level tag`. Contoh markup baru per row:

```html
<div class="pf-skill-row">
  <span class="pf-skill-name">Go / Golang</span>
  <span class="pf-skill-level expert">Expert</span>
</div>
```

**Level mapping yang harus digunakan:**

| Skill | Level |
|-------|-------|
| Go / Golang | Expert |
| Python | Advanced |
| Node.js | Advanced |
| Wails / Tauri | Advanced |
| HTML & CSS | Expert |
| JavaScript | Expert |
| TypeScript | Advanced |
| React / Tailwind | Advanced |
| MySQL | Advanced |
| Supabase | Advanced |
| PostgreSQL | Advanced |
| Docker / CI-CD | Familiar |
| Jupyter Notebook | Advanced |
| Pandas & NumPy | Advanced |
| Matplotlib & Seaborn | Familiar |
| Scikit-Learn | Familiar |

**Level yang valid:** `Expert` · `Advanced` · `Familiar`

#### 5. Project Screenshots — Ganti ke URL absolut

**Lokasi:** Semua `<img src="src/screenshots/...">` di dalam `.pf-slide`

Ganti path lokal ke URL GitHub raw content. Format URL:
```
https://raw.githubusercontent.com/marzhendo/[REPO_NAME]/main/[path-to-screenshot]
```

Mapping yang harus diterapkan agent (agent TIDAK mengubah URL ini sendiri — tandai sebagai `TODO` comment):

```html
<!-- TODO: ganti dengan URL raw GitHub screenshot PurePress -->
<img src="src/screenshots/PurePress.png" ...>

<!-- TODO: ganti dengan URL raw GitHub screenshot VaultKey -->
<img src="src/screenshots/Vault-key.png" ...>

<!-- TODO: ganti dengan URL raw GitHub screenshot FocusGuard -->
<img src="src/screenshots/Focus-Guard.png" ...>

<!-- TODO: ganti dengan URL raw GitHub screenshot Neon Stakes -->
<img src="src/screenshots/neon-stakes.png" ...>
```

> Catatan untuk developer: URL harus diisi manual setelah screenshot di-push ke masing-masing repo.

#### 6. Meta OG Tags — Tambah di `<head>`

Sisipkan setelah `<meta name="description" ...>`:

```html
<meta property="og:title" content="Marzhendo Galang Saputra — Software Engineer">
<meta property="og:description" content="Semester 4 CS student building production-grade desktop apps with Go, Rust, and Tauri.">
<meta property="og:image" content="src/photo.jpg">
<meta property="og:type" content="website">
<meta property="og:url" content="https://marzhendo.dev">
```

---

### `style.css`

#### 1. Hero Photo

```css
.pf-hero-photo {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  object-fit: cover;
  margin-bottom: 20px;
  border: 2px solid #E8E8E4;
}
```

#### 2. CTA Buttons

```css
.pf-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: 'DM Mono', monospace;
  font-size: 12px;
  letter-spacing: 0.06em;
  padding: 10px 20px;
  border-radius: 2px;
  text-decoration: none;
  cursor: pointer;
  transition: all 0.2s ease;
}

.pf-btn-primary {
  background: #111;
  color: #fff;
  border: 1px solid #111;
}
.pf-btn-primary:hover {
  background: #C85A2A;
  border-color: #C85A2A;
}

.pf-btn-secondary {
  background: transparent;
  color: #111;
  border: 1px solid #D8D8D4;
}
.pf-btn-secondary:hover {
  border-color: #111;
}

.pf-hero-cta {
  display: flex;
  gap: 12px;
  margin-top: 24px;
  flex-wrap: wrap;
}
```

#### 3. Education Section

```css
.pf-education {
  border-top: 1px solid #E8E8E4;
  border-bottom: 1px solid #E8E8E4;
  padding: 32px 40px;
}

.pf-edu-card {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 40px;
  align-items: center;
}

.pf-edu-degree {
  font-family: 'DM Serif Display', serif;
  font-size: 22px;
  color: #111;
  margin-bottom: 4px;
}

.pf-edu-school {
  font-size: 14px;
  color: #444;
  margin-bottom: 4px;
}

.pf-edu-year {
  font-family: 'DM Mono', monospace;
  font-size: 11px;
  color: #999;
  letter-spacing: 0.08em;
}

.pf-cert-badge {
  display: inline-block;
  font-family: 'DM Mono', monospace;
  font-size: 10px;
  padding: 3px 10px;
  background: #FFF3E0;
  color: #854F0B;
  border-radius: 2px;
  margin-right: 8px;
  letter-spacing: 0.04em;
}

.pf-edu-cert {
  font-size: 13px;
  color: #555;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px;
}

/* Responsive */
@media (max-width: 768px) {
  .pf-edu-card {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  .pf-education {
    padding: 24px;
  }
}
```

#### 4. Skill Level Tags — Ganti `.pf-skill-bar-wrap` & `.pf-skill-bar`

Hapus kedua class lama tersebut dari CSS, ganti dengan:

```css
.pf-skill-level {
  font-family: 'DM Mono', monospace;
  font-size: 10px;
  padding: 3px 10px;
  border-radius: 2px;
  letter-spacing: 0.04em;
}

.pf-skill-level.expert {
  background: #111;
  color: #fff;
}

.pf-skill-level.advanced {
  background: #F0EFEB;
  color: #444;
}

.pf-skill-level.familiar {
  background: transparent;
  color: #999;
  border: 1px solid #E8E8E4;
}
```

---

### `script.js`

Tidak ada perubahan logic. Hanya tambahkan smooth scroll behavior untuk CTA "See my work ↓":

```js
// Smooth scroll for anchor CTAs
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});
```

Sisipkan di dalam `DOMContentLoaded`, setelah kode slideshow yang sudah ada.

---

## Urutan Eksekusi Agent

Agent harus mengerjakan dalam urutan ini untuk meminimalkan konflik:

```
1. style.css  → tambah semua class baru dulu sebelum markup ditulis
2. index.html → revamp markup section per section (atas ke bawah)
3. script.js  → tambah smooth scroll di akhir
```

---

## Hal yang TIDAK Boleh Diubah Agent

- Struktur slideshow dan logic `goTo()` di `script.js`
- Warna brand: `#C85A2A` (burnt orange), `#FAFAF8` (background), `#111` (text)
- Font stack: DM Serif Display + DM Mono + Instrument Sans
- Nama class yang sudah ada kecuali `.pf-skill-bar-wrap` dan `.pf-skill-bar`
- Semua link GitHub, email, LinkedIn, WhatsApp di contact section
- Responsive breakpoints yang sudah ada (`1024px`, `768px`)

---

## Checklist Validasi Setelah Selesai

Agent harus verifikasi sendiri sebelum deliver:

- [ ] `<img class="pf-hero-photo">` ada di hero dengan `src="src/photo.jpg"`
- [ ] Dua tombol CTA (`pf-btn-primary`, `pf-btn-secondary`) muncul di hero
- [ ] Bio teks sudah menggunakan copy baru (bukan yang lama)
- [ ] Stats: "4 Open Source Projects", "2024 Building Since", "IBM AI Certified"
- [ ] Section education ada di antara stats dan projects
- [ ] Semua skill row sudah pakai `<span class="pf-skill-level [level]">` bukan bar
- [ ] Screenshot `<img>` punya `<!-- TODO -->` comment untuk URL GitHub
- [ ] OG meta tags ada di `<head>`
- [ ] Smooth scroll berjalan untuk link `#projects`, `#skills`, `#contact`
- [ ] Tidak ada class `.pf-skill-bar` atau `.pf-skill-bar-wrap` tersisa di HTML
- [ ] Tidak ada duplikasi CSS class
