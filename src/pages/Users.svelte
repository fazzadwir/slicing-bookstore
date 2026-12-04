<script>
  import { Crud } from '../lib/crud.svelte.js'
  import Field from '../lib/Field.svelte'
  import { tanggal } from '../lib/format.js'
  import Modal from '../lib/Modal.svelte'
  import Pagination from '../lib/Pagination.svelte'
  import RowActions from '../lib/RowActions.svelte'
  import TableState from '../lib/TableState.svelte'

  const emailValid = (s) => /^.+@.+$/.test(s)

  const c = new Crud({
    path: '/users',
    label: 'User',
    blank: { name: '', email: '', role: 'staff', password: '' },
    labels: { name: 'Nama', email: 'Email', role: 'Role', password: 'Password' },
    validate(f, isEdit) {
      const e = {}
      if (!f.name.trim()) e.name = 'Nama wajib diisi'
      if (!emailValid(f.email.trim())) e.email = f.email.trim() ? 'Email tidak valid' : 'Email wajib diisi'
      if (f.role !== 'admin' && f.role !== 'staff') e.role = 'Role wajib dipilih'
      // Saat edit, password kosong = tidak diganti. Batas 72 mengikuti bcrypt di API.
      if (!isEdit || f.password) {
        if (!f.password) e.password = 'Password wajib diisi'
        else if (f.password.length < 8) e.password = 'Password minimal 8 karakter'
        else if (f.password.length > 72) e.password = 'Password maksimal 72 karakter'
      }
      return e
    },
    // Tanpa field password, API mempertahankan password lama.
    toBody: ({ password, ...rest }) => (password ? { ...rest, password } : rest),
  })
  c.load()

  let showPassword = $state(false)
</script>

<header class="flex items-center justify-between gap-gutter-md">
  <div class="flex flex-col gap-gutter-xs">
    <h1 class="font-headline text-headline-lg text-on-surface">User</h1>
    <p class="font-body text-body-md text-on-surface-muted">Akun staf toko</p>
  </div>
  <button type="button" class="btn-primary shrink-0" onclick={c.openAdd}>
    <span class="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
    Tambah User
  </button>
</header>

<section aria-label="Daftar user" class="flex flex-col gap-gutter-md">
  {#if c.status !== 'ok' || c.meta.total === 0}
    <TableState status={c.status} icon="manage_accounts" emptyText="Belum ada data user" addLabel="Tambah User" onadd={c.openAdd} onretry={c.load} />
  {:else}
    <div class="w-full overflow-x-auto rounded-md border border-border-subtle bg-surface-panel">
      <table class="w-full border-collapse text-left">
        <thead class="bg-surface-panel border-b border-border-subtle">
          <tr>
            <th scope="col" class="th text-right w-16">ID</th>
            <th scope="col" class="th">Nama</th>
            <th scope="col" class="th">Email</th>
            <th scope="col" class="th w-28">Role</th>
            <th scope="col" class="th w-36">Dibuat</th>
            <th scope="col" class="th text-right w-24">Aksi</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-border-subtle bg-surface">
          {#each c.rows as u (u.id)}
            <tr class="hover:bg-surface-hover transition-colors duration-100 ease-state-change">
              <td class="td text-right text-on-surface-muted tabular-nums">{u.id}</td>
              <td class="td text-on-surface">{u.name}</td>
              <td class="td text-on-surface-muted">{u.email}</td>
              <td class="px-gutter-md py-3">
                <span
                  class="inline-flex items-center px-2.5 py-0.5 rounded-full border font-label text-label-sm
                    {u.role === 'admin' ? 'bg-role-admin-bg text-role-admin-text border-role-admin-border' : 'bg-surface-panel text-on-surface-muted border-border-subtle'}"
                >{u.role}</span>
              </td>
              <td class="td text-on-surface-muted tabular-nums">{tanggal(u.created_at)}</td>
              <RowActions name={u.name} onedit={() => c.openEdit(u.id)} ondelete={() => (c.deleting = u)} />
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
  {@const isEdit = c.editId !== null}
  <Modal
    title={isEdit ? 'Edit User' : 'Tambah User'}
    submitLabel={isEdit ? 'Simpan Perubahan' : 'Simpan'}
    busy={c.busy}
    banner={c.banner}
    onclose={c.close}
    onsubmit={c.save}
  >
    <Field id="user-nama" label="Nama" required error={err.name}>
      <input id="user-nama" type="text" class="field-input" placeholder="Masukkan nama user" bind:value={c.form.name} aria-invalid={'name' in err} aria-describedby="user-nama-error" />
    </Field>
    <Field id="user-email" label="Email" required error={err.email}>
      <input id="user-email" type="email" class="field-input" placeholder="nama@toko.id" bind:value={c.form.email} aria-invalid={'email' in err} aria-describedby="user-email-error" />
    </Field>
    <div class="flex flex-col gap-1.5">
      <span id="user-role-label" class="field-label">Role<span class="text-error-text">*</span></span>
      <div role="radiogroup" aria-labelledby="user-role-label" class="grid grid-cols-2 gap-1 p-1 rounded-sm bg-surface border border-border-subtle">
        {#each ['admin', 'staff'] as r (r)}
          {@const on = c.form.role === r}
          <button
            type="button"
            role="radio"
            aria-checked={on}
            onclick={() => (c.form.role = r)}
            class="py-1.5 px-3 rounded-sm border font-label text-label-lg transition-colors duration-100 ease-state-change
              {on ? 'bg-surface-panel border-border-subtle text-on-surface' : 'border-transparent text-on-surface-muted hover:text-on-surface'}"
          >{r}</button>
        {/each}
      </div>
      {#if err.role}<p class="field-error">{err.role}</p>{/if}
    </div>
    <Field
      id="user-password"
      label="Password"
      required={!isEdit}
      error={err.password}
      hint={isEdit ? 'Kosongkan bila tidak ingin mengganti password' : 'Minimal 8 karakter'}
    >
      <div class="relative flex items-center">
        <input
          id="user-password"
          type={showPassword ? 'text' : 'password'}
          autocomplete="new-password"
          class="field-input pr-10"
          placeholder={isEdit ? '' : '••••••••'}
          bind:value={c.form.password}
          aria-invalid={'password' in err}
          aria-describedby={err.password ? 'user-password-error' : 'user-password-hint'}
        />
        <button
          type="button"
          class="absolute right-2 inline-flex items-center justify-center w-7 h-7 rounded-sm text-on-surface-muted hover:text-on-surface"
          aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
          onclick={() => (showPassword = !showPassword)}
        >
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">{showPassword ? 'visibility_off' : 'visibility'}</span>
        </button>
      </div>
    </Field>
  </Modal>
{/if}

{#if c.deleting}
  <Modal danger title="Hapus user?" submitLabel="Hapus" busy={c.busy} onclose={() => (c.deleting = null)} onsubmit={c.remove}>
    User '{c.deleting.name}' akan dihapus permanen.
  </Modal>
{/if}
