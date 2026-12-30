import { defineStore } from 'pinia'

/**
 * Store ini HANYA menyimpan state (token, user) dan mutasi state murni.
 * Logic pemanggilan GraphQL (login/register/logout ke backend) sengaja
 * TIDAK diletakkan di sini, tapi di composable `useAuth` (src/composables/useAuth.js).
 *
 * Alasannya: store Pinia tidak enak dipakai untuk memanggil Apollo mutation
 * yang butuh loading/error state per-komponen. Dengan memisahkan
 * "state" (store) dari "aksi ke server" (composable), keduanya bisa
 * dipakai ulang secara independen - store dibaca di mana saja (navbar,
 * router guard, dashboard), sedangkan composable dipanggil dari
 * form login/register/logout.
 */
// GraphQL mengirim peran sebagai nama enum (SUPER_ADMIN), backend memakai super_admin.
const normalize = (user) => (user ? { ...user, role: user.role?.toLowerCase() } : null)

function readUser() {
  try {
    return normalize(JSON.parse(localStorage.getItem('user') || 'null'))
  } catch {
    return null
  }
}

/** Waktu habis token (ms), dibaca dari isi JWT; 0 bila tidak terbaca. */
export function expiryOf(token) {
  try {
    return JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).exp * 1000
  } catch {
    return 0
  }
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    token: localStorage.getItem('token') || null,
    user: readUser(),
    leaving: false, // sedang keluar lewat tombol Log Out
  }),

  getters: {
    isAuthenticated: (state) => Boolean(state.token),

    // Selaras dengan helper isSuperAdmin()/isAdmin()/isUser() di app/Models/User.php backend
    // Ditentukan backend (TRADING_USERNAME), bukan dari peran.
    canTrade: (state) => state.user?.canTrade === true,
    isSuperAdmin: (state) => state.user?.role === 'super_admin',
    isAdmin: (state) => ['super_admin', 'admin'].includes(state.user?.role),
    initial: (state) => (state.user?.username?.charAt(0) || '?').toUpperCase(),
  },

  actions: {
    setSession({ token, user }) {
      this.token = token
      localStorage.setItem('token', token)
      this.setUser(user)
    },

    setUser(user) {
      this.user = normalize(user)
      localStorage.setItem('user', JSON.stringify(this.user))
    },

    /** Mengikuti login, logout, atau pembaruan token dari tab lain. */
    syncFromStorage() {
      this.token = localStorage.getItem('token') || null
      this.user = readUser()
    },

    clearSession() {
      this.token = null
      this.user = null
      localStorage.removeItem('token')
      localStorage.removeItem('user')
    },
  },
})
