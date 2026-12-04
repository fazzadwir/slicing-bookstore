<script>
  import { Crud } from '../lib/crud.svelte.js'
  import Field from '../lib/Field.svelte'
  import Modal from '../lib/Modal.svelte'
  import Pagination from '../lib/Pagination.svelte'
  import RowActions from '../lib/RowActions.svelte'
  import TableState from '../lib/TableState.svelte'

  // Sama dengan validEmail di API: ada "@" di tengah.
  const emailValid = (s) => /^.+@.+$/.test(s)

  const c = new Crud({
    path: '/customers',
    label: 'Customer',
    blank: { name: '', email: '', phone: '', address: '' },
    labels: { name: 'Nama', email: 'Email' },
    validate(f) {
      const e = {}
      if (!f.name.trim()) e.name = 'Nama wajib diisi'
      if (f.email.trim() && !emailValid(f.email.trim())) e.email = 'Email tidak valid'
      return e
    },
  })
  c.load()
</script>

<header class="flex items-center justify-between gap-gutter-md">
  <div class="flex flex-col gap-gutter-xs">
    <h1 class="font-headline text-headline-lg text-on-surface">Customer</h1>
    <p class="font-body text-body-md text-on-surface-muted">Data pembeli toko</p>
  </div>
  <button type="button" class="btn-primary shrink-0" onclick={c.openAdd}>
    <span class="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
    Tambah Customer
  </button>
</header>

<section aria-label="Daftar customer" class="flex flex-col gap-gutter-md">
  {#if c.status !== 'ok' || c.meta.total === 0}
    <TableState status={c.status} icon="group" emptyText="Belum ada data customer" addLabel="Tambah Customer" onadd={c.openAdd} onretry={c.load} />
  {:else}
    <div class="w-full overflow-x-auto rounded-md border border-border-subtle bg-surface-panel">
      <table class="w-full border-collapse text-left">
        <thead class="bg-surface-panel border-b border-border-subtle">
          <tr>
            <th scope="col" class="th text-right w-16">ID</th>
            <th scope="col" class="th">Nama</th>
            <th scope="col" class="th">Email</th>
            <th scope="col" class="th">Telepon</th>
            <th scope="col" class="th">Alamat</th>
            <th scope="col" class="th text-right w-24">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-border-subtle bg-surface">
          {#each c.rows as x (x.id)}
            <tr class="hover:bg-surface-hover transition-colors duration-100 ease-state-change">
              <td class="td text-right text-on-surface-muted tabular-nums">{x.id}</td>
              <td class="td text-on-surface">{x.name}</td>
              <td class="td text-on-surface-muted">{x.email || '-'}</td>
              <td class="td text-on-surface-muted tabular-nums">{x.phone || '-'}</td>
              <td class="td text-on-surface-muted">{x.address || '-'}</td>
              <RowActions name={x.name} onedit={() => c.openEdit(x.id)} ondelete={() => (c.deleting = x)} />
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
    title={c.editId !== null ? 'Edit Customer' : 'Tambah Customer'}
    submitLabel={c.editId !== null ? 'Simpan Perubahan' : 'Simpan'}
    busy={c.busy}
    banner={c.banner}
    onclose={c.close}
    onsubmit={c.save}
  >
    <Field id="customer-nama" label="Nama" required error={err.name}>
      <input id="customer-nama" type="text" class="field-input" placeholder="Masukkan nama customer" bind:value={c.form.name} aria-invalid={'name' in err} aria-describedby="customer-nama-error" />
    </Field>
    <Field id="customer-email" label="Email" optional error={err.email}>
      <input id="customer-email" type="email" class="field-input" placeholder="nama@mail.com" bind:value={c.form.email} aria-invalid={'email' in err} aria-describedby="customer-email-error" />
    </Field>
    <Field id="customer-telepon" label="Telepon">
      <input id="customer-telepon" type="tel" class="field-input tabular-nums" placeholder="0812xxxxxxxx" bind:value={c.form.phone} />
    </Field>
    <Field id="customer-alamat" label="Alamat">
      <textarea id="customer-alamat" rows="3" class="field-input" placeholder="Masukkan alamat lengkap" bind:value={c.form.address}></textarea>
    </Field>
  </Modal>
{/if}

{#if c.deleting}
  <Modal danger title="Hapus customer?" submitLabel="Hapus" busy={c.busy} onclose={() => (c.deleting = null)} onsubmit={c.remove}>
    Customer '{c.deleting.name}' akan dihapus permanen.
  </Modal>
{/if}
