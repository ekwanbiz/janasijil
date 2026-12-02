# Sijil Bulk Print

Cetak sijil beramai-ramai dalam browser. Tak perlu login. Nama dan no. IC murid **tidak dihantar ke mana-mana server** dan kekal dalam komputer anda.

## Cara guna (5 langkah)

1. **Gambar sijil:** pilih fail sijil (PNG, JPG atau PDF dari Canva), atau ambil gambar kertas sijil kosong guna telefon. Pilih saiz kertas (biasanya A4) dan orientasi.
2. **Gaya teks:** seret kotak **NAMA** dan **NO. IC** ke tempat yang betul atas sijil, dan tarik bucu kotak untuk ubah saiz. Pilih font, saiz, warna, Tebal atau HURUF BESAR.
3. **Senarai murid:** salin lajur Nama dan No. IC dari Excel atau Google Sheet, kemudian tampal.
   - **Merah:** No. IC tidak lengkap atau salah (contohnya Excel buang angka 0 di depan, atau tukar IC jadi `5.03121E+11`). App akan beri amaran. Betulkan dalam Excel/Sheet dahulu, kemudian tampal semula.
4. **Jenis cetakan:**
   - **Sijil penuh:** gambar dan nama dicetak atas kertas kosong.
   - **Teks sahaja:** hanya nama dan IC dicetak, untuk kertas sijil yang dah siap bercetak.
5. **Muat turun PDF**, kemudian cetak.

> **Penting:** Cetak pada saiz sebenar / 100%, jangan 'Fit to page'.

## Tip untuk kertas sijil yang dah bercetak (Teks sahaja)

1. Tekan **Cetak halaman ujian** dan cetak atas kertas A4 biasa.
2. Tindihkan kertas sijil di atas kertas ujian tu, kemudian suluh ke tingkap atau lampu.
3. Kalau nama tak tepat, anjak guna butang anak panah (1 mm setiap tekan) dan cetak ujian semula.
4. Bila dah tepat, baru cetak semua.

## Kongsi templat dengan guru lain

Templat disimpan secara automatik dalam browser di komputer anda. Untuk kongsi dengan guru lain:
- Tekan **Eksport templat**. Satu fail `templat-sijil.json` akan dimuat turun. Hantar fail tu kepada guru lain.
- Guru lain buka app ni, tekan **Import templat**, dan pilih fail tersebut.

Senarai nama murid tidak disimpan. Tampal semula senarai setiap kali buka app.

## Untuk pembangun

- Fail statik sahaja (HTML/CSS/JS), tiada langkah build. Boleh dihoskan di GitHub Pages.
- Ujian: `npm install`, kemudian `npm test`.
- Pustaka dan font disertakan dalam `vendor/` dan `fonts/` (lesen OFL ada dalam folder `fonts/`).
- Untuk cuba secara lokal: `python3 -m http.server 8080` dan buka `http://localhost:8080`. App tak berfungsi kalau fail dibuka terus (`file://`).
