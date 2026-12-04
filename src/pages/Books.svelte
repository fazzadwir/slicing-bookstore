<script>
  import { Crud } from '../lib/crud.svelte.js'
  import Field from '../lib/Field.svelte'
  import { rupiah } from '../lib/format.js'
  import Modal from '../lib/Modal.svelte'
  import Pagination from '../lib/Pagination.svelte'
  import RowActions from '../lib/RowActions.svelte'
  import TableState from '../lib/TableState.svelte'

  const bulatPositif = (v) => Number.isInteger(v) && v >= 0

  const c = new Crud({
    path: '/books',
    label: 'Buku',
    blank: { title: '', author: '', price: null, stock: null },
    labels: { title: 'Judul', author: 'Penulis', price: 'Harga', stock: 'Stok' },
    validate(f) {
      const e = {}
      if (!f.title.trim()) e.title = 'Judul wajib diisi'
      if (!f.author.trim()) e.author = 'Penulis wajib diisi'
      if (!bulatPositif(f.price)) e.price = 'Harga wajib diisi, bilangan bulat minimal 0'
      if (!bulatPositif(f.stock)) e.stock = 'Stok wajib diisi, bilangan bulat minimal 0'
      return e
    },
  })
  c.load()
</script>

<header class="flex items-center justify-between gap-gutter-md">
  <div class="flex flex-col gap-gutter-xs">
    <h1 class="font-headline text-headline-lg text-on-surface">Buku</h1>
    <p class="font-body text-body-md text-on-surface-muted">Kelola katalog buku toko</p>
  </div>
  <button type="button" class="btn-primary shrink-0" onclick={c.openAdd}>
    <span class="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
    Tambah Buku
  </button>
</header>

<section aria-label="Daftar katalog buku" class="flex flex-col gap-gutter-md">
  {#if c.status !== 'ok' || c.meta.total === 0}
    <TableState status={c.status} icon="menu_book" emptyText="Belum ada data buku" addLabel="Tambah Buku" onadd={c.openAdd} onretry={c.load} />
  {:else}
    <div class="w-full overflow-x-auto rounded-md border border-border-subtle bg-surface-panel">
      <table class="w-full border-collapse text-left">
        <thead class="bg-surface-panel border-b border-border-subtle">
          <tr>
            <th scope="col" class="th text-right w-16">ID</th>
            <th scope="col" class="th">Judul</th>
            <th scope="col" class="th">Penulis</th>
            <th scope="col" class="th text-right w-36">Harga</th>
            <th scope="col" class="th text-right w-28">Stok</th>
            <th scope="col" class="th text-right w-24">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-border-subtle bg-surface">
          {#each c.rows as b (b.id)}
            <tr class="hover:bg-surface-hover transition-colors duration-100 ease-state-change">
              <td class="td text-right text-on-surface-muted tabular-nums">{b.id}</td>
              <td class="td text-on-surface">{b.title}</td>
              <td class="td text-on-surface-muted">{b.author}</td>
              <td class="td text-right text-on-surface tabular-nums">{rupiah(b.price)}</td>
              <td class="td text-right text-on-surface tabular-nums">
                {#if b.stock === 0}
                  <span class="inline-flex items-center px-2.5 py-0.5 rounded-full bg-error-container text-on-error-container border border-error font-label text-label-sm">Habis</span>
                {:else}
                  {b.stock}
                {/if}
              </td>
              <RowActions name={b.title} onedit={() => c.openEdit(b.id)} ondelete={() => (c.deleting = b)} />
            </tr>
          {/each}
        </tbody>
      </table>
    </div>
    <Pagination meta={c.meta} ongoto={c.goto} onlimit={c.setLimit} />
  {/if}
</section>

{#if c.form}
  {@const err = c.errors}
  <Modal
    title={c.editId !== null ? 'Edit Buku' : 'Tambah Buku'}
    submitLabel={c.editId !== null ? 'Simpan Perubahan' : 'Simpan'}
    busy={c.busy}
    banner={c.banner}
    onclose={c.close}
    onsubmit={c.save}
  >
    <Field id="buku-judul" label="Judul" required error={err.title}>
      <input id="buku-judul" type="text" class="field-input" placeholder="Masukkan judul buku" bind:value={c.form.title} aria-invalid={'title' in err} aria-describedby="buku-judul-error" />
    </Field>
    <Field id="buku-penulis" label="Penulis" required error={err.author}>
      <input id="buku-penulis" type="text" class="field-input" placeholder="Masukkan nama penulis" bind:value={c.form.author} aria-invalid={'author' in err} aria-describedby="buku-penulis-error" />
    </Field>
    <div class="grid grid-cols-2 gap-gutter-md">
      <Field id="buku-harga" label="Harga (Rp)" required error={err.price}>
        <div class="flex items-stretch rounded-sm border bg-surface overflow-hidden focus-within:border-on-surface-muted {'price' in err ? 'border-error' : 'border-border-subtle'}">
          <span class="inline-flex items-center px-3 bg-surface-panel border-r border-border-subtle font-body text-body-md text-on-surface-muted">Rp</span>
          <input id="buku-harga" type="number" min="0" step="1" placeholder="85000" class="w-full bg-surface px-3 py-2 font-body text-body-md text-on-surface placeholder:text-on-surface-muted tabular-nums focus:outline-none" bind:value={c.form.price} aria-invalid={'price' in err} aria-describedby="buku-harga-error" />
        </div>
      </Field>
      <Field id="buku-stok" label="Stok" required error={err.stock}>
        <input id="buku-stok" type="number" min="0" step="1" placeholder="0" class="field-input tabular-nums" bind:value={c.form.stock} aria-invalid={'stock' in err} aria-describedby="buku-stok-error" />
      </Field>
    </div>
  </Modal>
{/if}

{#if c.deleting}
  <Modal danger title="Hapus buku?" submitLabel="Hapus" busy={c.busy} onclose={() => (c.deleting = null)} onsubmit={c.remove}>
    Buku '{c.deleting.title}' akan dihapus permanen.
  </Modal>
{/if}
