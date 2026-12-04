<script>
  // Label + input + pesan error/hint, seperti field di modal export.
  // error: undefined = valid, "" = ditandai merah tanpa pesan, "..." = pesan merah.
  let { id, label, required = false, optional = false, hint = '', error, children } = $props()
</script>

<div class="flex flex-col gap-1.5">
  <div class="flex items-center justify-between">
    <label for={id} class="field-label">
      {label}{#if required}<span class="text-error-text">*</span>{/if}
    </label>
    {#if optional}<span class="field-hint">Opsional</span>{/if}
  </div>
  {@render children()}
  {#if error}
    <p id="{id}-error" class="field-error">{error}</p>
  {:else if hint}
    <p id="{id}-hint" class="field-hint">{hint}</p>
  {/if}
</div>
