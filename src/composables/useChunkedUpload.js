import { ref } from 'vue'
import { useMutation } from '@vue/apollo-composable'
import { UPLOAD_CHUNK_MUTATION } from '@/api/graphql/storage.graphql'
import { useFolderTree } from '@/composables/useFolderTree'

// 2MB per chunk - HARUS sama dengan asumsi backend (lihat komentar di
// app/GraphQL/Mutations/StorageMutator@uploadChunk, logic byte-for-byte
// sama seperti StorageController lama).
const CHUNK_SIZE = 2 * 1024 * 1024

/** Format ukuran file jadi "12.34 MB" dst. Dipakai UploadPanel & FileTable. */
export function formatBytes(bytes) {
  if (!bytes) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  const i = Math.min(units.length - 1, Math.floor(Math.log(bytes) / Math.log(1024)))
  return `${(bytes / Math.pow(1024, i)).toFixed(2)} ${units[i]}`
}

/**
 * Composable murni untuk mekanisme chunked-resumable upload.
 *
 * Ini padanan langsung dari uploadFileInChunks() + resolveFolderPath()
 * + "state pendingFiles" di storage/index.blade.php, tapi dipisah total
 * dari markup/DOM. Komponen (UploadPanel.vue) hanya perlu:
 *
 *   const { pendingFiles, addFiles, uploadAll } = useChunkedUpload()
 *
 * Dipisah dari useStorage() (yang mengurus listing file/folder) supaya
 * logic upload ini bisa dipakai ulang di konteks lain nanti (mis. modul
 * lain yang butuh upload file) tanpa ikut membawa logic pagination/search.
 */
export function useChunkedUpload() {
  const { mutate: uploadChunkMutation } = useMutation(UPLOAD_CHUNK_MUTATION)
  const { resolveFolderPath } = useFolderTree()

  // Setiap entri: { file, relativePath, status: 'pending'|'uploading'|'success'|'failed', message, percent }
  const pendingFiles = ref([])
  const uploading = ref(false)

  // Cache resolusi folder path -> folder_id per batch upload, supaya 1
  // folder cuma di-resolve sekali walau ada banyak file di dalamnya.
  const folderPathCache = new Map()

  function addFiles(fileList, fromFolder = false) {
    for (const file of fileList) {
      pendingFiles.value.push({
        file,
        relativePath: fromFolder ? file.webkitRelativePath || null : null,
        status: 'pending',
        message: null,
        percent: 0,
      })
    }
  }

  function removeFile(index) {
    pendingFiles.value.splice(index, 1)
  }

  function clearFiles() {
    pendingFiles.value = []
    folderPathCache.clear()
  }

  /** Upload satu file secara chunk demi chunk. Mengembalikan { ok, message }. */
  async function uploadOne(entry, baseFolderId) {
    const { file } = entry
    const totalChunks = Math.max(1, Math.ceil(file.size / CHUNK_SIZE)) // file kosong tetap dikirim
    const uploadId = `upload_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`

    // Kalau file berasal dari upload folder, pastikan struktur folder di
    // server sudah ada dulu, baru upload ke folder_id yang sesuai.
    let targetFolderId = baseFolderId
    if (entry.relativePath) {
      const dirPath = entry.relativePath.split('/').slice(0, -1).join('/')
      if (dirPath) {
        const cacheKey = `${baseFolderId || 'root'}::${dirPath}`
        try {
          if (folderPathCache.has(cacheKey)) {
            targetFolderId = folderPathCache.get(cacheKey)
          } else {
            targetFolderId = await resolveFolderPath(dirPath, baseFolderId)
            folderPathCache.set(cacheKey, targetFolderId)
          }
        } catch {
          return { ok: false, message: 'Gagal membuat struktur folder di server.' }
        }
      }
    }

    for (let chunkIndex = 0; chunkIndex < totalChunks; chunkIndex++) {
      const start = chunkIndex * CHUNK_SIZE
      const end = Math.min(file.size, start + CHUNK_SIZE)
      const chunk = file.slice(start, end)

      let result
      try {
        result = await uploadChunkMutation({
          file: chunk,
          uploadId,
          chunkIndex,
          totalChunks,
          filename: file.name,
          folderId: targetFolderId || null,
        })
      } catch (err) {
        return {
          ok: false,
          message: err?.graphQLErrors?.[0]?.message || err?.message || 'Koneksi terputus saat mengirim potongan file.',
        }
      }

      const data = result?.data?.uploadChunk
      entry.percent = Math.round(((chunkIndex + 1) / totalChunks) * 100)

      if (chunkIndex === totalChunks - 1 && data?.status !== 'completed') {
        return { ok: false, message: 'Server tidak mengonfirmasi upload selesai (kemungkinan mismatch jumlah chunk).' }
      }
    }

    return { ok: true, message: 'Upload selesai.' }
  }

  /**
   * Upload semua pendingFiles yang belum sukses, satu per satu (bukan
   * paralel - sama seperti blade, supaya urutan chunk per file tetap
   * terjamin dan progress mudah dibaca). Mengembalikan ringkasan hasil.
   */
  async function uploadAll(baseFolderId) {
    const toUpload = pendingFiles.value.filter((e) => e.status !== 'success')
    uploading.value = true

    let successCount = 0
    let failedCount = 0

    for (const entry of toUpload) {
      entry.status = 'uploading'
      const result = await uploadOne(entry, baseFolderId)
      if (result.ok) {
        entry.status = 'success'
        successCount++
      } else {
        entry.status = 'failed'
        entry.message = result.message
        failedCount++
      }
    }

    uploading.value = false
    return { successCount, failedCount }
  }

  return {
    pendingFiles,
    uploading,
    addFiles,
    removeFile,
    clearFiles,
    uploadAll,
  }
}
