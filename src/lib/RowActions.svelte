<script>
  let { name, onedit, ondelete } = $props()
</script>

<td class="px-gutter-md py-3 text-right">
  <div class="inline-flex items-center justify-end gap-gutter-xs">
    <button type="button" class="btn-icon" aria-label="Edit {name}" onclick={onedit}>
      <span class="material-symbols-outlined text-[18px]" aria-hidden="true">edit</span>
    </button>
    <button type="button" class="btn-icon-danger" aria-label="Hapus {name}" onclick={ondelete}>
      <span class="material-symbols-outlined text-[18px]" aria-hidden="true">delete</span>
    </button>
  </div>
</td>
