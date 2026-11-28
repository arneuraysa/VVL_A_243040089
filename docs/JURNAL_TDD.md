# Jurnal TDD (200–300 kata)

Pada tugas ini, saya menguji fungsi submitEnrollment pada kasus Portal KRS menggunakan Node.js ESM dan node:test. Pengujian difokuskan pada perilaku idempotency, yaitu memastikan permintaan enrollment yang dikirim ulang dengan mahasiswa, term, key, dan payload yang sama tidak membuat enrollment atau mengambil kursi untuk kedua kalinya.

Keputusan desain yang digunakan adalah membentuk fingerprint dari kombinasi studentId, classId, dan term dalam susunan array. Cara ini membuat perbandingan payload bersifat deterministik dan tidak bergantung pada urutan properti objek. Scope idempotency dibatasi pada mahasiswa dan term sesuai aturan tugas. Seluruh dependensi diganti dengan test double dalam memori agar pengujian tidak bergantung pada jaringan maupun database nyata.

Pengujian dilakukan terhadap 13 skenario, termasuk validasi panjang key, replay, konflik fingerprint, kelas penuh, serta kegagalan penyimpanan. Selain memeriksa hasil fungsi, pengujian juga memeriksa efek samping seperti jumlah enrollment, sisa kursi, dan pemanggilan fungsi reserve, save, serta release.

Mutation testing dilakukan dengan menghilangkan pemeriksaan kesamaan fingerprint. Pada UT03, hasil yang diharapkan adalah IDEMPOTENCY_CONFLICT, tetapi implementasi yang dimutasi menghasilkan OK. Setelah kode dipulihkan, UT03 kembali lulus dan seluruh 13 pengujian berhasil dijalankan dua kali dengan hasil 13 pass dan 0 fail.

Riwayat Git belum merekam siklus Red–Green–Refactor secara terpisah. Pengujian ini juga hanya mencakup pemanggilan berurutan, bukan atomisitas transaksi atau race condition pada permintaan paralel.