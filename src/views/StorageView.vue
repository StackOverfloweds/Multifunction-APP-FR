<script setup>
import { ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useStorage } from '@/composables/useStorage'
import AppLayout from '@/layouts/AppLayout.vue'
import UploadPanel from '@/components/storage/UploadPanel.vue'
import StorageBreadcrumb from '@/components/storage/StorageBreadcrumb.vue'
import FolderGrid from '@/components/storage/FolderGrid.vue'
import FileTable from '@/components/storage/FileTable.vue'
import Pagination from '@/components/ui/Pagination.vue'
import NewFolderModal from '@/components/storage/NewFolderModal.vue'
import MoveModal from '@/components/storage/MoveModal.vue'

/**
 * Padanan Vue dari resources/views/storage/index.blade.php.
 *
 * Halaman ini sendiri TIDAK berisi logic bisnis - semua logic (query
 * file/folder, chunked upload, mutation move/delete/create) sudah
 * didelegasikan ke composable (useStorage, useChunkedUpload,
 * useFolderTree). File ini murni merangkai komponen kecil yang masing-
 * masing bertanggung jawab atas satu bagian tampilan, sesuai bagian di
 * blade aslinya: upload card, breadcrumb+search, folder grid, file table,
 * pagination, dan dua modal (buat folder / pindahkan).
 */
const authStore = useAuthStore()

const {
  currentFolderId,
  currentFolderName,
  search,
  files,
  totalFiles,
  currentPage,
  lastPage,
  breadcrumbs,
  subFolders,
  goToFolder,
  applySearch,
  goToPage,
  refreshAll,
  refetch,
  deleteFile,
  moveFile,
  downloadFile,
  deleteFolder,
  moveFolder,
  createFolder,
} = useStorage()

refreshAll()

const searchInput = ref('')
function handleSearchSubmit() {
  applySearch(searchInput.value)
}

// ---- Modal: Buat Folder Baru ----
const newFolderModalOpen = ref(false)
const creatingFolder = ref(false)

async function handleCreateFolder(name) {
  creatingFolder.value = true
  const ok = await createFolder(name)
  creatingFolder.value = false
  if (ok) newFolderModalOpen.value = false
}

// ---- Modal: Pindahkan File / Folder ----
const moveModalOpen = ref(false)
const moveContext = ref(null) // { type: 'file'|'folder', id, name, parentId? }
const movingItem = ref(false)

function openMoveFile(file) {
  moveContext.value = { type: 'file', id: file.id, name: file.originalName }
  moveModalOpen.value = true
}

function openMoveFolder(folder) {
  moveContext.value = { type: 'folder', id: folder.id, name: folder.name, parentId: folder.parentId }
  moveModalOpen.value = true
}

async function handleMoveConfirm(targetFolderId) {
  if (!moveContext.value) return
  movingItem.value = true

  if (moveContext.value.type === 'file') {
    await moveFile({ id: moveContext.value.id, originalName: moveContext.value.name }, targetFolderId)
  } else {
    await moveFolder({ id: moveContext.value.id, name: moveContext.value.name }, targetFolderId)
  }

  movingItem.value = false
  moveModalOpen.value = false
  moveContext.value = null
}

// ---- Hapus (dengan konfirmasi, padanan onsubmit="return confirm(...)" di blade) ----
function handleDeleteFile(file) {
  if (confirm(`Hapus file "${file.originalName}" permanently?`)) {
    deleteFile(file)
  }
}

function handleDeleteFolder(folder) {
  if (confirm(`Hapus folder "${folder.name}" beserta seluruh isinya secara permanen?`)) {
    deleteFolder(folder)
  }
}
</script>

<template>
  <AppLayout>
    <template #header>
      <h2 class="text-xl font-semibold leading-tight text-slate-200">Storage Manager (Microservices Engine)</h2>
    </template>

    <div class="relative mx-auto min-h-[calc(100vh-80px)] max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div class="pointer-events-none absolute inset-x-0 top-0 -z-0 h-64 bg-gradient-to-b from-indigo-500/[0.05] to-transparent"></div>

      <UploadPanel
        :current-folder-id="currentFolderId"
        :current-folder-name="currentFolderName"
        @uploaded="refetch"
      />

      <div class="space-y-4 rounded-2xl border border-slate-800/80 bg-slate-900/80 p-6 text-slate-100 shadow-xl shadow-black/20 backdrop-blur-sm">
        <StorageBreadcrumb :crumbs="breadcrumbs" @navigate="goToFolder" />

        <!-- Search & Actions -->
        <div class="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <form class="flex w-full items-center space-x-2 md:w-96" @submit.prevent="handleSearchSubmit">
            <input
              v-model="searchInput"
              type="text"
              placeholder="Cari file di folder ini..."
              class="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-4 py-2.5 text-sm text-slate-200 placeholder-slate-500 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
            <button
              type="submit"
              class="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-indigo-600/10 transition-all hover:bg-indigo-500 active:bg-indigo-700"
            >
              Cari
            </button>
          </form>

          <div class="flex flex-shrink-0 items-center gap-3 text-xs text-slate-400">
            <span>Total File: <strong class="text-slate-200">{{ totalFiles }}</strong></span>
            <span v-if="subFolders.length">&middot; Total Folder: <strong class="text-slate-200">{{ subFolders.length }}</strong></span>
            <button
              type="button"
              class="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-700"
              @click="newFolderModalOpen = true"
            >
              <svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m3-3H9m10-7H5a2 2 0 00-2 2v12a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2z" />
              </svg>
              Folder Baru
            </button>
          </div>
        </div>

        <FolderGrid
          :folders="subFolders"
          :can-delete="authStore.isAdmin"
          @open="(folder) => goToFolder(folder.id)"
          @move="openMoveFolder"
          @delete="handleDeleteFolder"
        />

        <FileTable
          :files="files"
          :has-folders="subFolders.length > 0"
          :can-delete="authStore.isAdmin"
          @download="downloadFile"
          @move="openMoveFile"
          @delete="handleDeleteFile"
        />

        <Pagination :current-page="currentPage" :last-page="lastPage" :total="totalFiles" @change="goToPage" />
      </div>
    </div>

    <NewFolderModal
      v-model="newFolderModalOpen"
      :current-folder-name="currentFolderName"
      :submitting="creatingFolder"
      @submit="handleCreateFolder"
    />

    <MoveModal
      v-model="moveModalOpen"
      :context="moveContext"
      :submitting="movingItem"
      @confirm="handleMoveConfirm"
    />
  </AppLayout>
</template>
