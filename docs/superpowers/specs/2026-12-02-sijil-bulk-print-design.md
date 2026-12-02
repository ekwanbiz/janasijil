# Reka Bentuk Ringkas: App Sijil Bulk Print

Tarikh: 2 Disember 2026 · Status: diluluskan cikgu (dengan tambahan Mod B untuk kertas sijil tanpa fail digital)

## Tujuan
Guru boleh cetak banyak sijil sekali gus dengan cepat. Guru cuma perlu masukkan nama dan no. IC, dan tak perlu taip nama satu per satu. App ni untuk semua guru di sekolah, jadi mesti cukup mudah sampai orang boleh terus guna selepas tengok sekali.

## Matlamat
- Buka link dan terus guna. Tiada login, tiada pemasangan.
- Dua mod cetakan:
  - **Mod A, Sijil penuh:** gambar sijil dan teks dicetak atas kertas kosong.
  - **Mod B, Teks sahaja:** hanya nama dan IC dicetak atas kertas sijil yang dah siap bercetak (termasuk sijil yang dibeli dari kedai tanpa fail digital).
- Keluarkan satu PDF yang mengandungi semua sijil, sedia untuk dicetak.

## Bukan matlamat (versi 1)
- Hantar sijil melalui e-mel
- Login, akaun pengguna, pangkalan data
- Reka bentuk sijil dalam app (guru reka sendiri di Canva)
- Medan tambahan selain nama dan IC, seperti pencapaian, nombor siri atau QR (boleh ditambah kemudian)

## Anti-matlamat (kalau berlaku, app dikira gagal)
- Guru keliru dan perlu tanya orang lain cara guna
- No. IC murid dihantar atau disimpan di server
- Nama tak tepat atas kertas sijil yang dah bercetak sampai kertas terbazir

## Pendekatan
| Cara | Kelebihan | Kekurangan |
|---|---|---|
| **1. Satu halaman web, semua dalam browser (DIPILIH)** | Paling mudah, tiada login, IC kekal dalam komputer guru, laju | Templat disimpan di komputer itu sahaja (kongsi melalui fail eksport) |
| 2. Apps Script + Google Slides | Dalam ekosistem Google | Perlu login dan kebenaran, lambat, IC masuk ke Drive |
| 3. Web app + Supabase | Templat dikongsi secara automatik | Login dan pangkalan data, terlalu berat |

Cikgu pilih cara 1 sebab paling ringkas dan "sekali tengok terus pakai".

## Aliran pengguna
1. **Upload gambar sijil** (PNG, JPG atau PDF dari Canva), **atau gambar/scan kertas sijil kosong yang diambil guna telefon**. Guru pilih saiz kertas (lalai A4) dan orientasi (dikesan sendiri dari gambar, boleh ditukar). Gambar akan diregang supaya muat penuh satu halaman kertas.
2. **Seret kotak [NAMA] dan [NO. IC]** ke tempat yang betul atas gambar.
3. **Tampal senarai** terus dari Excel/APDM (dua lajur: nama, IC). App papar dalam bentuk jadual dan tandakan baris yang ada masalah.
4. **Pilih mod:** Sijil penuh / Teks sahaja.
5. **Pratonton**, kemudian **Muat turun PDF**.

## Mod B: kertas sijil yang dah bercetak
- Gambar sijil cuma dijadikan panduan dan **tidak dicetak**.
- Gambar dari telefon mungkin tak tepat (sudut condong, tepi terpotong), jadi kedudukannya hanya anggaran. Ketepatan akhir datang dari halaman ujian.
- **Cetak halaman ujian:** cetak satu sijil sahaja atas kertas A4 biasa. Tindihkan dengan kertas sijil dan suluh ke cahaya/tingkap untuk semak kedudukan.
- **Pelarasan dalam mm** (atas/bawah/kiri/kanan) untuk anjak semua teks, kemudian cetak ujian semula sampai tepat.
- Arahan ringkas langkah-langkah ni dipaparkan dalam app.

## Keputusan yang cikgu dah buat
- Kedua-dua mod (A dan B)
- Tiada login, mesti sangat ringkas
- Cara 1: halaman web dalam browser
- Mod B mesti boleh digunakan untuk sijil yang dah ada reka bentuk tapi tiada fail digital

## Keputusan saya (cikgu boleh ubah)
- **Bahasa antara muka:** Bahasa Melayu sepenuhnya.
- **No. IC:** semak 12 digit, format automatik `XXXXXX-XX-XXXX`, baris yang salah ditanda merah (masih boleh diteruskan).
- **Nama panjang:** saiz font mengecil sendiri supaya muat dalam kotak.
- **Gaya teks:** pilihan beberapa font, saiz, warna, tebal, dan butang "HURUF BESAR". Teks diletak di tengah kotak.
- **Peringatan cetak:** mesej "Cetak pada saiz sebenar / 100%, jangan 'Fit to page'".
- **Simpan templat:** disimpan automatik dalam browser (termasuk pelarasan mm). Ada butang "Eksport templat" dan "Import templat" (fail) untuk kongsi dengan guru lain.
- **Privasi:** semua pustaka disimpan bersama app, jadi app tak memanggil server luar dan boleh berfungsi tanpa internet selepas dibuka.
- **Hosting:** GitHub Pages.
- **Paparan:** direka untuk komputer/laptop (tempat guru biasa cetak). Di telefon boleh dibuka, tapi tak diutamakan.

## Diserahkan kepada pembina
- Pilihan pustaka PDF (contohnya pdf-lib / jsPDF, dan pdf.js untuk baca templat PDF)
- Susun atur skrin dan gaya visual, mengikut prinsip "satu skrin, langkah bernombor"
- Senarai font yang disertakan (mesti menyokong huruf Rumi dengan baik)
