// Semua panggilan ke Bookstore API lewat fungsi ini.
// Path selalu relatif ("/books"), jadi request ke origin yang sama:
// di dev diteruskan proxy Vite, di VPS oleh Caddy (basic auth ikut otomatis).

export class ApiError extends Error {
  constructor(status, message) {
    super(message)
    this.status = status // 0 = server tidak bisa dihubungi
  }
}

export async function request(method, path, body) {
  let res
  try {
    res = await fetch(path, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new ApiError(0, 'Server tidak bisa dihubungi')
  }
  if (res.status === 204) return null

  // Error API selalu {"error": "..."}; response non-JSON (mis. dari proxy) diberi pesan umum.
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new ApiError(res.status, data?.error ?? `HTTP ${res.status}`)
  return data
}
