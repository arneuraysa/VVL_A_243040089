# Tugas 08 – Pengujian Unit dan TDD

**Mata kuliah:** IF21W0504 – Verifikasi dan Validasi Perangkat Lunak  
**Kasus:** Portal KRS – `submitEnrollment`  
**Versi paket kasus:** U8 versi 1.0

## Identitas
- Nama: [ISI NAMA]
- NPM: [ISI NPM]
- Kelas: [ISI KELAS]

## Teknologi
- Node.js (disarankan versi 20 atau lebih baru)
- JavaScript ESM
- `node:test` dan `node:assert/strict`
- Tidak menggunakan dependensi eksternal atau database/jaringan nyata.

## Instalasi dan menjalankan
```bash
node --version
npm install
npm test
```

Menjalankan satu berkas test:
```bash
npm run test:single
```

## Struktur
```text
Tugas08_UnitTDD/
├── src/
│   ├── submitEnrollment.js
│   └── memoryDoubles.js
├── test/
│   └── submitEnrollment.test.js
├── docs/
│   ├── LAPORAN.md
│   └── JURNAL_TDD.md
├── package.json
└── README.md
```

## Batas unit
Unit yang diuji adalah fungsi `submitEnrollment`. Semua port (`idempotency`, `seat`, dan `enrollment`) diganti dengan double dalam memori. Tidak ada pengujian integrasi, antarmuka web, pembayaran, persetujuan PA, database nyata, jaringan, atau permintaan paralel.

## Test doubles
- **Fake:** penyimpanan idempotency, enrollment, klaim, dan jumlah kursi dalam memori.
- **Stub:** konfigurasi `seats: 0` untuk kelas penuh dan `saveFails: true` untuk simulasi save gagal.
- **Spy:** penghitung pemanggilan port untuk memeriksa tidak adanya efek samping ganda.

## Mutation testing
Mutation yang diwajibkan adalah menghapus pemeriksaan fingerprint pada key yang telah digunakan. Lakukan hanya pada salinan/branch sementara:
1. Buat branch `mutation-check`.
2. Ubah `src/submitEnrollment.js` sehingga record sebelumnya langsung direplay tanpa membandingkan fingerprint.
3. Jalankan `node --test --test-name-pattern="UT03"`.
4. Pastikan UT03 gagal karena hasil seharusnya `IDEMPOTENCY_CONFLICT`, bukan hasil pertama.
5. Simpan log dan kembalikan kode benar dengan `git switch main` (atau pulihkan file dari commit benar).
6. Jalankan `npm test` lagi dan simpan log.

Jangan mencatat mutation sebagai terdeteksi jika yang gagal hanya sintaks, import, atau setup.

## Catatan batasan
Pemanggilan dalam tugas ini berlangsung berurutan. Unit test ini tidak membuktikan atomisitas transaksi maupun race condition pada storage ketika dua permintaan berjalan paralel.
