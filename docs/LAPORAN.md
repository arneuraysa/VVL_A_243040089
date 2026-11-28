# LAPORAN TUGAS 08 – PENGUJIAN UNIT DAN TDD

## 1. Identitas
Nama: [ISI NAMA]  
NPM: [ISI NPM]  
Kelas: [ISI KELAS]  
Mata Kuliah: IF21W0504 – Verifikasi dan Validasi Perangkat Lunak

## 2. Tujuan
Menguji fungsi `submitEnrollment` pada kasus Portal KRS agar pengiriman ulang permintaan yang sama tidak membuat enrollment atau mengambil kursi untuk kedua kalinya.

## 3. Lingkungan Pengujian
- Node.js: [ISI HASIL `node --version`]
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
| U8-R04 | Replay tidak menimbulkan efek tambahan | UT02, UT11, UT12 |
| U8-R05 | Fingerprint berbeda menghasilkan conflict | UT03 |
| U8-R06 | Kelas penuh tidak mengurangi kursi | UT04 |
| U8-R07 | Save gagal melepas kursi dan membersihkan klaim | UT05, UT06 |
| U8-R08 | Pemanggilan berurutan; bukan bukti concurrency | Batas pengujian |

## 6. Hasil Pengujian
Run pertama: [ISI JUMLAH PASS/FAIL DAN TEMPEL LOG]  
Run kedua: [ISI JUMLAH PASS/FAIL DAN TEMPEL LOG]  
Test tunggal: [ISI HASIL]

Jalankan:
```bash
npm test
npm test
npm run test:single
```

## 7. Mutation Testing
Mutation: menghapus pemeriksaan kesamaan fingerprint untuk key yang telah digunakan.  
Test yang diharapkan mendeteksi: UT03.  
Hasil aktual: [ISI HASIL DAN ASSERTION YANG GAGAL]  
Setelah kode dikembalikan: [ISI HASIL `npm test`]

## 8. Bukti Siklus TDD
| Fitur | Commit Red | Assertion gagal | Commit Green | Commit Refactor/alasan |
|---|---|---|---|---|
| Jalur sukses key baru | [HASH] | [CATATAN] | [HASH] | [HASH/ALASAN] |
| Replay key sama | [HASH] | [CATATAN] | [HASH] | [HASH/ALASAN] |
| Conflict payload | [HASH] | [CATATAN] | [HASH] | [HASH/ALASAN] |

Isi hanya dengan hash dan hasil yang benar-benar diperoleh dari Git dan terminal.

## 9. Keputusan Desain dan Batasan
Fingerprint dibentuk dari array berurutan `[studentId, classId, term]` agar representasinya deterministik dan tidak dipengaruhi urutan properti objek. Scope key dibentuk dari mahasiswa dan term. Unit test dilakukan berurutan, sehingga tidak membuktikan atomisitas transaksi atau race condition pada storage paralel.

## 10. Penggunaan Bantuan AI
Bantuan AI digunakan untuk membantu menyusun rancangan kode, test case, dan dokumentasi. Seluruh kode diperiksa dengan menjalankan test menggunakan Node.js serta meninjau assertion dan efek samping yang diperiksa. Bukti commit Red/Green dan log pengujian diambil dari pengerjaan aktual.

## 11. Kesimpulan
[ISI KESIMPULAN BERDASARKAN HASIL AKTUAL PENGUJIAN]
