import { onMounted, onUnmounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { apolloClient } from '@/api/apollo'
import { REFRESH_TOKEN_MUTATION } from '@/api/graphql/auth.graphql'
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

  const onStorage = (e) => {
    if (e.key === 'token' || e.key === 'user' || e.key === null) auth.syncFromStorage()
  }

  onMounted(() => {
    keepAlive()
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
