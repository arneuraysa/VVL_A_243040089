# Jurnal TDD (200–300 kata)

Pada tugas ini, saya menguji fungsi `submitEnrollment` pada kasus Portal KRS menggunakan Node.js ESM dan `node:test`. Pendekatan yang digunakan adalah Test-Driven Development dengan siklus Red, Green, dan Refactor. Fokus utama pengujian adalah memastikan permintaan enrollment yang dikirim ulang dengan mahasiswa, term, key, dan payload yang sama tidak membuat enrollment maupun mengambil kursi untuk kedua kalinya.

Keputusan desain yang saya gunakan adalah membentuk fingerprint dari kombinasi `studentId`, `classId`, dan `term` dalam susunan array. Cara ini membuat perbandingan payload bersifat deterministik dan tidak bergantung pada urutan properti objek. Scope idempotency dibatasi pada mahasiswa dan term sesuai kontrak U8. Seluruh dependensi diganti dengan test double dalam memori agar pengujian tidak bergantung pada jaringan, waktu nyata, maupun database.

Kesulitan utama dalam pengerjaan adalah memastikan pemeriksaan tidak hanya berfokus pada nilai hasil, tetapi juga pada efek samping. Karena itu, pengujian turut memeriksa jumlah enrollment, sisa kursi, klaim key, serta jumlah pemanggilan fungsi save, reserve, dan release. Pengujian kegagalan save juga memastikan kursi dikembalikan dan key dapat dicoba kembali.

Berdasarkan hasil pengujian, saya [ISI PERUBAHAN YANG BENAR-BENAR DILAKUKAN]. Mutation testing dilakukan dengan [ISI MUTATION DAN HASIL AKTUAL]. Pengujian ini memiliki batasan karena hanya memeriksa pemanggilan berurutan, bukan atomisitas transaksi atau race condition pada permintaan paralel.
