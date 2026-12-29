<script setup>
import ToastContainer from '@/components/ui/ToastContainer.vue'
import { useSession } from '@/composables/useSession'

useSession()
</script>

<template>
  <router-view />
  <ToastContainer />
</template>
