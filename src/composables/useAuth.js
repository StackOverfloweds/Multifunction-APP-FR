import { ref } from 'vue'
import { useMutation } from '@vue/apollo-composable'
import { useRouter } from 'vue-router'
import {
  LOGIN_MUTATION,
  REGISTER_MUTATION,
  LOGOUT_MUTATION,
} from '@/api/graphql/auth.graphql'
import { useAuthStore } from '@/stores/auth'
import { apolloClient } from '@/api/apollo'

/**
 * Composable terpusat untuk semua aksi autentikasi.
 *
 * Ini adalah "unit fungsi yang bisa dipakai di banyak tempat" yang
 * dimaksud: LoginView, RegisterView, dan AppNavbar
 * (tombol logout) semua memanggil composable yang sama ini,
 * bukan menulis ulang query/mutation GraphQL masing-masing.
 *
 * Kalau nanti perlu ditambah, misalnya loginWithGoogle atau
 * verifyEmail, cukup ditambahkan sebagai method baru di sini dan
 * langsung tersedia di semua komponen yang sudah memanggil useAuth().
 */
export function useAuth() {
  const router = useRouter()

  /** Kembali ke halaman yang diminta sebelum login; hanya alamat di dalam aplikasi. */
  function goAfterLogin() {
    const to = router.currentRoute.value.query.redirect
    return router.push(typeof to === 'string' && /^\/(?![/\\])/.test(to) ? to : { name: 'dashboard' })
  }
  const authStore = useAuthStore()

  const errorMessage = ref('')

  const { mutate: loginMutation, loading: loginLoading } = useMutation(LOGIN_MUTATION)
  const { mutate: registerMutation, loading: registerLoading } = useMutation(REGISTER_MUTATION)
  const { mutate: logoutMutation, loading: logoutLoading } = useMutation(LOGOUT_MUTATION)

  function extractErrorMessage(err) {
    return err?.graphQLErrors?.[0]?.message || err?.message || 'Terjadi kesalahan, coba lagi.'
  }

  async function login({ username, password }) {
    errorMessage.value = ''
    try {
      const result = await loginMutation({ username, password })
      const payload = result?.data?.login
      if (payload) {
        authStore.setSession({ token: payload.token, user: payload.user })
        await goAfterLogin()
      }
      return payload
    } catch (err) {
      errorMessage.value = extractErrorMessage(err)
      throw err
    }
  }

  async function register({ username, email, password, passwordConfirmation }) {
    errorMessage.value = ''
    try {
      const result = await registerMutation({
        username,
        email: email || null,
        password,
        passwordConfirmation,
      })
      const payload = result?.data?.register
      if (payload) {
        authStore.setSession({ token: payload.token, user: payload.user })
        await goAfterLogin()
      }
      return payload
    } catch (err) {
      errorMessage.value = extractErrorMessage(err)
      throw err
    }
  }

  async function logout() {
    try {
      await logoutMutation()
    } catch {
      // Token mungkin sudah invalid di server - tetap lanjut bersihkan sesi lokal.
    } finally {
      await leave()
    }
  }

  /** Membersihkan sesi di browser ini dan kembali ke halaman login. */
  async function leave() {
    authStore.leaving = true
    authStore.clearSession()
    await router.replace({ name: 'login' })
    authStore.leaving = false
    await apolloClient.clearStore() // data pengguna ini tidak boleh terlihat pengguna berikutnya
  }

  return {
    errorMessage,
    loginLoading,
    registerLoading,
    logoutLoading,
    login,
    register,
    logout,
    leave,
  }
}
