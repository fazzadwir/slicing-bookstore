<script>
  import { auth, logout } from './auth.svelte.js'

  let { route } = $props()

  const menu = [
    { id: 'buku', label: 'Buku', icon: 'library_books' },
    { id: 'customer', label: 'Customer', icon: 'group' },
    { id: 'user', label: 'User', icon: 'manage_accounts' },
  ]

  // Status server dari GET /health: dicek saat dibuka lalu tiap 15 detik.
  let online = $state(true)

  async function check() {
    try {
      online = (await fetch('/health')).ok
    } catch {
      online = false
    }
  }

  $effect(() => {
    check()
    const timer = setInterval(check, 15_000)
    return () => clearInterval(timer)
  })
</script>

<aside class="w-60 shrink-0 h-screen sticky top-0 bg-surface-panel border-r border-border-subtle flex flex-col justify-between">
  <div class="flex flex-col gap-gutter-lg p-gutter-md">
    <div class="flex items-center gap-gutter-sm px-gutter-sm py-gutter-xs">
      <span class="material-symbols-outlined text-[20px] text-status-online" aria-hidden="true">menu_book</span>
      <span class="font-title text-title-sm text-on-surface tracking-tight">Bookstore Admin</span>
    </div>

    <nav aria-label="Navigasi utama" class="flex flex-col gap-gutter-xs">
      {#each menu as m (m.id)}
        {@const active = route === m.id}
        <a
          href="#/{m.id}"
          aria-current={active ? 'page' : undefined}
          class="flex items-center gap-gutter-sm px-gutter-sm py-2 rounded-sm border transition-colors duration-100 ease-state-change
            {active ? 'bg-surface-hover text-on-surface border-border-subtle' : 'text-on-surface-muted hover:text-on-surface hover:bg-surface-hover border-transparent'}"
        >
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">{m.icon}</span>
          <span class="font-label text-label-lg">{m.label}</span>
        </a>
      {/each}
    </nav>
  </div>

  <div class="p-gutter-md border-t border-border-subtle flex flex-col gap-gutter-xs">
    <div class="flex items-center justify-between gap-gutter-sm px-gutter-sm">
      <span class="flex items-center gap-gutter-sm min-w-0 font-body text-body-sm text-on-surface">
        <span class="material-symbols-outlined text-[18px] text-on-surface-muted" aria-hidden="true">account_circle</span>
        <span class="truncate">{auth.user}</span>
      </span>
      <button type="button" class="btn-icon" aria-label="Keluar" title="Keluar" onclick={() => logout()}>
        <span class="material-symbols-outlined text-[18px]" aria-hidden="true">logout</span>
      </button>
    </div>
    <div class="flex items-center gap-gutter-sm px-gutter-sm py-1.5" role="status">
      <span class="inline-block w-2 h-2 rounded-full shrink-0 {online ? 'bg-status-online' : 'bg-error'}" aria-hidden="true"></span>
      <span class="font-body text-body-sm text-on-surface-muted">{online ? 'Server online' : 'Server offline'}</span>
    </div>
  </div>
</aside>
