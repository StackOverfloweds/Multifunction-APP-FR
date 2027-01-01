<script setup>
import { computed, reactive, ref, watch } from 'vue'
import { useQuery } from '@vue/apollo-composable'
import { apolloClient } from '@/api/apollo'
import {
  CREATE_USER_MUTATION,
  DELETE_USER_MUTATION,
  RESET_USER_PASSWORD_MUTATION,
  SET_USER_ACTIVE_MUTATION,
  UPDATE_USER_MUTATION,
  USERS_QUERY,
} from '@/api/graphql/users.graphql'
import AppLayout from '@/layouts/AppLayout.vue'
import AlertBanner from '@/components/ui/AlertBanner.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import Pagination from '@/components/ui/Pagination.vue'
import { useToast } from '@/composables/useToast'
import { useAuthStore } from '@/stores/auth'

const ROLES = {
  SUPER_ADMIN: { label: 'Super admin', badge: 'border-amber-500/30 bg-amber-500/10 text-amber-300' },
  ADMIN: { label: 'Admin', badge: 'border-indigo-500/30 bg-indigo-500/10 text-indigo-300' },
  USER: { label: 'User', badge: 'border-slate-600 bg-slate-800 text-slate-300' },
}

const auth = useAuthStore()
const toast = useToast()
const messageOf = (e) => e?.graphQLErrors?.[0]?.message || 'Server tidak bisa dihubungi, coba lagi.'

// ---- Daftar ----
const typed = ref('')
const filter = reactive({ search: '', role: '', page: 1 })
let wait
watch(typed, (v) => {
  clearTimeout(wait)
  wait = setTimeout(() => Object.assign(filter, { search: v.trim(), page: 1 }), 300)
})
watch(() => filter.role, () => (filter.page = 1))

const { result, loading, error, refetch } = useQuery(
  USERS_QUERY,
  () => ({ search: filter.search || null, role: filter.role || null, page: filter.page, first: 15 }),
  { fetchPolicy: 'cache-and-network', keepPreviousResult: true },
)
const list = computed(() => result.value?.users)
// Menghapus akun terakhir di halaman terakhir menyisakan halaman kosong.
watch(list, (v) => v && filter.page > v.lastPage && (filter.page = v.lastPage))

const isMe = (user) => user.id === auth.user?.id
const dateOf = (iso) => new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })

// ---- Dialog: create | edit | password | active | delete ----
const dialog = reactive({ open: false, kind: '', user: null, error: '', busy: false })
const form = reactive({ username: '', email: '', role: 'USER', password: '', myPassword: '' })
const grantable = computed(() => (auth.isSuperAdmin ? ['USER', 'ADMIN', 'SUPER_ADMIN'] : ['USER']))

// Aturannya ada di backend (UserMutator::confirm); di sini hanya menentukan kapan kolomnya tampil.
const needsMyPassword = computed(
  () =>
    ['password', 'delete'].includes(dialog.kind) ||
    (dialog.kind === 'create' && form.role !== 'USER') ||
    (dialog.kind === 'edit' && form.role !== dialog.user.role),
)

function show(kind, user = null) {
  Object.assign(form, { username: user?.username ?? '', email: user?.email ?? '', role: user?.role ?? 'USER', password: '', myPassword: '' })
  Object.assign(dialog, { open: true, kind, user, error: '', busy: false })
}

const ACTIONS = {
  create: () => [CREATE_USER_MUTATION, { ...form, email: form.email || null }, `Akun ${form.username} dibuat.`],
  edit: (u) => [UPDATE_USER_MUTATION, { id: u.id, username: form.username, email: form.email || null, role: form.role, myPassword: form.myPassword }, 'Perubahan disimpan.'],
  password: (u) => [RESET_USER_PASSWORD_MUTATION, { id: u.id, password: form.password, myPassword: form.myPassword }, `Password ${u.username} diganti.`],
  active: (u) => [SET_USER_ACTIVE_MUTATION, { id: u.id, active: u.disabled }, `Akun ${u.username} ${u.disabled ? 'diaktifkan' : 'dinonaktifkan'}.`],
  delete: (u) => [DELETE_USER_MUTATION, { id: u.id, password: form.myPassword }, `Akun ${u.username} dihapus.`],
}

async function submit() {
  if (dialog.busy) return
  const [mutation, variables, done] = ACTIONS[dialog.kind](dialog.user)
  dialog.error = ''
  dialog.busy = true
  try {
    await apolloClient.mutate({ mutation, variables })
  } catch (e) {
    dialog.error = messageOf(e)
    return
  } finally {
    dialog.busy = false
  }
  dialog.open = false
  toast.success(done)
  refetch()?.catch(() => {}) // kegagalannya ditampilkan di atas daftar
}

const field =
  'rounded-xl border border-slate-700/80 bg-slate-950/80 px-4 py-2.5 text-sm text-slate-200 placeholder-slate-500 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20'
const small = 'rounded-lg px-2 py-2 sm:px-3 text-xs font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400'
const neutral = `${small} bg-slate-800 text-slate-200 hover:bg-slate-700`
</script>

<template>
  <AppLayout>
    <template #header>
      <h2 class="text-xl font-semibold text-slate-100">Kelola pengguna</h2>
    </template>

    <div class="mx-auto max-w-5xl space-y-5 px-4 py-6 sm:px-6">
      <div class="flex flex-col gap-3 sm:flex-row">
        <input v-model="typed" type="search" aria-label="Cari pengguna" placeholder="Cari username atau email" :class="[field, 'min-w-0 flex-1']" />
        <select v-model="filter.role" aria-label="Saring peran" :class="field">
          <option value="">Semua peran</option>
          <option v-for="(r, key) in ROLES" :key="key" :value="key">{{ r.label }}</option>
        </select>
        <button
          type="button"
          class="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300"
          @click="show('create')"
        >
          Tambah pengguna
        </button>
      </div>

      <AlertBanner v-if="error" variant="error">{{ messageOf(error) }}</AlertBanner>

      <section v-if="list && !error" class="rounded-2xl border border-slate-800 bg-slate-900/80" aria-label="Daftar pengguna">
        <ul class="divide-y divide-slate-800">
          <li v-for="user in list.data" :key="user.id" class="flex flex-col gap-3 px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
            <div class="min-w-0">
              <p class="flex flex-wrap items-center gap-2">
                <span class="max-w-full truncate font-semibold" :class="user.disabled ? 'text-slate-400' : 'text-white'">{{ user.username }}</span>
                <span class="rounded-full border px-2.5 py-0.5 text-xs font-medium" :class="ROLES[user.role].badge">{{ ROLES[user.role].label }}</span>
                <span v-if="user.disabled" class="rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-0.5 text-xs font-medium text-rose-300">Nonaktif</span>
              </p>
              <p class="mt-1 truncate text-sm text-slate-400">
                {{ user.email ?? 'Tanpa email' }} · {{ user.filesCount }} file · sejak {{ dateOf(user.createdAt) }}
              </p>
            </div>
            <div v-if="user.manageable" class="flex flex-wrap gap-2 lg:shrink-0">
              <button type="button" :class="neutral" :aria-label="`Ubah ${user.username}`" @click="show('edit', user)">Ubah</button>
              <button type="button" :class="neutral" :aria-label="`Ganti password ${user.username}`" @click="show('password', user)">Password</button>
              <button type="button" :class="neutral" :aria-label="`${user.disabled ? 'Aktifkan' : 'Nonaktifkan'} ${user.username}`" @click="show('active', user)">
                {{ user.disabled ? 'Aktifkan' : 'Nonaktifkan' }}
              </button>
              <button type="button" :class="[small, 'bg-rose-500/10 text-rose-300 hover:bg-rose-500/20']" :aria-label="`Hapus ${user.username}`" @click="show('delete', user)">Hapus</button>
            </div>
            <router-link v-else-if="isMe(user)" to="/profile" class="text-sm font-medium text-indigo-300 hover:text-indigo-200">Akun Anda · buka Profil</router-link>
            <p v-else class="text-sm text-slate-500">Tidak bisa Anda ubah</p>
          </li>
        </ul>
        <p v-if="!list.data.length" class="px-5 py-10 text-center text-sm text-slate-400">Tidak ada pengguna yang cocok.</p>
      </section>
      <p v-else-if="loading" class="py-10 text-center text-sm text-slate-400">Memuat pengguna…</p>

      <Pagination v-if="list && !error" :current-page="list.currentPage" :last-page="list.lastPage" :total="list.total" @change="filter.page = $event" />
    </div>

    <BaseModal v-model="dialog.open" max-width="max-w-md">
      <form class="space-y-4" @submit.prevent="submit">
        <template v-if="dialog.kind === 'create' || dialog.kind === 'edit'">
          <h3 class="text-lg font-semibold text-white">{{ dialog.kind === 'create' ? 'Tambah pengguna' : `Ubah ${dialog.user.username}` }}</h3>
          <BaseInput id="user-name" v-model="form.username" label="Username" required />
          <BaseInput id="user-email" v-model="form.email" type="email" label="Email (opsional)" />
          <div>
            <label for="user-role" class="mb-2 block text-sm font-medium text-slate-300">Peran</label>
            <select id="user-role" v-model="form.role" :class="[field, 'w-full py-3.5']">
              <option v-for="key in grantable" :key="key" :value="key">{{ ROLES[key].label }}</option>
            </select>
          </div>
          <BaseInput
            v-if="dialog.kind === 'create'"
            id="user-password"
            v-model="form.password"
            type="password"
            label="Password awal (minimal 8 karakter)"
            autocomplete="new-password"
            required
          />
        </template>

        <template v-else-if="dialog.kind === 'password'">
          <h3 class="text-lg font-semibold text-white">Ganti password {{ dialog.user.username }}</h3>
          <p class="text-sm text-slate-400">Semua perangkatnya akan dikeluarkan. Sampaikan password barunya sendiri kepada pemilik akun.</p>
          <BaseInput id="user-password" v-model="form.password" type="password" label="Password baru (minimal 8 karakter)" autocomplete="new-password" required />
        </template>

        <template v-else-if="dialog.kind === 'active'">
          <h3 class="text-lg font-semibold text-white">{{ dialog.user.disabled ? 'Aktifkan' : 'Nonaktifkan' }} {{ dialog.user.username }}?</h3>
          <p class="text-sm text-slate-400">
            {{ dialog.user.disabled ? 'Akun ini bisa login lagi dengan password lamanya.' : 'Akun ini langsung keluar dan tidak bisa login. File dan percakapannya tetap tersimpan.' }}
          </p>
        </template>

        <template v-else-if="dialog.kind === 'delete'">
          <h3 class="text-lg font-semibold text-white">Hapus {{ dialog.user.username }}?</h3>
          <p class="text-sm text-slate-400">
            {{ dialog.user.filesCount }} file, semua folder, dan percakapannya ikut terhapus dan tidak bisa dikembalikan. Nonaktifkan saja bila datanya masih diperlukan.
          </p>
        </template>

        <BaseInput v-if="needsMyPassword" id="my-password" v-model="form.myPassword" type="password" label="Password Anda" autocomplete="current-password" required />

        <AlertBanner v-if="dialog.error" variant="error" role="alert">{{ dialog.error }}</AlertBanner>
        <div class="flex gap-3 pt-1">
          <BaseButton type="button" variant="ghost" @click="dialog.open = false">Batal</BaseButton>
          <BaseButton :variant="dialog.kind === 'delete' || (dialog.kind === 'active' && !dialog.user.disabled) ? 'danger' : 'primary'" :loading="dialog.busy">
            {{ { create: 'Tambah', edit: 'Simpan', password: 'Ganti', active: dialog.user?.disabled ? 'Aktifkan' : 'Nonaktifkan', delete: 'Hapus' }[dialog.kind] }}
          </BaseButton>
        </div>
      </form>
    </BaseModal>
  </AppLayout>
</template>
