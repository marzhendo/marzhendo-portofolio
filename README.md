# Marzhendo Portfolio

Portofolio Astro SSR di Cloudflare Workers. Supabase menyimpan profil, proyek, pengalaman, skill, dan media. Halaman publik tetap tersedia dengan data lokal saat Supabase belum dikonfigurasi.

## Pengembangan lokal

Gunakan Node.js 24 dan pnpm 11.18.0. Jalankan perintah dari root proyek.

~~~sh
pnpm install --frozen-lockfile
pnpm exec astro dev --background
pnpm exec astro dev status
pnpm exec astro dev logs
pnpm exec astro dev stop
~~~

Untuk mengaktifkan CMS, salin .env.example ke .env jika file lokal belum ada. Isi PUBLIC_SUPABASE_URL dan PUBLIC_SUPABASE_ANON_KEY dengan URL proyek dan kunci publik. Jangan gunakan kunci service role. Mulai ulang Astro setelah mengubah konfigurasi.

## Migrasi sebelum rilis

Untuk database lama, jalankan hanya supabase/upgrade_v5_owner.sql di Supabase SQL Editor. Migrasi ini mengganti kebijakan bawaan proyek, membatasi tipe dan ukuran upload, dan mempertahankan konten. Tinjau kebijakan tambahan yang dibuat manual karena kebijakan permisif lain dapat memberikan akses tambahan.

Untuk database baru, jalankan supabase/schema.sql. Jika ingin memasukkan studi kasus dan profil contoh, jalankan supabase/upgrade_v4_dossier.sql pada instalasi baru sebelum mengedit data. Skrip v4 memperbarui konten yang sudah ada.

Buat atau pilih akun pemilik di Authentication → Users. Pastikan identitas akun benar dan salin UUID miliknya. Ganti placeholder di bawah dan jalankan melalui SQL Editor dengan hak pengelola database.

~~~sql
insert into public.portfolio_admins (user_id)
values ('UUID-PEMILIK'::uuid)
on conflict (user_id) do nothing;
~~~

Hanya akun yang terdaftar bisa membuka /admin dan menulis data. Jika tabel belum ada atau belum berisi UUID pemilik, aplikasi menolak login admin. Untuk mencabut akses, hapus baris keanggotaan yang sesuai. Nonaktifkan pendaftaran publik jika tidak dibutuhkan.

## Verifikasi dan deployment

~~~sh
pnpm verify
~~~

Perintah ini menjalankan tes dengan Supabase tiruan dan PostgreSQL sementara, pemeriksaan tipe Astro, lalu build Cloudflare. Tes tidak memakai kredensial produksi. Sharp membuat pratinjau WebP di public/previews saat konfigurasi Astro dimuat. Simpan gambar sumber di public/screenshots.

Di Cloudflare, sediakan kedua variabel PUBLIC_SUPABASE pada tahap build. Jalankan pnpm build dan gunakan konfigurasi Worker hasil build di dist/server/wrangler.json. Pastikan domain di astro.config.mjs dan public/robots.txt sesuai deployment.

Sebelum rilis, uji login pemilik di staging, pembuatan dan penghapusan entri percobaan, upload gambar, logout, dan penolakan akun biasa. Verifikasi halaman /, /projects/vaultkey, /sitemap.xml, /robots.txt dan respons 404 untuk slug yang tidak dikenal.

## Sertifikat

Sesudah schema.sql (instalasi baru) atau upgrade_v5_owner.sql (database lama), jalankan supabase/upgrade_v6_certifications.sql sekali di SQL Editor Supabase. Migrasi dapat dijalankan ulang. Tidak perlu menambahkan kunci API atau membuat bucket baru.

Buka /admin#certifications setelah login. Isi nama, penerbit, kategori, tanggal terbit dan file. Tanggal kedaluwarsa, ID dan tautan HTTPS untuk verifikasi bersifat opsional. Simpan untuk langsung menerbitkan. Urutan terkecil tampil lebih dulu, disusul tanggal terbit terbaru. Arsip dan pintasan Operator Index muncul otomatis saat ada data.

Dokumen JPG, PNG, WebP atau PDF hingga 5 MB tersimpan di portfolio-media/certificates dan bisa diakses publik. Sensor data pribadi sebelum mengunggah. Mengganti atau menghapus dokumen juga menghapus file lama dari Storage. Jika muncul peringatan pembersihan, periksa path yang disebutkan di Supabase Storage. Salinan yang sudah diunduh atau tersimpan di cache dapat tetap tersedia.
