<script>
  let { meta, ongoto, onlimit } = $props()
  const pages = $derived(Math.max(1, Math.ceil(meta.total / meta.limit)))
</script>

<nav aria-label="Navigasi halaman tabel" class="flex items-center justify-between gap-gutter-md pt-1">
  <p class="font-body text-body-sm text-on-surface-muted tabular-nums">
    Halaman {meta.page} dari {pages} · {meta.total} data
  </p>

  <div class="flex items-center gap-gutter-sm">
    <label class="inline-flex items-center">
      <span class="sr-only">Jumlah per halaman</span>
      <select
        value={meta.limit}
        onchange={(e) => onlimit(+e.currentTarget.value)}
        class="rounded-sm bg-surface-panel text-on-surface border border-border-subtle px-3 py-1.5 font-body text-body-sm focus:outline-none focus:border-on-surface-muted"
      >
        {#each [10, 20, 50] as n (n)}
          <option value={n}>{n} per halaman</option>
        {/each}
      </select>
    </label>
    <button type="button" class="btn-secondary py-1.5 text-body-sm disabled:bg-surface disabled:text-on-surface-muted disabled:opacity-100" disabled={meta.page <= 1} onclick={() => ongoto(meta.page - 1)}>Sebelumnya</button>
    <button type="button" class="btn-secondary py-1.5 text-body-sm disabled:bg-surface disabled:text-on-surface-muted disabled:opacity-100" disabled={meta.page >= pages} onclick={() => ongoto(meta.page + 1)}>Berikutnya</button>
  </div>
</nav>
