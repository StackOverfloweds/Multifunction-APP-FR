<script setup>
import { ref, computed, watch } from 'vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import { useFolderTree } from '@/composables/useFolderTree'
import { useToast } from '@/composables/useToast'

/**
 * Padanan "Modal: Pindahkan File / Folder" di blade, termasuk fitur
 * "Atau Buat Folder Baru" di dalamnya. Dropdown target dibangun dari
 * useFolderTree() yang SAMA dipakai FolderGrid/StorageBreadcrumb, jadi
 * daftar folder di sini selalu sinkron tanpa fetch/parse ulang seperti
 * loadFolderTree()/buildFolderOptionsHtml() di blade lama.
 *
 * context: { type: 'file' | 'folder', id, name, parentId? } - null saat tertutup.
 */
const props = defineProps({
  modelValue: { type: Boolean, default: false },
  context: { type: Object, default: null },
  submitting: { type: Boolean, default: false },
})

const emit = defineEmits(['update:modelValue', 'confirm'])

const { childrenOf, descendantIds, ensureLoaded, createFolder } = useFolderTree()
const toast = useToast()

const targetFolderId = ref('')
const newFolderName = ref('')
const creatingFolder = ref(false)

watch(
  () => props.modelValue,
  async (open) => {
    if (!open || !props.context) return
    newFolderName.value = ''
    await ensureLoaded()
    targetFolderId.value = props.context.type === 'folder' ? props.context.parentId || '' : ''
  },
)

// Kalau yang dipindah adalah folder, folder itu sendiri + seluruh
// keturunannya harus dikecualikan dari opsi tujuan (cegah cycle) -
// padanan getDescendantIds() di blade.
const excludedIds = computed(() => {
  if (!props.context || props.context.type !== 'folder') return new Set()
  const excluded = descendantIds(props.context.id)
  excluded.add(props.context.id)
  return excluded
})

// Bangun opsi <select> bertingkat (indentasi sesuai depth), melewati id yang dikecualikan.
const folderOptions = computed(() => {
  const options = []
  const walk = (parentId, depth) => {
    childrenOf(parentId).forEach((folder) => {
      if (!excludedIds.value.has(folder.id)) {
        options.push({ id: folder.id, label: `${'　'.repeat(depth)}${depth > 0 ? '↳ ' : ''}${folder.name}` })
      }
      walk(folder.id, depth + 1)
    })
  }
  walk(null, 0)
  return options
})

async function handleCreateFolder() {
  const trimmed = newFolderName.value.trim()
  if (!trimmed) {
    toast.info('Isi dulu nama folder barunya.')
    return
  }

  creatingFolder.value = true
  try {
    const folder = await createFolder(trimmed, targetFolderId.value || null)
    await ensureLoaded(true)
    targetFolderId.value = folder.id
    newFolderName.value = ''
    toast.success(`Folder "${trimmed}" siap dipakai sebagai tujuan.`)
  } catch (err) {
    toast.error(err?.graphQLErrors?.[0]?.message || 'Gagal membuat folder baru.')
  } finally {
    creatingFolder.value = false
  }
}

function handleConfirm() {
  emit('confirm', targetFolderId.value || null)
}
</script>

<template>
  <BaseModal :model-value="modelValue" max-width="max-w-md" @update:model-value="$emit('update:modelValue', $event)">
    <div>
      <h3 class="text-sm font-bold text-slate-100">
        Pindahkan <span class="text-indigo-400">"{{ context?.name }}"</span>
      </h3>
      <p class="mt-1 text-xs text-slate-500">Pilih folder tujuan yang sudah ada, atau buat folder baru di bawah.</p>
    </div>

    <div class="space-y-2">
      <label class="text-xs font-semibold uppercase tracking-wide text-slate-400">Folder Tujuan</label>
      <select
        v-model="targetFolderId"
        class="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-4 py-2.5 text-sm text-slate-200 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
      >
        <option value="">Root</option>
        <option v-for="opt in folderOptions" :key="opt.id" :value="opt.id">{{ opt.label }}</option>
      </select>
    </div>

    <div class="space-y-2 border-t border-slate-800 pt-4">
      <label class="text-xs font-semibold uppercase tracking-wide text-slate-400">Atau Buat Folder Baru</label>
      <div class="flex gap-2">
        <input
          v-model="newFolderName"
          type="text"
          maxlength="255"
          placeholder="Nama folder baru"
          class="flex-1 rounded-xl border border-slate-800 bg-slate-950/80 px-4 py-2.5 text-sm text-slate-200 placeholder-slate-500 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
        />
        <button
          type="button"
          class="whitespace-nowrap rounded-xl bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:bg-slate-700 disabled:opacity-60"
          :disabled="creatingFolder"
          @click="handleCreateFolder"
        >
          {{ creatingFolder ? '...' : '+ Buat' }}
        </button>
      </div>
      <p class="text-[11px] text-slate-500">Folder baru dibuat di dalam folder yang sedang terpilih di atas, lalu otomatis jadi tujuan.</p>
    </div>

    <div class="flex items-center justify-end gap-2 pt-2">
      <button
        type="button"
        class="rounded-xl bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-300 transition hover:bg-slate-700"
        @click="$emit('update:modelValue', false)"
      >
        Batal
      </button>
      <button
        type="button"
        class="rounded-xl bg-indigo-600 px-5 py-2 text-xs font-semibold text-white transition hover:bg-indigo-500 active:bg-indigo-700 disabled:opacity-60"
        :disabled="submitting"
        @click="handleConfirm"
      >
        {{ submitting ? 'Memindahkan...' : 'Pindahkan' }}
      </button>
    </div>
  </BaseModal>
</template>
