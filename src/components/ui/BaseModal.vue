<script setup>
/**
 * Wrapper modal generik. Di blade lama, "Modal Buat Folder Baru" dan
 * "Modal Pindahkan File/Folder" masing-masing punya markup backdrop +
 * card + close-on-click-outside sendiri-sendiri (duplikasi ~10 baris
 * HTML yang identik). Di sini keduanya (NewFolderModal.vue, MoveModal.vue)
 * memakai komponen yang sama ini lewat <slot />, jadi shell modal cukup
 * ditulis satu kali dan dipakai berkali-kali untuk modal apa pun ke depannya.
 */
defineProps({
  modelValue: { type: Boolean, default: false },
  maxWidth: { type: String, default: 'max-w-sm' }, // 'max-w-md' dst untuk modal yang lebih lebar
})
defineEmits(['update:modelValue'])
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="modelValue"
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm"
        @click.self="$emit('update:modelValue', false)"
      >
        <div class="max-h-[90dvh] w-full space-y-4 overflow-y-auto rounded-2xl border border-slate-800 bg-slate-900 p-6" :class="maxWidth">
          <slot />
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.15s ease-out;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
</style>
