<script setup>
import AppLayout from '@/layouts/AppLayout.vue'

// Dashboard bot dibangun dari repo indodax-safe-mode-dashboard dan dipasang di alamat yang sama,
// sehingga memakai sesi login aplikasi ini.
const src = import.meta.env.VITE_TRADING_APP_URL || '/trading-app/'
</script>

<template>
  <AppLayout>
    <iframe :src="src" title="Bot trading safe-mode" class="block h-[calc(100dvh-65px)] w-full border-0"></iframe>
  </AppLayout>
</template>
