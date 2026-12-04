<script>
  // Dua bentuk dari export Stitch:
  // - form (default): header + tombol tutup, isi form, footer Batal / Simpan (hijau)
  // - danger: dialog konfirmasi dengan ikon peringatan, footer Batal / Hapus (merah)
  let { title, onclose, onsubmit, submitLabel = 'Simpan', danger = false, busy = false, banner = '', children } = $props()

  let panel
  const titleId = `modal-${Math.random().toString(36).slice(2)}`

  // Fokus ke field pertama saat dibuka, kembalikan fokus ke tombol pemicu saat ditutup.
  $effect(() => {
    const before = document.activeElement
    panel.querySelector('input, textarea, select, [data-autofocus]')?.focus()
    return () => before?.focus?.()
  })

  function submit(e) {
    e.preventDefault()
    if (!busy) onsubmit()
  }
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && onclose()} />

<div
  class="fixed inset-0 z-40 bg-scrim/75 flex items-center justify-center p-gutter-lg"
  role={danger ? 'alertdialog' : 'dialog'}
  aria-modal="true"
  aria-labelledby={titleId}
>
  <form
    bind:this={panel}
    onsubmit={submit}
    novalidate
    class="w-full {danger ? 'max-w-md' : 'max-w-lg'} rounded-md bg-surface-panel border border-border-subtle overflow-hidden"
  >
    {#if danger}
      <div class="p-gutter-lg flex flex-col gap-gutter-sm">
        <div class="flex items-center gap-gutter-sm">
          <span class="material-symbols-outlined text-[20px] text-error-text" aria-hidden="true">warning</span>
          <h2 id={titleId} class="font-headline text-headline-md text-on-surface">{title}</h2>
        </div>
        <div class="font-body text-body-md text-on-surface-muted">{@render children()}</div>
      </div>
    {:else}
      <div class="flex items-center justify-between px-gutter-lg py-gutter-md border-b border-border-subtle">
        <h2 id={titleId} class="font-headline text-headline-md text-on-surface">{title}</h2>
        <button type="button" aria-label="Tutup modal" onclick={onclose} class="btn-icon hover:bg-surface-hover">
          <span class="material-symbols-outlined text-[18px]" aria-hidden="true">close</span>
        </button>
      </div>
      <div class="flex flex-col gap-gutter-md p-gutter-lg">
        {#if banner}
          <div role="alert" class="flex items-center gap-gutter-sm px-3 py-2.5 rounded-sm bg-error-container border border-error">
            <span class="material-symbols-outlined text-[18px] text-error-text shrink-0" aria-hidden="true">error</span>
            <span class="font-body text-body-sm text-on-error-container">{banner}</span>
          </div>
        {/if}
        {@render children()}
      </div>
    {/if}

    <div class="flex items-center justify-end gap-gutter-sm px-gutter-lg py-gutter-md border-t border-border-subtle bg-surface-panel">
      <button type="button" class="btn-secondary" onclick={onclose} data-autofocus={danger || undefined}>Batal</button>
      <button type="submit" class={danger ? 'btn-danger' : 'btn-primary'} disabled={busy}>
        {busy ? (danger ? 'Menghapus...' : 'Menyimpan...') : submitLabel}
      </button>
    </div>
  </form>
</div>
