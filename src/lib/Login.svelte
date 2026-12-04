<script>
  import { request } from './api.js'
  import { auth, basicToken, setLogin } from './auth.svelte.js'

  let user = $state('')
  let pass = $state('')
  let show = $state(false)
  let error = $state('')
  let busy = $state(false)

  // Kredensial dicek dengan memanggil endpoint yang dikunci: 200 = benar, 401 = salah.
  async function submit(e) {
    e.preventDefault()
    error = ''
    if (!user.trim() || !pass) {
      error = 'Username dan password wajib diisi'
      return
    }
    busy = true
    const token = basicToken(user.trim(), pass)
    try {
      await request('GET', '/books?limit=1', undefined, token)
      setLogin(user.trim(), token)
    } catch (err) {
      error = err.status === 401 ? 'Username atau password salah' : err.message
    } finally {
      busy = false
    }
  }
</script>

<main class="min-h-screen flex items-center justify-center bg-surface p-gutter-lg">
  <form onsubmit={submit} novalidate class="w-full max-w-sm rounded-md bg-surface-panel border border-border-subtle overflow-hidden">
    <div class="flex flex-col gap-gutter-xs px-gutter-lg pt-gutter-lg">
      <div class="flex items-center gap-gutter-sm pb-gutter-md">
        <span class="material-symbols-outlined text-[20px] text-status-online" aria-hidden="true">menu_book</span>
        <span class="font-title text-title-sm text-on-surface tracking-tight">Bookstore Admin</span>
      </div>
      <h1 class="font-headline text-headline-lg text-on-surface">Masuk</h1>
      <p class="font-body text-body-md text-on-surface-muted">Gunakan akun admin atau dev.</p>
    </div>

    <div class="flex flex-col gap-gutter-md p-gutter-lg">
      {#if error || auth.expired}
        <div role="alert" class="flex items-center gap-gutter-sm px-3 py-2.5 rounded-sm bg-error-container border border-error">
          <span class="material-symbols-outlined text-[18px] text-error-text shrink-0" aria-hidden="true">error</span>
          <span class="font-body text-body-sm text-on-error-container">{error || 'Sesi berakhir, silakan masuk lagi.'}</span>
        </div>
      {/if}

      <div class="flex flex-col gap-1.5">
        <label for="login-user" class="field-label">Username</label>
        <!-- svelte-ignore a11y_autofocus -->
        <input id="login-user" type="text" autocomplete="username" autocapitalize="none" autofocus class="field-input" bind:value={user} />
      </div>

      <div class="flex flex-col gap-1.5">
        <label for="login-pass" class="field-label">Password</label>
        <div class="relative flex items-center">
          <input id="login-pass" type={show ? 'text' : 'password'} autocomplete="current-password" class="field-input pr-10" bind:value={pass} />
          <button
            type="button"
            class="absolute right-2 inline-flex items-center justify-center w-7 h-7 rounded-sm text-on-surface-muted hover:text-on-surface"
            aria-label={show ? 'Sembunyikan password' : 'Tampilkan password'}
            onclick={() => (show = !show)}
          >
            <span class="material-symbols-outlined text-[18px]" aria-hidden="true">{show ? 'visibility_off' : 'visibility'}</span>
          </button>
        </div>
      </div>

      <button type="submit" class="btn-primary w-full mt-gutter-xs" disabled={busy}>{busy ? 'Memeriksa...' : 'Masuk'}</button>
    </div>
  </form>
</main>
