<script>
  // Pengganti tabel saat data dimuat, kosong, atau gagal dimuat.
  let { status, icon, emptyText, addLabel, onadd, onretry } = $props()
</script>

{#if status === 'loading'}
  <div class="rounded-md border border-border-subtle bg-surface-panel" role="status" aria-label="Memuat data">
    {#each Array(5) as _, i (i)}
      <div class="flex items-center gap-gutter-md px-gutter-md py-4 border-b border-border-subtle last:border-b-0 animate-pulse">
        <div class="h-3 w-8 rounded-sm bg-surface-hover"></div>
        <div class="h-3 flex-1 rounded-sm bg-surface-hover"></div>
        <div class="h-3 w-1/4 rounded-sm bg-surface-hover"></div>
        <div class="h-3 w-16 rounded-sm bg-surface-hover"></div>
      </div>
    {/each}
  </div>
{:else if status === 'error'}
  <section class="rounded-md border border-error bg-surface-panel py-20 px-gutter-lg flex flex-col items-center justify-center text-center gap-gutter-md">
    <div class="w-12 h-12 rounded-md bg-error-container border border-error flex items-center justify-center">
      <span class="material-symbols-outlined text-[24px] text-error-text" aria-hidden="true">warning</span>
    </div>
    <p class="font-body text-body-md text-on-surface">Gagal memuat data. Server tidak bisa dihubungi.</p>
    <button type="button" class="btn-secondary" onclick={onretry}>Coba lagi</button>
  </section>
{:else}
  <section class="rounded-md border border-border-subtle bg-surface-panel py-20 px-gutter-lg flex flex-col items-center justify-center text-center gap-gutter-md">
    <div class="w-12 h-12 rounded-md bg-surface border border-border-subtle flex items-center justify-center">
      <span class="material-symbols-outlined text-[24px] text-on-surface-muted" aria-hidden="true">{icon}</span>
    </div>
    <p class="font-body text-body-md text-on-surface-muted">{emptyText}</p>
    <button type="button" class="btn-primary" onclick={onadd}>
      <span class="material-symbols-outlined text-[18px]" aria-hidden="true">add</span>
      {addLabel}
    </button>
  </section>
{/if}
