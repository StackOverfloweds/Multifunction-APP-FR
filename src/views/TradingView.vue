<script setup>
import { onMounted, ref } from 'vue'
import AppLayout from '@/layouts/AppLayout.vue'
import AlertBanner from '@/components/ui/AlertBanner.vue'

// Dashboard bot dibangun dari repo indodax-safe-mode-dashboard dan dipasang di alamat yang sama,
// sehingga memakai sesi login aplikasi ini.
const src = import.meta.env.VITE_TRADING_APP_URL || '/trading-app/'
const state = ref('')

onMounted(async () => {
  const response = await fetch(src, { method: 'HEAD' }).catch(() => null)
  state.value = response?.ok ? 'ready' : 'missing'
})
</script>

<template>
  <AppLayout>
    <iframe v-if="state === 'ready'" :src="src" title="Bot trading safe-mode" class="block h-[calc(100dvh-65px)] w-full border-0"></iframe>
    <div v-else-if="state === 'missing'" class="mx-auto max-w-2xl p-6">
      <AlertBanner variant="error">Dashboard bot trading belum dipasang di server ini.</AlertBanner>
    </div>
  </AppLayout>
</template>
