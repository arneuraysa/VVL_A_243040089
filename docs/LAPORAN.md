# LAPORAN TUGAS 08 – PENGUJIAN UNIT DAN TDD

## 1. Identitas
Nama: Arneu Raysa
NPM: 243040089
Kelas: A
Mata Kuliah: IF21W0504 – Verifikasi dan Validasi Perangkat Lunak

## 2. Tujuan
Menguji fungsi `submitEnrollment` pada kasus Portal KRS agar pengiriman ulang permintaan yang sama tidak membuat enrollment atau mengambil kursi untuk kedua kalinya.

## 3. Lingkungan Pengujian
- Node.js: v24.22.1
- Test runner: `node:test`
- Modul: JavaScript ESM
- Dependensi eksternal: tidak ada
- Database/jaringan nyata: tidak digunakan

## 4. Batas Unit dan Test Doubles
Unit yang diuji adalah `submitEnrollment`. Port idempotency, seat, dan enrollment diganti dengan double dalam memori. Fake digunakan untuk menyimpan state, stub digunakan untuk memaksa kelas penuh atau save gagal, sedangkan spy berupa penghitung pemanggilan port untuk memeriksa efek samping.

## 5. Matriks Aturan dan Test
| ID | Aturan/skenario | Test |
|---|---|---|
| U8-R01 | Key 16–64 karakter | UT07, UT08, UT09, UT10 |
| U8-R02 | Scope mahasiswa dan term; fingerprint deterministik | UT03, UT11, test tambahan |
| U8-R03 | Key baru berhasil menyimpan enrollment dan hasil | UT01 |
| U8-R04 | Replay mengembalikan hasil pertama tanpa efek tambahan | UT02, UT12 |
| U8-R05 | Fingerprint berbeda menghasilkan conflict | UT03 |
| U8-R06 | Kelas penuh tidak mengurangi kursi | UT04 |
| U8-R07 | Save gagal melepas kursi dan membersihkan klaim | UT05, UT06 |
| U8-R08 | Pemanggilan berurutan; bukan bukti concurrency | Batas pengujian |

## 6. Hasil Pengujian
Run pertama: Total Test 13, Pass 13, Fail 0
Run kedua: Total Test 13, Pass 13, Fail 0
Test tunggal: Total Test 13, Pass 13, Fail 0

Jalankan:
```bash
npm test
npm test
npm run test:single
```

## 7. Mutation Testing
Mutation dilakukan dengan menghilangkan pemeriksaan kesamaan fingerprint pada idempotency key yang sudah digunakan. Pengujian yang digunakan adalah UT03, yaitu pengujian penggunaan key yang sama untuk kelas berbeda dalam scope mahasiswa dan term yang sama.
Hasil pengujian menunjukkan status FAIL. Hasil yang diharapkan adalah IDEMPOTENCY_CONFLICT, sedangkan hasil aktual adalah OK dengan enrollmentId ENR001. Assertion yang gagal adalah deepStrictEqual. Hal ini menunjukkan bahwa UT03 berhasil mendeteksi kesalahan implementasi.
Setelah kode dikembalikan, UT03 kembali berhasil dengan hasil 1 pass dan 0 fail. Selanjutnya, seluruh 13 pengujian berhasil dijalankan kembali sebanyak dua kali dengan hasil masing-masing 13 pass dan 0 fail.

## 8. Bukti Siklus TDD
Pada pengerjaan ini, implementasi awal dan test telah dimasukkan dalam satu commit awal. Oleh karena itu, riwayat Git belum merekam siklus Red–Green–Refactor secara terpisah untuk setiap fitur. Bukti yang tersedia adalah pengujian unit, hasil assertion saat mutation testing, pemulihan kode, serta hasil pengujian ulang. Dengan demikian, mutation testing dilaporkan sebagai pengujian tambahan dan tidak diklaim sebagai pengganti siklus TDD.

## 9. Keputusan Desain dan Batasan
Fingerprint dibentuk dari array berurutan `[studentId, classId, term]` agar representasinya deterministik dan tidak dipengaruhi urutan properti objek. Scope key dibentuk dari mahasiswa dan term. Unit test dilakukan berurutan, sehingga tidak membuktikan atomisitas transaksi atau race condition pada storage paralel.

## 10. Penggunaan Bantuan AI
Bantuan AI digunakan untuk membantu menyusun rancangan kode, test case, dan dokumentasi. Seluruh kode diperiksa dengan menjalankan pengujian menggunakan Node.js serta meninjau assertion dan efek samping yang diperiksa. Hasil pengujian dan mutation testing diverifikasi melalui terminal. Riwayat commit belum merekam siklus Red–Green–Refactor secara terpisah.

## 11. Kesimpulan
Berdasarkan pengujian yang telah dilakukan, fungsi submitEnrollment berhasil melewati 13 skenario pengujian dengan hasil 13 pass dan 0 fail. Pengujian mencakup validasi idempotency key, pembuatan enrollment, replay permintaan, konflik fingerprint, kondisi kelas penuh, serta penanganan kegagalan penyimpanan.
Mutation testing pada UT03 juga berhasil mendeteksi kesalahan ketika pemeriksaan fingerprint dihilangkan. Setelah kode dipulihkan, seluruh pengujian kembali berhasil dijalankan sebanyak dua kali.
Dengan demikian, implementasi telah memenuhi perilaku yang diuji dalam batas unit testing yang ditetapkan. Pengujian ini belum membuktikan keamanan transaksi paralel atau race condition.
