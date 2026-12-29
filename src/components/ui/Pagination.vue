<script setup>
/**
 * Padanan Vue dari {{ $files->links() }} (Laravel paginator) di blade.
 * Diberi props generik (currentPage/lastPage/total) supaya bisa dipakai
 * ulang untuk listing lain di luar Storage (mis. User Management) tanpa
 * terikat ke shape data FileStoragePaginator secara langsung.
 */
const props = defineProps({
  currentPage: { type: Number, required: true },
  lastPage: { type: Number, required: true },
  total: { type: Number, default: 0 },
})

const emit = defineEmits(['change'])

function go(target) {
  if (target < 1 || target > props.lastPage || target === props.currentPage) return
  emit('change', target)
}
</script>

<template>
  <div v-if="lastPage > 1" class="flex flex-col items-center justify-between gap-3 pt-2 text-xs text-slate-400 sm:flex-row">
    <span>Halaman <strong class="text-slate-300">{{ currentPage }}</strong> dari {{ lastPage }} &middot; {{ total }} total</span>
    <div class="flex items-center gap-1.5">
      <button
        type="button"
        class="rounded-lg border border-slate-800 bg-slate-950/80 px-3 py-1.5 font-semibold text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
        :disabled="currentPage <= 1"
        @click="go(currentPage - 1)"
      >
        &larr; Sebelumnya
      </button>
      <button
        type="button"
        class="rounded-lg border border-slate-800 bg-slate-950/80 px-3 py-1.5 font-semibold text-slate-300 transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
        :disabled="currentPage >= lastPage"
        @click="go(currentPage + 1)"
      >
        Berikutnya &rarr;
      </button>
    </div>
  </div>
</template>
