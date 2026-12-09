# Peta Paduan Besi

Panduan interaktif berbahasa Indonesia tentang **paduan besi (ferroalloy)**: apa itu, cara membuatnya, pohon produknya, dan terutama **cara menentukan kode HS** (pos 72.02 dan tetangganya) dari komposisi kimia.

Situs statis (HTML + CSS + JavaScript tanpa build), siap dipasang di GitHub Pages.

## Isi

| Bagian | Bab |
|---|---|
| Overview | Starter guide, peta pikiran |
| A · Mengenal paduan besi | Apa itu paduan fero (definisi Catatan 1(c), unsur paduan), cara membuat (karbotermik, silikotermik, aluminotermik) |
| B · Pengolahan & produk | Pohon industri 7 klaster dengan bagan alur, katalog proses |
| C · Kode HS | Dasar HS Bab 72 (batas komposisi, catatan, subpos), **penentu pos/subpos** dari komposisi, kamus HS, tabel produk → HS |
| D · Pendalaman | Nikel (NPI vs feronikel vs feronikel kasar vs matte), kasus sulit & pengecualian EN 72.02, uji laboratorium, kalkulator penambahan paduan & unit nikel |
| E · Latihan | Soal otomatis (konsep, kode HS, hitungan pos/subpos, istilah) |
| Tools | Fokus satu produk, glosarium |
| Appendix | Sumber & batasan, ketentuan |

## Menjalankan di komputer sendiri

```bash
python3 -m http.server 8000
```

lalu buka <http://localhost:8000>.

## Memasang di GitHub Pages

Settings → Pages → *Deploy from a branch* → `main` / root. File `.nojekyll` sudah ada.

## Struktur

```
index.html              semua halaman (satu halaman tampil sekaligus)
assets/css/style.css    gaya dasar
assets/css/shell.css    tata letak dokumentasi (menu, daftar isi)
assets/css/fa.css       komponen situs ini (bagan, kalkulator, kuis)
assets/js/fa-data.js    SEMUA data: klaster, produk, proses, bagan, kamus HS, glosarium, uji lab, spesifikasi, sumber
assets/js/fa-app.js     mesin situs: navigasi, pencarian, bagan, kalkulator, latihan
assets/js/fa-dokumen.js jejak lokasi, daftar isi, info halaman
```

## Mengubah data

Hampir semua isi ada di `assets/js/fa-data.js` (`window.FA`):

- `items` – produk: nama, klaster, kode HS, alasan kode, uraian.
- `processes` – proses: uraian, alasan, dan pengaruhnya pada kode HS.
- `flows` – bagan alur per klaster (`"@proses"` untuk kotak proses, `"!id"` untuk bahan dari klaster lain).
- `hsDict` – uraian kode di Kamus HS.
- `glos` – glosarium; istilahnya otomatis bergaris titik-titik di seluruh situs.
- `tests` – tabel uji laboratorium.
- `specs` – mutu khas produk beserta kunci sumbernya.
- `src` – daftar sumber yang dirujuk lewat atribut `data-src` atau kolom sumber.

Logika penentu pos/subpos ada di fungsi `classify72` di `fa-app.js`; contoh cepatnya di `PRESETS`.

## Sumber utama

- BTKI 2022 (PMK 26/2022 dan perubahannya sampai PMK 62/2025): Catatan Bagian XV, Bab 72, Catatan Subpos Bab 72.
- WCO Explanatory Notes 2022 (Bab 72, 75, Ketentuan Umum Bagian XV).
- ASEAN Supplementary Explanatory Notes (AHTN 2022).
- Gasik, Dashevskii, Bizhanov (2020), *Ferroalloys: Theory and Practice*, Springer.
- Gasik (ed.) (2013), *Handbook of Ferroalloys: Theory and Technology*, Elsevier.

## Penafian

Materi edukasi, bukan penetapan klasifikasi barang dan bukan nasihat hukum, kepabeanan, teknis, atau bisnis. Disusun dengan bantuan AI dan perlu ditelaah sebelum digunakan. Lihat [LICENSE](LICENSE).
