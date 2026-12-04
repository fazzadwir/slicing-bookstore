# Bookstore Admin (slicing-bookstore)

UI admin toko buku hasil slicing desain Google Stitch ke Svelte. Semua data diambil langsung dari [Bookstore API](../learn-api) (repo `learn-api`), tanpa data dummy.

Stack: Svelte 5 + Vite, Tailwind CSS v4. Tanpa SvelteKit, router, atau state library.

## Urutan membaca kode

1. `design/stitch-export.html`: desain asli dari Stitch (11 layar). Buka di browser. Halaman login tidak ada di export; dibuat dari komponen yang sama.
2. `src/app.css`: token desain (warna, spasi, font) dari export, plus class komponen seperti `btn-primary` dan `field-input`.
3. `src/lib/api.js`: satu fungsi `request()` untuk semua panggilan API.
4. `src/lib/crud.svelte.js`: alur daftar, tambah, edit, hapus, dan cara error API ditampilkan. **Pahami file ini dulu.**
5. `src/pages/Books.svelte`: contoh halaman lengkap. `Customers.svelte` dan `Users.svelte` memakai pola yang sama.
6. `src/lib/*.svelte`: komponen kecil (Modal, Field, Pagination, dll).

## Menjalankan di laptop

Prasyarat: Node.js 20.19+ atau 22.12+ (syarat Vite 8), dan Bookstore API berjalan di `localhost:8080` (lihat README di `learn-api`).

```sh
# terminal 1: API
cd ../learn-api
export DATABASE_URL=postgres://localhost:5432/bookstore
ALLOW_RESET=true go run .

# terminal 2: UI
npm install
npm run dev
```

Buka `http://localhost:5173/app/`. API lokal tidak memakai basic auth, jadi username dan password apa saja diterima di halaman login.

Ingin memakai data di VPS? Arahkan proxy ke sana, lalu login dengan akun `admin` atau `dev`:

```sh
API_URL=http://<ip-vps> npm run dev
```

Vite meneruskan request `/books`, `/customers`, `/users`, dan `/health` ke `localhost:8080` (lihat `vite.config.js`). Browser melihatnya sebagai satu origin, jadi API tidak perlu CORS.

## Test

```sh
npm test        # helper format (rupiah, tanggal, pemetaan error)
npm run build   # memastikan semua komponen bisa di-compile
```

## Halaman dan endpoint

| Layar | Endpoint |
|---|---|
| Daftar Buku / Customer / User | `GET /books`, `/customers`, `/users` dengan `?page=&limit=` |
| Tambah | `POST /{resource}` |
| Edit | `GET /{resource}/{id}` untuk isi awal, lalu `PUT /{resource}/{id}` |
| Hapus | `DELETE /{resource}/{id}` |
| Status server di sidebar | `GET /health`, dicek tiap 15 detik |

Error dari API (`{"error": "..."}`):

| Status | Tampil sebagai |
|---|---|
| 400 | pesan di bawah field terkait (mis. `title wajib diisi` jadi "Judul wajib diisi"), atau banner merah di form |
| 404 | toast merah, modal ditutup, daftar dimuat ulang |
| 409 | banner merah di form, mis. "Email sudah dipakai" |
| 5xx / server mati | toast merah, modal tetap terbuka |

## Login

Login memakai akun basic auth Caddy di VPS (`admin` / `dev`), karena API tahap 1 belum punya endpoint login.

- Halaman login mengecek kredensial dengan memanggil `GET /books?limit=1`: `200` berarti benar, `401` berarti salah.
- Kredensial disimpan di `sessionStorage` (`src/lib/auth.svelte.js`) dan dikirim sebagai header `Authorization: Basic ...` di setiap request. Isinya hilang saat tab ditutup.
- Setiap request juga mengirim `X-Requested-With: bookstore-ui`. Caddy memakai header ini untuk tidak memunculkan pop-up login bawaan browser saat password salah.
- Bila API menolak di tengah sesi (mis. password diganti), UI kembali ke halaman login dengan pesan "Sesi berakhir".

> Selama VPS belum memakai HTTPS (belum ada domain), password terkirim tanpa enkripsi. Jangan pakai password yang juga dipakai di tempat lain.

## Deploy ke VPS

UI disajikan Caddy di `http://<ip-vps>/app/` sebagai file statis tanpa basic auth. Data tetap dikunci: semua request API butuh login.

Sekali saja: pasang blok `/app/` dari `learn-api/deploy/Caddyfile` di VPS (langkahnya di `learn-api/NOTES.md`, bagian "Deploy UI").

Setiap update (alamat VPS ada di `NOTES.md` repo API, yang private):

```sh
DEPLOY_HOST=user@<ip-vps> ./deploy.sh
```

Script ini menjalankan test dan build, meng-upload `dist/`, lalu memasangnya ke `/opt/slicing-bookstore/dist`. Versi sebelumnya disimpan sebagai `dist.prev`. Password sudo VPS diminta sekali.
