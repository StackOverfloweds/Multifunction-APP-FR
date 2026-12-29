<script setup>
/**
 * Padanan <nav> breadcrumb di storage/index.blade.php. Menerima daftar
 * crumb ({id, name}) yang sudah dihitung oleh useFolderTree().breadcrumbOf(),
 * jadi komponen ini murni presentational - tidak tahu cara membangun rantai
 * folder-nya sendiri.
 */
defineProps({
  crumbs: { type: Array, default: () => [] }, // [{id, name}]
})

const emit = defineEmits(['navigate'])
</script>

<template>
  <nav class="flex flex-wrap items-center gap-1 text-xs text-slate-400">
    <button
      type="button"
      class="flex items-center gap-1 rounded-lg px-2 py-1 transition hover:bg-slate-800 hover:text-slate-200"
      :class="crumbs.length === 0 ? 'font-semibold text-indigo-400' : ''"
      @click="emit('navigate', null)"
    >
      <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
        />
      </svg>
      Root
    </button>

    <template v-for="(crumb, index) in crumbs" :key="crumb.id">
      <span class="text-slate-700">/</span>
      <button
        type="button"
        class="rounded-lg px-2 py-1 transition hover:bg-slate-800 hover:text-slate-200"
        :class="index === crumbs.length - 1 ? 'font-semibold text-indigo-400' : ''"
        @click="emit('navigate', crumb.id)"
      >
        {{ crumb.name }}
      </button>
    </template>
  </nav>
</template>
