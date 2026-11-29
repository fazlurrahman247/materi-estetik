# Ruang Catatan

Aplikasi web sederhana untuk mengubah materi belajar menjadi catatan yang rapi.

## Menjalankan

Buka `index.html` di browser. Halaman pertama untuk menempelkan materi, halaman kedua untuk
memeriksa pratinjau, memilih pola kertas, dan mengunduh PDF langsung. File HTML, CSS, JavaScript,
font sistem, dan pustaka PDF tersedia lokal sehingga aplikasi dapat dibuka tanpa internet.

Markdown yang didukung mencakup judul, daftar, kutipan, blok kode, **tebal**,
*miring*, `kode`, dan ~~coret~~. Pilih kertas bergaris, kotak-kotak, atau polos.

Saat di-host melalui HTTPS, service worker menyimpan aset aplikasi untuk kunjungan offline
setelah pertama kali berhasil dibuka online. Mode `file://` tetap berjalan dari berkas lokal
tanpa service worker.