// Semua panggilan ke Bookstore API lewat fungsi ini.
// Path selalu relatif ("/books"), jadi request ke origin yang sama:
// di dev diteruskan proxy Vite, di VPS oleh Caddy.
import { auth, logout } from './auth.svelte.js'

export class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status // 0 = server tidak bisa dihubungi
  }
}

// token: default kredensial yang sedang login; halaman login mengirim token yang sedang dicoba.
export async function request(method, path, body, token = auth.token) {
  const headers = { 'X-Requested-With': 'bookstore-ui' } // Caddy: 401 tanpa pop-up login browser
  if (token) headers.Authorization = `Basic ${token}`
  if (body) headers['Content-Type'] = 'application/json'

  let res
  try {
    res = await fetch(path, { method, headers, body: body ? JSON.stringify(body) : undefined })
  } catch {
    throw new ApiError(0, 'Server tidak bisa dihubungi')
  }
  if (res.status === 204) return null

  // Password diganti atau dihapus di Caddy saat sedang login: kembali ke halaman login.
  if (res.status === 401 && auth.token) logout(true)

  // Error API selalu {"error": "..."}; response non-JSON (mis. dari Caddy) diberi pesan umum.
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new ApiError(res.status, data?.error ?? `HTTP ${res.status}`)
  return data
}
