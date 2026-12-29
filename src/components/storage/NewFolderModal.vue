<script setup>
import { ref, watch } from 'vue'
import BaseModal from '@/components/ui/BaseModal.vue'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  currentFolderName: { type: String, default: 'Root' },
  submitting: { type: Boolean, default: false },
})

const emit = defineEmits(['update:modelValue', 'submit'])

const name = ref('')

watch(
  () => props.modelValue,
  (open) => {
    if (open) name.value = ''
  },
)

function handleSubmit() {
  const trimmed = name.value.trim()
  if (!trimmed) return
  emit('submit', trimmed)
}
</script>

<template>
  <BaseModal :model-value="modelValue" max-width="max-w-sm" @update:model-value="$emit('update:modelValue', $event)">
    <h3 class="text-sm font-bold text-slate-100">Buat Folder Baru</h3>
    <p class="text-xs text-slate-500">
      Folder akan dibuat di dalam: <strong class="text-slate-300">{{ currentFolderName }}</strong>
    </p>

    <form class="space-y-4" @submit.prevent="handleSubmit">
      <input
        v-model="name"
        type="text"
        required
        maxlength="255"
        placeholder="Nama folder"
        class="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-4 py-2.5 text-sm text-slate-200 placeholder-slate-500 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
      />
      <div class="flex items-center justify-end gap-2 pt-2">
        <button
          type="button"
          class="rounded-xl bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-300 transition hover:bg-slate-700"
          @click="$emit('update:modelValue', false)"
        >
          Batal
        </button>
        <button
          type="submit"
          class="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500 active:bg-indigo-700 disabled:opacity-60"
          :disabled="submitting"
        >
          {{ submitting ? 'Membuat...' : 'Buat Folder' }}
        </button>
      </div>
    </form>
  </BaseModal>
</template>
