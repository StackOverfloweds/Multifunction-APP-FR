<script setup>
/**
 * Padanan "Folder Grid" di storage/index.blade.php. Aksi hapus dibatasi
 * ke admin/super_admin persis seperti @if(auth()->user()->role === ...)
 * di blade - tapi keputusan role dilempar dari luar lewat prop `canDelete`
 * (dihitung sekali oleh StorageView dari authStore.isAdmin), bukan
 * ditentukan sendiri di sini, supaya komponen ini tetap murni presentational.
 */
defineProps({
  folders: { type: Array, default: () => [] }, // [{id, name, parentId}]
  canDelete: { type: Boolean, default: false },
})

const emit = defineEmits(['open', 'move', 'delete'])
</script>

<template>
  <div v-if="folders.length" class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
    <div
      v-for="folder in folders"
      :key="folder.id"
      class="group relative flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-950/70 px-3 py-3 transition hover:border-indigo-500/60"
    >
      <button type="button" class="flex min-w-0 flex-1 items-center gap-2" @click="emit('open', folder)">
        <svg class="h-6 w-6 flex-shrink-0 text-amber-400" fill="currentColor" viewBox="0 0 24 24">
          <path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
        </svg>
        <span class="truncate text-sm text-slate-200" :title="folder.name">{{ folder.name }}</span>
      </button>

      <div class="flex flex-shrink-0 items-center gap-1.5 opacity-0 transition group-hover:opacity-100">
        <button
          type="button"
          class="text-slate-500 transition hover:text-indigo-400"
          title="Pindahkan folder"
          @click="emit('move', folder)"
        >
          <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 16l-4-4m0 0l4-4m-4 4h14" />
          </svg>
        </button>
        <button
          v-if="canDelete"
          type="button"
          class="text-slate-500 transition hover:text-rose-400"
          title="Hapus folder"
          @click="emit('delete', folder)"
        >
          <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>
