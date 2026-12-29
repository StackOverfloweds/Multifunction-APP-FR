<script setup>
import { ref, computed } from 'vue'
import { useChunkedUpload, formatBytes } from '@/composables/useChunkedUpload'
import { useToast } from '@/composables/useToast'

/**
 * Padanan blok "Drag & Drop Upload Zone Card" di storage/index.blade.php.
 * Seluruh mekanisme chunked upload didelegasikan ke useChunkedUpload();
 * komponen ini hanya mengurus interaksi drag/drop/pilih-file dan
 * menampilkan progress yang disediakan composable tersebut.
 */
const props = defineProps({
  currentFolderId: { type: [String, Number], default: null },
  currentFolderName: { type: String, default: 'Root' },
})

const emit = defineEmits(['uploaded'])

const toast = useToast()
const { pendingFiles, uploading, addFiles, removeFile, clearFiles, uploadAll } = useChunkedUpload()

const dropZoneActive = ref(false)
const fileInput = ref(null)
const folderInput = ref(null)

const hasPending = computed(() => pendingFiles.value.length > 0)
const activeEntry = computed(() => pendingFiles.value.find((e) => e.status === 'uploading') ?? null)

function onDrop(event) {
  dropZoneActive.value = false
  if (event.dataTransfer.files.length > 0) addFiles(event.dataTransfer.files)
}

function onFileInputChange() {
  if (fileInput.value.files.length > 0) addFiles(fileInput.value.files)
  fileInput.value.value = ''
}

function onFolderInputChange() {
  if (folderInput.value.files.length > 0) addFiles(folderInput.value.files, true)
  folderInput.value.value = ''
}

function statusLabel(entry) {
  switch (entry.status) {
    case 'uploading':
      return { text: 'Mengunggah', class: 'text-indigo-400' }
    case 'success':
      return { text: 'Berhasil', class: 'text-emerald-400' }
    case 'failed':
      return { text: 'Gagal', class: 'text-rose-400' }
    default:
      return { text: 'Menunggu', class: 'text-slate-500' }
  }
}

async function submitUpload() {
  const { successCount, failedCount } = await uploadAll(props.currentFolderId)

  if (successCount > 0 && failedCount === 0) {
    toast.success(`Semua file (${successCount}) berhasil diunggah.`)
    clearFiles()
    emit('uploaded')
  } else if (successCount > 0 && failedCount > 0) {
    toast.info(`${successCount} file berhasil, ${failedCount} file gagal diunggah. Periksa daftar di atas.`)
    emit('uploaded')
  } else {
    toast.error('Semua file gagal diunggah. Silakan periksa koneksi atau coba lagi.')
  }
}
</script>

<template>
  <div class="space-y-4 rounded-2xl border border-slate-800/80 bg-slate-900/80 p-6 text-slate-100 shadow-xl shadow-black/20 backdrop-blur-sm">
    <div class="mb-2 flex items-center justify-between">
      <div>
        <h3 class="text-lg font-bold">Upload Document / File</h3>
        <p class="text-xs text-slate-400">Mendukung semua format file tanpa batasan ukuran (Chunked Resumable Engine)</p>
      </div>
    </div>

    <!-- Drop Zone -->
    <div
      class="group flex cursor-pointer flex-col items-center justify-center space-y-3 rounded-2xl border-2 border-dashed p-10 text-center transition-all duration-300"
      :class="dropZoneActive ? 'border-indigo-500 bg-slate-800/50' : 'border-slate-700/90 bg-slate-950/50 hover:border-indigo-500/80 hover:bg-indigo-950/10'"
      @click="fileInput.click()"
      @dragover.prevent="dropZoneActive = true"
      @dragleave="dropZoneActive = false"
      @drop.prevent="onDrop"
    >
      <div class="mb-2 flex h-16 w-16 items-center justify-center rounded-2xl border border-indigo-500/20 bg-indigo-500/10 transition-transform group-hover:scale-105 group-hover:bg-indigo-500/15">
        <svg class="h-9 w-9 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="1.5"
            d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
          />
        </svg>
      </div>
      <p class="text-sm font-medium text-slate-300">
        Tarik &amp; Lepas file ke sini, atau <span class="text-indigo-400 underline">Pilih File</span>
      </p>
      <p class="text-xs text-slate-500">Word, PDF, Images, ISO, Video, Archives (No Size Limit)</p>
      <input ref="fileInput" type="file" class="hidden" multiple @change="onFileInputChange" />
    </div>

    <!-- Aksi tambahan -->
    <div class="flex flex-wrap items-center gap-2">
      <button
        type="button"
        class="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:bg-slate-700"
        @click="folderInput.click()"
      >
        <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
        </svg>
        Upload Folder
      </button>
      <input ref="folderInput" type="file" class="hidden" webkitdirectory directory multiple @change="onFolderInputChange" />

      <span class="text-[11px] text-slate-500">
        File/folder akan masuk ke: <strong class="text-slate-300">{{ currentFolderName }}</strong>
      </span>
    </div>

    <!-- Selected Files Preview -->
    <div v-if="hasPending" class="space-y-3">
      <h4 class="text-xs font-semibold uppercase tracking-wide text-slate-400">File Terpilih</h4>
      <ul class="space-y-2">
        <li
          v-for="(entry, index) in pendingFiles"
          :key="index"
          class="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/80 px-4 py-2.5 text-sm"
        >
          <div class="flex min-w-0 items-center gap-2">
            <svg class="h-4 w-4 flex-shrink-0 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
              />
            </svg>
            <span class="truncate text-slate-200" :title="entry.relativePath || entry.file.name">
              {{ entry.relativePath || entry.file.name }}
            </span>
            <span class="flex-shrink-0 text-xs text-slate-500">({{ formatBytes(entry.file.size) }})</span>
          </div>
          <div class="ml-3 flex flex-shrink-0 items-center gap-3">
            <span class="flex items-center gap-1 text-[11px]" :class="statusLabel(entry).class" :title="entry.message ?? ''">
              <svg v-if="entry.status === 'uploading'" class="h-3.5 w-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              {{ statusLabel(entry).text }}
            </span>
            <button type="button" class="text-slate-500 transition hover:text-rose-400" @click="removeFile(index)">
              <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </li>
      </ul>
      <div class="flex items-center justify-end gap-2 pt-2">
        <button
          type="button"
          class="rounded-xl bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-300 transition hover:bg-slate-700"
          :disabled="uploading"
          @click="clearFiles"
        >
          Batal
        </button>
        <button
          type="button"
          class="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white shadow-lg shadow-indigo-600/10 transition hover:bg-indigo-500 active:bg-indigo-700"
          :disabled="uploading"
          @click="submitUpload"
        >
          {{ uploading ? 'Mengunggah...' : 'Upload File' }}
        </button>
      </div>
    </div>

    <!-- Upload Progress Monitor -->
    <div v-if="activeEntry" class="space-y-3 rounded-lg border border-slate-800 bg-slate-950 p-4">
      <div class="flex items-center justify-between text-xs text-slate-300">
        <span class="max-w-xs truncate font-semibold">{{ activeEntry.relativePath || activeEntry.file.name }}</span>
        <span class="font-mono text-indigo-400">{{ activeEntry.percent }}%</span>
      </div>
      <div class="h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
        <div class="h-2.5 rounded-full bg-indigo-600 transition-all duration-200" :style="{ width: activeEntry.percent + '%' }"></div>
      </div>
      <div class="flex justify-between text-[10px] text-slate-500">
        <span>Memproses potongan file...</span>
        <span>Chunked Upload Active</span>
      </div>
    </div>
  </div>
</template>
