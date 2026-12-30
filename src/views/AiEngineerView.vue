<script setup>
import { nextTick, onUnmounted, ref, watch } from 'vue'
import DOMPurify from 'dompurify'
import { marked } from 'marked'
import AppLayout from '@/layouts/AppLayout.vue'
import AlertBanner from '@/components/ui/AlertBanner.vue'
import { useAiChat } from '@/composables/useAiChat'

const { conversations, messages, error, sending, activeId, send, remove, stop } = useAiChat()
const text = ref('')
const listOpen = ref(false)
const log = ref(null)

// Jawaban AI tidak bisa dipercaya sebagai HTML, jadi selalu dibersihkan.
const html = (content) => DOMPurify.sanitize(marked.parse(content, { async: false }))

function submit() {
  const message = text.value.trim()
  if (!message || sending.value) return
  text.value = ''
  send(message)
}

function confirmRemove(c) {
  if (confirm(`Hapus percakapan "${c.title}"?`)) remove(c.id)
}

watch(messages, () => nextTick(() => log.value?.scrollTo(0, log.value.scrollHeight)), { deep: true })
watch(activeId, () => (listOpen.value = false))
onUnmounted(stop)
</script>

<template>
  <AppLayout>
    <div class="mx-auto flex h-[calc(100dvh-65px)] max-w-7xl">
      <aside
        class="w-full shrink-0 flex-col border-r border-slate-800 bg-slate-900/60 md:flex md:w-72"
        :class="listOpen ? 'flex' : 'hidden'"
      >
        <div class="p-4">
          <router-link
            to="/ai-engineer"
            class="block rounded-xl border border-teal-500/30 bg-teal-500/10 px-3 py-2.5 text-center text-sm font-semibold text-teal-300 hover:bg-teal-500/20"
            @click="listOpen = false"
          >
            Percakapan baru
          </router-link>
        </div>
        <ul class="flex-1 overflow-y-auto pb-4">
          <li v-for="c in conversations" :key="c.id" class="flex items-center gap-1 px-2">
            <router-link
              :to="`/ai-engineer/${c.id}`"
              class="min-w-0 flex-1 truncate rounded-lg px-3 py-2.5 text-sm text-slate-300 hover:bg-slate-800"
              :class="{ 'bg-slate-800 text-white': c.id === activeId }"
            >
              {{ c.title }}
            </router-link>
            <button type="button" class="rounded-lg px-2 py-2 text-slate-500 hover:text-rose-400" :aria-label="`Hapus ${c.title}`" @click="confirmRemove(c)">✕</button>
          </li>
          <li v-if="!conversations.length" class="px-5 py-2 text-sm text-slate-500">Belum ada percakapan.</li>
        </ul>
      </aside>

      <section class="min-w-0 flex-1 flex-col md:flex" :class="listOpen ? 'hidden' : 'flex'">
        <div class="border-b border-slate-800 p-3 md:hidden">
          <button type="button" class="rounded-lg bg-slate-800 px-3 py-2 text-sm text-slate-200" @click="listOpen = true">Daftar percakapan</button>
        </div>
        <div ref="log" class="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
          <p v-if="!messages.length" class="pt-16 text-center text-slate-400">Tanyakan apa saja seputar teknis. Percakapan tersimpan di akun Anda.</p>
          <div v-for="(m, i) in messages" :key="i" class="flex" :class="m.role === 'user' ? 'justify-end' : 'justify-start'">
            <p v-if="m.role === 'user'" class="max-w-[85%] whitespace-pre-wrap break-words rounded-2xl bg-teal-600 px-4 py-2.5 text-sm text-white">{{ m.content }}</p>
            <!-- eslint-disable-next-line vue/no-v-html -->
            <div v-else-if="m.content" class="answer min-w-0 max-w-full rounded-2xl bg-slate-900/80 px-4 py-3 text-sm leading-6 text-slate-200" v-html="html(m.content)"></div>
            <p v-else class="animate-pulse rounded-2xl bg-slate-900/80 px-4 py-3 text-sm text-slate-400">Menulis jawaban…</p>
          </div>
        </div>
        <div class="border-t border-slate-800 p-3 sm:p-4">
          <AlertBanner v-if="error" variant="error" class="mb-3">{{ error }}</AlertBanner>
          <form class="flex items-end gap-2" @submit.prevent="submit">
            <textarea
              v-model="text"
              rows="2"
              maxlength="8000"
              aria-label="Pesan"
              placeholder="Tulis pesan…"
              class="min-w-0 flex-1 resize-none rounded-xl border border-slate-700 bg-slate-950/80 px-4 py-2.5 text-base text-slate-100 outline-none placeholder:text-slate-500 focus:border-teal-500 sm:text-sm"
              @keydown.enter.exact="(e) => { if (!e.isComposing) { e.preventDefault(); submit() } }"
            ></textarea>
            <button v-if="sending" type="button" class="h-11 rounded-xl bg-slate-700 px-5 text-sm font-semibold text-white" @click="stop">Berhenti</button>
            <button v-else class="h-11 rounded-xl bg-teal-600 px-5 text-sm font-semibold text-white hover:bg-teal-500 disabled:opacity-50" :disabled="!text.trim()">Kirim</button>
          </form>
        </div>
      </section>
    </div>
  </AppLayout>
</template>

<style scoped>
.answer :deep(p + *), .answer :deep(* + p), .answer :deep(* + ul), .answer :deep(* + ol), .answer :deep(* + pre) { margin-top: 0.75rem; }
.answer :deep(ul) { list-style: disc; padding-left: 1.25rem; }
.answer :deep(ol) { list-style: decimal; padding-left: 1.25rem; }
.answer :deep(h1), .answer :deep(h2), .answer :deep(h3) { margin-top: 1rem; font-weight: 700; color: #fff; }
.answer :deep(pre) { overflow-x: auto; border-radius: 0.5rem; background: #020617; padding: 0.75rem; }
.answer :deep(code) { font-family: ui-monospace, monospace; font-size: 0.85em; color: #5eead4; }
.answer :deep(a) { color: #5eead4; text-decoration: underline; }
.answer :deep(table) { display: block; overflow-x: auto; }
.answer :deep(td), .answer :deep(th) { border: 1px solid #334155; padding: 0.25rem 0.5rem; }
</style>
