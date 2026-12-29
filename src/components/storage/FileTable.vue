<script setup>
import { formatBytes } from '@/composables/useChunkedUpload'

/**
 * Padanan <table> file di storage/index.blade.php. Format ukuran file
 * memakai formatBytes() yang sama dipakai UploadPanel untuk preview file
 * terpilih, jadi format angka "X.XX MB" konsisten di seluruh halaman
 * tanpa dua implementasi berbeda.
 */
defineProps({
  files: { type: Array, default: () => [] },
  hasFolders: { type: Boolean, default: false },
  canDelete: { type: Boolean, default: false },
})

const emit = defineEmits(['download', 'move', 'delete'])

function formatDate(iso) {
  if (!iso) return '-'
  return new Date(iso).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
</script>

<template>
  <div class="overflow-x-auto">
    <table class="w-full text-left text-sm text-slate-300">
      <thead class="border-b border-slate-800/80 bg-slate-950/80 text-[11px] uppercase tracking-wider text-slate-500">
        <tr>
          <th class="px-4 py-3.5">Nama File</th>
          <th class="px-4 py-3.5">Uploader</th>
          <th class="px-4 py-3.5">Tipe / MIME</th>
          <th class="px-4 py-3.5">Ukuran</th>
          <th class="px-4 py-3.5">Node</th>
          <th class="px-4 py-3.5">Tanggal</th>
          <th class="px-4 py-3 text-right">Aksi</th>
        </tr>
      </thead>
      <tbody class="divide-y divide-slate-800">
        <tr v-for="file in files" :key="file.id" class="transition-colors hover:bg-slate-800/50">
          <td class="flex items-center space-x-2 px-4 py-3 font-medium text-slate-200">
            <svg class="h-5 w-5 flex-shrink-0 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
              />
            </svg>
            <span class="max-w-xs truncate" :title="file.originalName">{{ file.originalName }}</span>
          </td>
          <td class="px-4 py-3 text-xs text-slate-400">{{ file.owner?.username ?? 'Unknown' }}</td>
          <td class="px-4 py-3 font-mono text-xs text-slate-400">{{ file.mimeType }}</td>
          <td class="px-4 py-3 font-mono text-xs">{{ formatBytes(file.fileSize) }}</td>
          <td class="px-4 py-3 text-xs">
            <span class="rounded-lg border border-slate-700/80 bg-slate-800/80 px-2.5 py-1 font-mono text-[11px] text-slate-300">
              {{ file.storageNode }}
            </span>
          </td>
          <td class="px-4 py-3 text-xs text-slate-400">{{ formatDate(file.createdAt) }}</td>
          <td class="space-x-2 px-4 py-3.5 text-right">
            <button
              type="button"
              class="inline-flex items-center rounded-lg bg-indigo-500/10 px-3 py-1.5 text-xs font-semibold text-indigo-400 transition hover:bg-indigo-500/15 hover:text-indigo-300"
              @click="emit('download', file)"
            >
              Download
            </button>
            <button
              type="button"
              class="inline-flex items-center rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:bg-slate-700 hover:text-slate-200"
              @click="emit('move', file)"
            >
              Pindahkan
            </button>
            <button
              v-if="canDelete"
              type="button"
              class="inline-flex items-center rounded-lg bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-400 transition hover:bg-rose-500/15 hover:text-rose-300"
              @click="emit('delete', file)"
            >
              Hapus
            </button>
          </td>
        </tr>

        <tr v-if="files.length === 0">
          <td colspan="7" class="py-8 text-center text-slate-500">
            {{ hasFolders ? 'Tidak ada file di folder ini.' : 'Belum ada file yang di-upload di storage ini.' }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
