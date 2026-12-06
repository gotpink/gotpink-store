GOTPINK — paket awal koneksi backend (belum siap menerima pembayaran)

ISI PAKET
- index.html: desain V5 asli sebagai titik awal; perilaku checkout/admin di dalamnya masih DEMO.
- functions/api/products.js: endpoint server untuk membaca katalog aktif.
- functions/api/orders.js: endpoint server untuk membuat order melalui fungsi SQL aman.
- supabase/01-secure-order-rpc.sql: fungsi SQL untuk menghitung harga dari database dan membuat order secara atomik.

PENTING
Paket ini belum mengaktifkan Midtrans, belum mengganti seluruh UI demo V5, dan belum boleh dipakai menerima pembayaran sungguhan. Jangan menghapus teks/peringatan demo di index.html sampai checkout produksi selesai diuji.

LANGKAH SETELAH FILE DIUNGGAH KE REPOSITORY GITHUB
1. Pastikan struktur folder sama persis: index.html, functions/api/products.js, functions/api/orders.js, supabase/01-secure-order-rpc.sql.
2. Di Supabase > SQL Editor, jalankan isi file supabase/01-secure-order-rpc.sql.
3. Di Cloudflare Pages > gotpink-store > Settings > Variables and Secrets, tambahkan untuk Production:
   SUPABASE_URL = https://ibqcxqrrbrdbouynvvtm.supabase.co
   SUPABASE_SERVICE_ROLE_KEY = Secret key Supabase (sb_secret_...). Masukkan langsung di dashboard Cloudflare sebagai secret. JANGAN masukkan ke file HTML, GitHub, atau chat.
4. Redeploy Pages setelah menambahkan secret.

ENDPOINT
GET /api/products
POST /api/orders dengan JSON:
{"customer_roblox_username":"username","customer_whatsapp":"08xxxxxxxxxx","items":[{"product_id":"UUID-PRODUK","quantity":1}]}

CATATAN KEAMANAN
- Fungsi SQL memakai harga database, bukan harga kiriman browser.
- Fungsi SQL mengunci baris produk ketika membuat order agar stok tidak terjual ganda secara bersamaan.
- Status order yang dibuat adalah pending_payment. Belum ada konfirmasi pembayaran otomatis.
- Pastikan hanya admin pemilik yang dapat mengubah katalog dan status order melalui backend terautentikasi.
