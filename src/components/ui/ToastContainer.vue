<script setup>
import { useToast } from '@/composables/useToast'

/**
 * Padanan visual dari #toast-container di storage/index.blade.php
 * (fixed top-5 right-5, palette warna sama: emerald/rose/indigo).
 * Dipasang SEKALI di App.vue supaya toast bisa dipicu dari mana saja
 * lewat useToast(), tanpa tiap halaman membawa markup toast sendiri.
 */
const { toasts, dismiss } = useToast()

const PALETTE = {
  success: {
    bg: 'bg-emerald-950/90',
    border: 'border-emerald-700',
    text: 'text-emerald-300',
    icon: 'M5 13l4 4L19 7',
  },
  error: {
    bg: 'bg-rose-950/90',
    border: 'border-rose-700',
    text: 'text-rose-300',
    icon: 'M6 18L18 6M6 6l12 12',
  },
  info: {
    bg: 'bg-indigo-950/90',
    border: 'border-indigo-700',
    text: 'text-indigo-300',
    icon: 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  },
}

function paletteOf(variant) {
  return PALETTE[variant] ?? PALETTE.info
}
</script>

<template>
  <Teleport to="body">
    <div class="fixed right-5 top-5 z-[100] flex w-80 max-w-[90vw] flex-col gap-2">
      <TransitionGroup name="toast">
        <div
          v-for="toast in toasts"
          :key="toast.id"
          class="flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm shadow-xl shadow-black/30 backdrop-blur-sm"
          :class="[paletteOf(toast.variant).bg, paletteOf(toast.variant).border, paletteOf(toast.variant).text]"
        >
          <svg class="mt-0.5 h-5 w-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" :d="paletteOf(toast.variant).icon" />
          </svg>
          <span class="flex-1 leading-snug">{{ toast.message }}</span>
          <button
            type="button"
            class="flex-shrink-0 opacity-60 transition hover:opacity-100"
            @click="dismiss(toast.id)"
          >
            <svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: all 0.2s ease-out;
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateX(1rem);
}
</style>
