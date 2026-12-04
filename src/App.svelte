<script>
  import { auth } from './lib/auth.svelte.js'
  import Login from './lib/Login.svelte'
  import Sidebar from './lib/Sidebar.svelte'
  import { toasts } from './lib/toast.svelte.js'
  import Books from './pages/Books.svelte'
  import Customers from './pages/Customers.svelte'
  import Users from './pages/Users.svelte'

  // Routing lewat hash (#/buku, #/customer, #/user): reload tetap di halaman yang sama,
  // dan tidak bentrok dengan path API (/books, /users) di origin yang sama.
  const pages = { buku: Books, customer: Customers, user: Users }

  function current() {
    const r = location.hash.replace(/^#\/?/, '')
    return r in pages ? r : 'buku'
  }

  let route = $state(current())
  const Page = $derived(pages[route])
</script>

<svelte:window onhashchange={() => (route = current())} />

{#if !auth.token}
  <Login />
{:else}
  <div class="min-h-screen flex bg-surface text-on-surface">
    <Sidebar {route} />

    <main class="flex-1 min-w-0 bg-surface p-page-margin">
      <div class="max-w-6xl mx-auto flex flex-col gap-gutter-lg">
        <Page />
      </div>
    </main>
  </div>
{/if}

<div class="fixed bottom-6 right-6 z-50 flex flex-col gap-gutter-sm w-80 pointer-events-none" aria-live="polite">
  {#each toasts as t (t.id)}
    {#if t.type === 'error'}
      <div class="flex items-center gap-gutter-sm px-gutter-md py-3 rounded-md bg-error-container border border-error" role="alert">
        <span class="material-symbols-outlined text-[18px] text-error-text shrink-0" aria-hidden="true">error</span>
        <span class="font-body text-body-sm text-on-error-container">{t.message}</span>
      </div>
    {:else}
      <div class="flex items-center gap-gutter-sm px-gutter-md py-3 rounded-md bg-surface-panel border border-status-online" role="status">
        <span class="material-symbols-outlined text-[18px] text-status-online shrink-0" aria-hidden="true">check_circle</span>
        <span class="font-body text-body-sm text-on-surface">{t.message}</span>
      </div>
    {/if}
  {/each}
</div>
