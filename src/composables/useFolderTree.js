import { ref } from 'vue'
import { useMutation } from '@vue/apollo-composable'
import { apolloClient } from '@/api/apollo'
import {
  FOLDER_TREE_QUERY,
  CREATE_FOLDER_MUTATION,
  RESOLVE_FOLDER_PATH_MUTATION,
} from '@/api/graphql/storage.graphql'

/**
 * Composable terpusat untuk semua operasi berbasis "pohon folder".
 *
 * Di blade lama, logic ini (loadFolderTree, buildChildrenMap,
 * getDescendantIds, buildFolderOptionsHtml) ditulis sebagai kumpulan
 * fungsi lepas di dalam satu <script> halaman storage, dan folder tree
 * di-cache di variabel JS biasa. Di sini semuanya dijadikan SATU
 * composable yang:
 *
 * - Menyimpan folder tree di state modul (bukan di dalam fungsi), jadi
 *   dipakai bersama oleh grid folder utama (StorageView) dan dropdown
 *   folder tujuan (MoveModal) tanpa fetch ulang berkali-kali - persis
 *   seperti folderTreeCache di blade, tapi reaktif.
 * - Menyediakan helper turunan (children, breadcrumb, descendant ids)
 *   sebagai computed murni dari tree yang sama, bukan disalin ulang di
 *   tiap komponen yang butuh.
 */

// State dideklarasikan di scope modul supaya dibagi ("shared") oleh
// semua komponen yang memanggil useFolderTree() - sama seperti
// folderTreeCache di blade, tapi versi reaktif.
const tree = ref([]) // flat: [{ id, parentId, name }]
const loaded = ref(false)
const loading = ref(false)

export function useFolderTree() {
  const { mutate: createFolderMutation } = useMutation(CREATE_FOLDER_MUTATION)
  const { mutate: resolveFolderPathMutation } = useMutation(RESOLVE_FOLDER_PATH_MUTATION)

  /**
   * Ambil folder tree dari server kalau belum pernah (atau force=true).
   * Dipanggil oleh siapa pun yang butuh data folder terbaru; aman
   * dipanggil berkali-kali karena hasilnya di-cache di `loaded`.
   */
  async function ensureLoaded(force = false) {
    if (loaded.value && !force) return tree.value
    loading.value = true
    try {
      const { data } = await apolloClient.query({
        query: FOLDER_TREE_QUERY,
        fetchPolicy: force ? 'network-only' : 'cache-first',
      })
      tree.value = data?.folderTree ?? []
      loaded.value = true
      return tree.value
    } finally {
      loading.value = false
    }
  }

  /** Invalidate cache - dipanggil setelah create/rename/move/delete folder. */
  function invalidate() {
    loaded.value = false
  }

  /** Anak langsung dari sebuah folder (null/undefined berarti Root), terurut nama. */
  function childrenOf(parentId = null) {
    const pid = parentId || null
    return tree.value
      .filter((f) => (f.parentId || null) === pid)
      .slice()
      .sort((a, b) => a.name.localeCompare(b.name))
  }

  /** Rantai breadcrumb dari Root sampai folderId (inklusif), kosong kalau Root. */
  function breadcrumbOf(folderId) {
    if (!folderId) return []
    const crumbs = []
    let current = tree.value.find((f) => f.id === folderId)
    while (current) {
      crumbs.unshift(current)
      current = current.parentId ? tree.value.find((f) => f.id === current.parentId) : null
    }
    return crumbs
  }

  /** Semua id keturunan (anak, cucu, dst) dari sebuah folder - untuk cegah "pindahkan ke dalam diri sendiri". */
  function descendantIds(rootId) {
    const result = new Set()
    const walk = (id) => {
      tree.value
        .filter((f) => (f.parentId || null) === id)
        .forEach((child) => {
          result.add(child.id)
          walk(child.id)
        })
    }
    walk(rootId)
    return result
  }

  function nameOf(folderId) {
    return tree.value.find((f) => f.id === folderId)?.name ?? null
  }

  /** Buat folder baru lalu invalidate cache supaya tree berikutnya fresh. */
  async function createFolder(name, parentId = null) {
    const result = await createFolderMutation({ name, parentId: parentId || null })
    invalidate()
    return result?.data?.createFolder
  }

  /**
   * Setara resolveFolderPath di blade (dipakai fitur "Upload Folder"):
   * pastikan rangkaian folder untuk path "A/B/C" ada di server, kembalikan
   * id folder paling dalam. Di-cache per (parentId, path) di sisi caller
   * (lihat useChunkedUpload) supaya tidak resolve berulang untuk file lain
   * di folder yang sama.
   */
  async function resolveFolderPath(path, parentId = null) {
    const result = await resolveFolderPathMutation({ path, parentId: parentId || null })
    invalidate()
    return result?.data?.resolveFolderPath
  }

  return {
    tree,
    loading,
    ensureLoaded,
    invalidate,
    childrenOf,
    breadcrumbOf,
    descendantIds,
    nameOf,
    createFolder,
    resolveFolderPath,
  }
}
