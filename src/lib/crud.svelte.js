// Logika daftar + tambah/edit/hapus yang sama untuk /books, /customers, dan /users.
// Tiap halaman hanya menyiapkan: path, label, isi form kosong, validasi, dan body request.
import { ApiError, request } from './api.js'
import { fieldFromError, kapital } from './format.js'
import { toast } from './toast.svelte.js'

export class Crud {
  rows = $state([])
  meta = $state({ page: 1, limit: 10, total: 0 })
  status = $state('loading') // loading | ok | error

  form = $state(null) // null = modal tertutup
  editId = $state(null) // null = mode tambah
  errors = $state({}) // pesan per field, tampil di bawah input
  banner = $state('') // pesan error di atas form
  busy = $state(false)

  deleting = $state(null) // item yang sedang dikonfirmasi hapus

  /**
   * @param {object} o
   * @param {string} o.path        contoh "/books"
   * @param {string} o.label       contoh "Buku", dipakai di toast
   * @param {object} o.blank       isi form kosong
   * @param {object} o.labels      nama field API -> label UI, contoh { title: "Judul" }
   * @param {(form: object, isEdit: boolean) => object} o.validate  mengembalikan { field: pesan }
   * @param {(form: object, isEdit: boolean) => object} [o.toBody]  body request, default = form
   */
  constructor(o) {
    this.o = o
  }

  load = async () => {
    this.status = 'loading'
    const { page, limit } = this.meta
    try {
      const res = await request('GET', `${this.o.path}?page=${page}&limit=${limit}`)
      // Halaman jadi kosong (mis. item terakhirnya dihapus): mundur satu halaman.
      if (res.data.length === 0 && page > 1) {
        this.meta.page = page - 1
        return this.load()
      }
      this.rows = res.data
      this.meta = res.meta
      this.status = 'ok'
    } catch {
      this.status = 'error'
    }
  }

  goto = (page) => {
    this.meta.page = page
    this.load()
  }

  setLimit = (limit) => {
    this.meta.limit = limit
    this.goto(1)
  }

  openAdd = () => {
    this.#reset()
    this.editId = null
    this.form = { ...this.o.blank }
  }

  openEdit = async (id) => {
    try {
      const item = await request('GET', `${this.o.path}/${id}`)
      this.#reset()
      this.editId = id
      // Ambil hanya field form; password tidak pernah dikirim API, jadi tetap kosong.
      this.form = Object.fromEntries(Object.keys(this.o.blank).map((k) => [k, item[k] ?? this.o.blank[k]]))
    } catch (e) {
      this.#fail(e, 'Gagal memuat data')
    }
  }

  close = () => {
    this.form = null
  }

  save = async () => {
    const isEdit = this.editId !== null
    this.errors = this.o.validate(this.form, isEdit)
    this.banner = ''
    if (Object.keys(this.errors).length) return

    this.busy = true
    try {
      const body = this.o.toBody ? this.o.toBody(this.form, isEdit) : this.form
      if (isEdit) await request('PUT', `${this.o.path}/${this.editId}`, body)
      else await request('POST', this.o.path, body)
      this.form = null
      toast(`${this.o.label} berhasil ${isEdit ? 'diperbarui' : 'ditambahkan'}`)
      this.load()
    } catch (e) {
      this.#fail(e, 'Gagal menyimpan')
    } finally {
      this.busy = false
    }
  }

  remove = async () => {
    this.busy = true
    try {
      await request('DELETE', `${this.o.path}/${this.deleting.id}`)
      this.deleting = null
      toast(`${this.o.label} berhasil dihapus`)
      this.load()
    } catch (e) {
      this.#fail(e, 'Gagal menghapus')
    } finally {
      this.busy = false
    }
  }

  #reset() {
    this.errors = {}
    this.banner = ''
  }

  // Pemetaan error API ke UI (lihat design.md, keputusan 6).
  #fail(e, prefix) {
    const status = e instanceof ApiError ? e.status : 0
    const msg = e.message

    if (status === 404) {
      this.form = null
      this.deleting = null
      toast(`${this.o.label} tidak ditemukan, mungkin sudah dihapus`, 'error')
      this.load()
      return
    }
    if (this.form && status === 400) {
      const field = fieldFromError(msg)
      if (field && field in this.form) {
        // "title wajib diisi" -> "Judul wajib diisi"
        this.errors = { [field]: `${this.o.labels[field]}${msg.slice(field.length)}` }
      } else {
        this.banner = kapital(msg)
      }
      return
    }
    if (this.form && status === 409) {
      // "email sudah dipakai": banner di atas form, input email ditandai merah tanpa pesan.
      const field = fieldFromError(msg)
      this.errors = field ? { [field]: '' } : {}
      this.banner = kapital(msg)
      return
    }
    toast(`${prefix}: ${msg}`, 'error')
  }
}
