<script setup>
import { reactive, ref } from 'vue'
import { useMutation } from '@vue/apollo-composable'
import {
  DELETE_ACCOUNT_MUTATION,
  UPDATE_PASSWORD_MUTATION,
  UPDATE_PROFILE_MUTATION,
} from '@/api/graphql/profile.graphql'
import AppLayout from '@/layouts/AppLayout.vue'
import AlertBanner from '@/components/ui/AlertBanner.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import { useAuth } from '@/composables/useAuth'
import { useToast } from '@/composables/useToast'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const toast = useToast()
const { leave } = useAuth()

const profile = reactive({ username: auth.user?.username ?? '', email: auth.user?.email ?? '' })
const blank = () => ({ currentPassword: '', password: '', passwordConfirmation: '' })
const password = reactive(blank())
const deleting = reactive({ open: false, password: '' })
const errors = reactive({ profile: '', password: '', delete: '' })
const busy = ref('')

const { mutate: updateProfile } = useMutation(UPDATE_PROFILE_MUTATION)
const { mutate: updatePassword } = useMutation(UPDATE_PASSWORD_MUTATION)
const { mutate: deleteAccount } = useMutation(DELETE_ACCOUNT_MUTATION)

async function run(name, action) {
  errors[name] = ''
  busy.value = name
  try {
    await action()
  } catch (e) {
    errors[name] = e?.graphQLErrors?.[0]?.message || e?.message || 'Terjadi kesalahan, coba lagi.'
  } finally {
    busy.value = ''
  }
}

const saveProfile = () =>
  run('profile', async () => {
    const { data } = await updateProfile({ ...profile, email: profile.email || null })
    auth.setUser(data.updateProfile)
    profile.username = data.updateProfile.username
    profile.email = data.updateProfile.email ?? ''
    toast.success('Profil disimpan.')
  })

const savePassword = () =>
  run('password', async () => {
    const { data } = await updatePassword({ ...password })
    auth.setSession(data.updatePassword)
    Object.assign(password, blank())
    toast.success('Password diganti. Perangkat lain harus login lagi.')
  })

const confirmDelete = () =>
  run('delete', async () => {
    await deleteAccount({ password: deleting.password })
    await leave()
    toast.success('Akun dihapus.')
  })

function openDelete() {
  Object.assign(deleting, { open: true, password: '' })
  errors.delete = ''
}

const card = 'rounded-2xl border border-slate-800 bg-slate-900/80 p-5 sm:p-6'
</script>

<template>
  <AppLayout>
    <template #header>
      <h2 class="text-xl font-semibold text-slate-100">Profil</h2>
    </template>
    <div class="mx-auto max-w-2xl space-y-6 px-4 py-6 sm:px-6">
      <section :class="card">
        <h3 class="mb-5 text-lg font-semibold text-white">Data akun</h3>
        <AlertBanner v-if="errors.profile" variant="error" class="mb-4">{{ errors.profile }}</AlertBanner>
        <form class="space-y-4" @submit.prevent="saveProfile">
          <BaseInput id="username" v-model="profile.username" label="Username" autocomplete="username" required />
          <BaseInput id="email" v-model="profile.email" type="email" label="Email (opsional)" autocomplete="email" />
          <BaseButton :loading="busy === 'profile'">Simpan</BaseButton>
        </form>
      </section>

      <section :class="card">
        <h3 class="text-lg font-semibold text-white">Ganti password</h3>
        <p class="mb-5 mt-1 text-sm text-slate-400">Perangkat lain yang masih login akan dikeluarkan.</p>
        <AlertBanner v-if="errors.password" variant="error" class="mb-4">{{ errors.password }}</AlertBanner>
        <form class="space-y-4" @submit.prevent="savePassword">
          <BaseInput id="current" v-model="password.currentPassword" type="password" label="Password saat ini" autocomplete="current-password" required />
          <BaseInput id="new" v-model="password.password" type="password" label="Password baru (minimal 8 karakter)" autocomplete="new-password" required />
          <BaseInput id="confirm" v-model="password.passwordConfirmation" type="password" label="Ulangi password baru" autocomplete="new-password" required />
          <BaseButton :loading="busy === 'password'">Ganti password</BaseButton>
        </form>
      </section>

      <section :class="card">
        <h3 class="text-lg font-semibold text-white">Hapus akun</h3>
        <p class="mb-5 mt-1 text-sm text-slate-400">Semua file, folder, dan percakapan Anda ikut terhapus dan tidak bisa dikembalikan.</p>
        <BaseButton type="button" variant="danger" @click="openDelete">Hapus akun</BaseButton>
      </section>
    </div>

    <BaseModal v-model="deleting.open">
      <h3 class="text-lg font-semibold text-white">Hapus akun {{ auth.user?.username }}?</h3>
      <AlertBanner v-if="errors.delete" variant="error">{{ errors.delete }}</AlertBanner>
      <form class="space-y-4" @submit.prevent="confirmDelete">
        <BaseInput id="delete-password" v-model="deleting.password" type="password" label="Password Anda" autocomplete="current-password" required />
        <div class="flex gap-3">
          <BaseButton type="button" variant="ghost" @click="deleting.open = false">Batal</BaseButton>
          <BaseButton variant="danger" :loading="busy === 'delete'">Hapus akun</BaseButton>
        </div>
      </form>
    </BaseModal>
  </AppLayout>
</template>
