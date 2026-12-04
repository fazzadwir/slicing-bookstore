// Helper format tampilan. Fungsi biasa (tanpa Svelte) supaya bisa diuji dengan `node --test`.

// 85000 -> "Rp85.000"
export function rupiah(n) {
  return 'Rp' + n.toLocaleString('id-ID')
}

// "2026-12-04T10:00:00Z" -> "4 Des 2026"
export function tanggal(iso) {
  return new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
}

// Pesan validasi API diawali nama field: "title wajib diisi" -> "title".
// Mengembalikan null bila kata pertama bukan field yang dikenal.
const FIELDS = ['title', 'author', 'price', 'stock', 'name', 'email', 'role', 'password']
export function fieldFromError(msg) {
  const first = msg.split(' ')[0]
  return FIELDS.includes(first) ? first : null
}

// "email sudah dipakai" -> "Email sudah dipakai"
export function kapital(s) {
  return s.charAt(0).toUpperCase() + s.slice(1)
}
