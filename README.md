# Tugas 08 – Pengujian Unit dan TDD

**Mata kuliah:** IF21W0504 – Verifikasi dan Validasi Perangkat Lunak  
**Kasus:** Portal KRS – `submitEnrollment`  
**Versi paket kasus:** U8 versi 1.0

## Identitas
- Nama: Arneu Raysa
- NPM: 2430430089
- Kelas: A

## Teknologi
- ode.js v24.22.1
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
Mutation testing dilakukan untuk memastikan UT03 dapat mendeteksi kesalahan ketika pemeriksaan kesamaan fingerprint dihilangkan.
Langkah yang dilakukan:
1. Membuat salinan sementara file src/submitEnrollment.js sebagai cadangan.
2. Menghilangkan pemeriksaan fingerprint pada record idempotency yang sudah digunakan.
3. Menjalankan pengujian khusus UT03: node --test --test-name-pattern="UT03" test/submitEnrollment.test.js
4. UT03 menghasilkan FAIL karena hasil aktual adalah OK dengan enrollmentId ENR001, sedangkan hasil yang diharapkan adalah IDEMPOTENCY_CONFLICT.
5. Memulihkan kode dari file cadangan.
6. Menjalankan kembali UT03 dan seluruh test menggunakan npm test.
Hasil setelah pemulihan: UT03 berhasil dengan 1 pass dan 0 fail. Seluruh 13 test juga berhasil dijalankan kembali sebanyak dua kali dengan hasil 13 pass dan 0 fail.
Mutation testing dilakukan menggunakan salinan file sementara pada branch latihan-tdd. Pengujian ini merupakan pengujian tambahan dan bukan bukti siklus Red–Green–Refactor.

## Catatan batasan
Pemanggilan dalam tugas ini berlangsung berurutan. Unit test ini tidak membuktikan atomisitas transaksi maupun race condition pada storage ketika dua permintaan berjalan paralel.
