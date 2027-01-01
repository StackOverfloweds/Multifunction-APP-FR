import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const routes = [
  {
    path: '/',
    name: 'home',
    component: () => import('@/views/HomeView.vue'),
  },
  {
    path: '/login',
    name: 'login',
    component: () => import('@/views/auth/LoginView.vue'),
    meta: { guestOnly: true },
  },
  {
    path: '/dashboard',
    name: 'dashboard',
    component: () => import('@/views/DashboardView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/storage',
    name: 'storage',
    component: () => import('@/views/StorageView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/ai-engineer/:id?',
    name: 'ai-engineer',
    component: () => import('@/views/AiEngineerView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/server-metrics',
    name: 'server-metrics',
    component: () => import('@/views/ServerMetricsView.vue'),
    meta: { requiresAuth: true },
  },
  {
    path: '/trading',
    name: 'trading',
    component: () => import('@/views/TradingView.vue'),
    meta: { requiresAuth: true, trading: true },
  },
  {
    path: '/users',
    name: 'users',
    component: () => import('@/views/UsersView.vue'),
    meta: { requiresAuth: true, admin: true },
  },
  {
    path: '/profile',
    name: 'profile',
    component: () => import('@/views/ProfileView.vue'),
    meta: { requiresAuth: true },
  },
  { path: '/:rest(.*)*', redirect: '/' },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

/**
 * Guard global: satu tempat yang menentukan siapa boleh ke mana,
 * dipakai untuk SEMUA rute (bukan dicek manual di tiap komponen).
 * - requiresAuth  -> wajib login, kalau tidak lempar ke /login.
 * - guestOnly     -> khusus tamu (login), kalau sudah login
 *                    lempar ke /dashboard supaya tidak bolak-balik.
 */
router.beforeEach((to) => {
  const authStore = useAuthStore()

  if (to.meta.requiresAuth && !authStore.isAuthenticated) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }

  if (to.meta.guestOnly && authStore.isAuthenticated) {
    return { name: 'dashboard' }
  }

  if ((to.meta.trading && !authStore.canTrade) || (to.meta.admin && !authStore.isAdmin)) {
    return { name: 'dashboard' }
  }

  return true
})

// Halaman depan memakai judul dari index.html; selebihnya nama aplikasinya.
const homeTitle = document.title
router.afterEach((to) => {
  document.title = to.name === 'home' ? homeTitle : 'Multifunction APP'
})

// Tab yang terbuka saat rilis baru dipasang masih meminta file versi lama.
window.addEventListener('vite:preloadError', () => window.location.reload())

export default router
