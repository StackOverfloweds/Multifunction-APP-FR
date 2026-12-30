import { ref, computed } from 'vue'
import { useQuery, useMutation } from '@vue/apollo-composable'
import {
  FILES_QUERY,
  DELETE_FILE_MUTATION,
  MOVE_FILE_MUTATION,
  DELETE_FOLDER_MUTATION,
  MOVE_FOLDER_MUTATION,
} from '@/api/graphql/storage.graphql'
import { useFolderTree } from '@/composables/useFolderTree'
import { useAuthenticatedDownload } from '@/composables/useAuthenticatedDownload'
import { useToast } from '@/composables/useToast'

/**
 * Composable utama halaman Storage Management.
 *
 * Padanan dari StorageController::index (query file+folder+breadcrumb)
 * digabung dengan seluruh handler aksi (hapus/pindahkan file & folder)
 * yang di blade lama tersebar sebagai <form> terpisah + fetch() manual.
 * Di sini semuanya jadi satu sumber kebenaran yang dipakai StorageView.vue,
 * sementara detail "cara menampilkan"-nya didelegasikan ke komponen kecil
 * (FolderGrid, FileTable, Breadcrumb, dst).
 */
export function useStorage() {
  const toast = useToast()
  const folderTree = useFolderTree()
  const { download } = useAuthenticatedDownload()

  // ---- State navigasi (setara query string ?folder=&search=&page= di blade) ----
  const currentFolderId = ref(null)
  const search = ref('')
  const page = ref(1)

  const variables = computed(() => ({
    folderId: currentFolderId.value || null,
    search: search.value || null,
    page: page.value,
    first: 15,
  }))

  const { result, loading, refetch } = useQuery(FILES_QUERY, variables, {
    fetchPolicy: 'cache-and-network',
    keepPreviousResult: true, // tabel tidak berkedip kosong saat mencari atau pindah halaman
  })

  const files = computed(() => result.value?.files?.data ?? [])
  const totalFiles = computed(() => result.value?.files?.total ?? 0)
  const currentPage = computed(() => result.value?.files?.currentPage ?? 1)
  const lastPage = computed(() => result.value?.files?.lastPage ?? 1)

  const currentFolderName = computed(() => folderTree.nameOf(currentFolderId.value) ?? 'Root')
  const breadcrumbs = computed(() => folderTree.breadcrumbOf(currentFolderId.value))
  const subFolders = computed(() => folderTree.childrenOf(currentFolderId.value))

  async function refreshAll() {
    folderTree.invalidate()
    try {
      await Promise.all([folderTree.ensureLoaded(true), refetch()])
    } catch (err) {
      // Sesi yang habis sudah dialihkan ke halaman login.
      if (err?.networkError?.statusCode !== 401) toast.error('Gagal memuat daftar file.')
    }
  }

  function goToFolder(folderId) {
    currentFolderId.value = folderId || null
    page.value = 1
  }

  function applySearch(term) {
    search.value = term
    page.value = 1
  }

  function goToPage(n) {
    page.value = n
  }

  // ---- Mutations: file ----
  const { mutate: deleteFileMutation } = useMutation(DELETE_FILE_MUTATION)
  const { mutate: moveFileMutation } = useMutation(MOVE_FILE_MUTATION)

  async function deleteFile(file) {
    try {
      await deleteFileMutation({ id: file.id })
      toast.success(`File "${file.originalName}" berhasil dihapus.`)
      await refetch()
    } catch (err) {
      toast.error(err?.graphQLErrors?.[0]?.message || 'Gagal menghapus file.')
    }
  }

  async function moveFile(file, targetFolderId) {
    try {
      await moveFileMutation({ id: file.id, folderId: targetFolderId || null })
      toast.success(`"${file.originalName}" berhasil dipindahkan.`)
      await refetch()
    } catch (err) {
      toast.error(err?.graphQLErrors?.[0]?.message || 'Gagal memindahkan file.')
    }
  }

  async function downloadFile(file) {
    try {
      await download(`/storage/${file.id}/download`, file.originalName)
    } catch (err) {
      toast.error(err.message || 'Gagal mengunduh file.')
    }
  }

  // ---- Mutations: folder ----
  const { mutate: deleteFolderMutation } = useMutation(DELETE_FOLDER_MUTATION)
  const { mutate: moveFolderMutation } = useMutation(MOVE_FOLDER_MUTATION)

  async function deleteFolder(folder) {
    try {
      await deleteFolderMutation({ id: folder.id })
      toast.success(`Folder "${folder.name}" beserta isinya berhasil dihapus.`)
      await refreshAll()
    } catch (err) {
      toast.error(err?.graphQLErrors?.[0]?.message || 'Gagal menghapus folder.')
    }
  }

  async function moveFolder(folder, targetParentId) {
    try {
      await moveFolderMutation({ id: folder.id, parentId: targetParentId || null })
      toast.success(`Folder "${folder.name}" berhasil dipindahkan.`)
      await refreshAll()
    } catch (err) {
      toast.error(err?.graphQLErrors?.[0]?.message || 'Gagal memindahkan folder.')
    }
  }

  async function createFolder(name) {
    try {
      await folderTree.createFolder(name, currentFolderId.value)
      toast.success(`Folder "${name}" berhasil dibuat.`)
      await refreshAll()
      return true
    } catch (err) {
      toast.error(err?.graphQLErrors?.[0]?.message || 'Gagal membuat folder.')
      return false
    }
  }

  return {
    // state & data
    currentFolderId,
    currentFolderName,
    search,
    files,
    totalFiles,
    currentPage,
    lastPage,
    breadcrumbs,
    subFolders,
    loading,
    folderTree,

    // navigation
    goToFolder,
    applySearch,
    goToPage,
    refreshAll,
    refetch,

    // actions
    deleteFile,
    moveFile,
    downloadFile,
    deleteFolder,
    moveFolder,
    createFolder,
  }
}
