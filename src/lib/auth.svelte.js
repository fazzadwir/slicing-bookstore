// Login memakai akun basic auth Caddy di VPS (admin / dev), belum memakai tabel users
// (login + JWT baru ada di tahap 2 API). Kredensial disimpan di sessionStorage,
// jadi hilang saat tab browser ditutup.
const KEY = 'bookstore-auth'
const saved = JSON.parse(sessionStorage.getItem(KEY) ?? 'null')

export const auth = $state({
  user: saved?.user ?? '',
  token: saved?.token ?? '', // isi header "Authorization: Basic <token>"
  expired: false, // true = keluar otomatis karena API menolak (401)
})

// "admin" + "rahasia" -> base64 "admin:rahasia" (aman untuk huruf non-ASCII).
export function basicToken(user, pass) {
  const bytes = new TextEncoder().encode(`${user}:${pass}`)
  return btoa(String.fromCharCode(...bytes))
}

export function setLogin(user, token) {
  Object.assign(auth, { user, token, expired: false })
  sessionStorage.setItem(KEY, JSON.stringify({ user, token }))
}

export function logout(expired = false) {
  Object.assign(auth, { user: '', token: '', expired })
  sessionStorage.removeItem(KEY)
}
