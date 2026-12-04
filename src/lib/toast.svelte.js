// Daftar toast global. Panggil toast("pesan") atau toast("pesan", "error") dari mana saja.
export const toasts = $state([])

let nextId = 0

export function toast(message, type = 'success') {
  const id = ++nextId
  toasts.push({ id, message, type })
  setTimeout(() => {
    const i = toasts.findIndex((t) => t.id === id)
    if (i >= 0) toasts.splice(i, 1)
  }, 4000)
}
