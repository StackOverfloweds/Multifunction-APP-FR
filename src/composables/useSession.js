import { onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { apolloClient } from '@/api/apollo'
import { ME_QUERY, REFRESH_TOKEN_MUTATION } from '@/api/graphql/auth.graphql'
import { expiryOf, useAuthStore } from '@/stores/auth'

const EARLY = 10 * 60_000 // perbarui 10 menit sebelum habis

/** Menjaga sesi tetap hidup selama aplikasi terbuka. Dipasang sekali di App.vue. */
export function useSession() {
  const auth = useAuthStore()
  const router = useRouter()
  let busy = false
  let timer

  async function keepAlive() {
    if (busy || !auth.token || expiryOf(auth.token) - Date.now() > EARLY) return
    busy = true
    try {
      const { data } = await apolloClient.mutate({ mutation: REFRESH_TOKEN_MUTATION })
      if (data?.refreshToken) auth.setSession(data.refreshToken)
    } catch {
      // Jaringan putus: dicoba lagi. Token yang ditolak sudah dibersihkan errorLink.
    } finally {
      busy = false
    }
  }

  /** Peran atau username bisa berubah sejak login terakhir; menu mengikuti yang terbaru. */
  async function refreshUser() {
    if (!auth.token) return
    try {
      const { data } = await apolloClient.query({ query: ME_QUERY, fetchPolicy: 'network-only' })
      if (data?.me && auth.token) auth.setUser(data.me)
    } catch {
      // Server tidak terjangkau: pakai data terakhir.
    }
  }

  const onStorage = (e) => {
    if (e.key === 'token' || e.key === 'user' || e.key === null) auth.syncFromStorage()
  }

  onMounted(() => {
    keepAlive().then(refreshUser)
    timer = setInterval(keepAlive, 30_000)
    window.addEventListener('storage', onStorage)
  })
  onUnmounted(() => {
    clearInterval(timer)
    window.removeEventListener('storage', onStorage)
  })

  watch(
    () => auth.isAuthenticated,
    (ok) => {
      const route = router.currentRoute.value
      // Tombol keluar memindahkan halamannya sendiri, tanpa mengingat halaman terakhir.
      if (!ok && !auth.leaving && route.meta.requiresAuth) router.push({ name: 'login', query: { redirect: route.fullPath } })
    },
  )
}
