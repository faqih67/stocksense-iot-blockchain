# StockSense — Dashboard IoT Gudang Restoran

Prototype web dengan HTML, CSS, JavaScript murni. Tidak memerlukan npm, database atau koneksi internet.

## Cara menjalankan
1. Ekstrak ZIP.
2. Buka folder `restaurant-iot-dashboard` di Visual Studio Code (File > Open Folder).
3. Buka `index.html` di browser dengan klik dua kali melalui File Explorer, atau gunakan ekstensi Live Server di VS Code dan klik kanan `index.html` > Open with Live Server.
4. Gunakan menu Dashboard, Stok bahan, Perangkat IoT, Notifikasi, Riwayat stok.

## Menguji fungsi
- Tambah bahan, ubah jumlah, atau gunakan tombol +/− untuk stok masuk dan keluar. Stok tidak boleh negatif dan kode bahan harus unik.
- Turunkan stok hingga sama dengan atau di bawah batas minimum untuk memunculkan peringatan.
- Pada Perangkat IoT, masukkan suhu cold storage 8 °C, freezer -12 °C atau kelembapan 80% untuk menguji peringatan sensor. Tombol Simulasikan sensor menghasilkan pembacaan acak.
- Riwayat stok dapat diekspor ke CSV.
- Data awal adalah contoh; perubahan disimpan menggunakan localStorage di browser yang sama. Untuk reset, hapus data situs/localStorage key `stocksense-v1`.

## Struktur file
- index.html: struktur halaman dan dialog.
- style.css: desain responsif.
- app.js: logika inventaris, simulasi, notifikasi dan penyimpanan lokal.

## Batasan
Belum terhubung ke perangkat IoT fisik, belum memakai database server, autentikasi atau multi-user, dan tidak memantau saat halaman ditutup. Tanggal kedaluwarsa diinput manual, bukan dideteksi sensor. Batas sensor adalah asumsi untuk demonstrasi, bukan pengganti SOP keamanan pangan restoran. Untuk implementasi nyata, tambahkan ESP32, sensor yang sesuai, MQTT/HTTP, backend, database, autentikasi, dan prosedur kalibrasi.
