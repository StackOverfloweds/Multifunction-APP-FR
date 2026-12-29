import { reactive } from 'vue'

/**
 * Toast notification sebagai singleton reaktif.
 *
 * Padanan dari fungsi showToast() di resources/views/storage/index.blade.php,
 * tapi di blade fungsi itu didefinisikan ULANG di setiap halaman yang butuh
 * notifikasi. Di sini cukup SATU state global (array `toasts`) + SATU
 * <ToastContainer /> yang dipasang sekali di App.vue, supaya modul apa pun
 * (Storage, AI Engineer, User Management, dst) tinggal panggil
 * `const toast = useToast(); toast.success(...)` tanpa perlu tahu cara
 * merender toast-nya sendiri.
 *
 * State dideklarasikan di scope modul (di luar fungsi useToast), bukan di
 * dalam fungsi, supaya semua komponen yang memanggil useToast() berbagi
 * array `toasts` yang sama persis (bukan instance terpisah per komponen).
 */
let seq = 0
const toasts = reactive([])

function push(message, variant = 'info', duration = 4000) {
  const id = ++seq
  toasts.push({ id, message, variant })
  if (duration > 0) {
    setTimeout(() => dismiss(id), duration)
  }
  return id
}

function dismiss(id) {
  const index = toasts.findIndex((t) => t.id === id)
  if (index !== -1) toasts.splice(index, 1)
}

export function useToast() {
  return {
    toasts,
    dismiss,
    success: (message, duration) => push(message, 'success', duration),
    error: (message, duration = 7000) => push(message, 'error', duration),
    info: (message, duration) => push(message, 'info', duration),
  }
}
