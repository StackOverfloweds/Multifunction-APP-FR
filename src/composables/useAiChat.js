import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { apolloClient } from '@/api/apollo'
import { apiFetch } from '@/api/rest'
import {
  CONVERSATION_QUERY,
  CONVERSATIONS_QUERY,
  DELETE_CONVERSATION_MUTATION,
  START_CONVERSATION_MUTATION,
} from '@/api/graphql/conversation.graphql'

/** Membaca jawaban bertahap (Server-Sent Events) dan memanggil onEvent untuk setiap kejadian. */
export async function readEvents(body, onEvent) {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  for (;;) {
    const { done, value } = await reader.read()
    buffer += done ? decoder.decode() + '\n\n' : decoder.decode(value, { stream: true })
    const parts = buffer.split('\n\n')
    buffer = parts.pop()
    for (const part of parts) {
      const text = part.replace(/^data:\s*/, '').trim()
      if (!text || text === '[DONE]') continue
      let event
      try {
        event = JSON.parse(text)
      } catch {
        continue // bukan JSON
      }
      onEvent(event)
    }
    if (done) return
  }
}

export function useAiChat() {
  const route = useRoute()
  const router = useRouter()
  const conversations = ref([])
  const messages = ref([])
  const error = ref('')
  const sending = ref(false)
  const activeId = computed(() => route.params.id || null)
  let stop = null

  const query = async (q, variables) => (await apolloClient.query({ query: q, variables, fetchPolicy: 'network-only' })).data
  const guard = async (fn) => {
    error.value = ''
    try {
      return await fn()
    } catch (e) {
      error.value = e?.message || 'Terjadi kesalahan.'
    }
  }

  const loadList = () => guard(async () => { conversations.value = (await query(CONVERSATIONS_QUERY)).conversations })

  watch(
    activeId,
    (id) => {
      if (sending.value && id === sending.value) return // percakapan yang baru saja dibuat oleh send
      stop?.abort()
      messages.value = []
      if (!id) return
      guard(async () => {
        const { conversation } = await query(CONVERSATION_QUERY, { id })
        if (id !== activeId.value) return
        if (!conversation) return router.replace({ name: 'ai-engineer' })
        messages.value = conversation.messages.map(({ role, content }) => ({ role, content }))
      })
    },
    { immediate: true },
  )

  async function send(text) {
    if (sending.value) return
    sending.value = true
    await guard(async () => {
      let id = activeId.value
      if (!id) {
        const { data } = await apolloClient.mutate({ mutation: START_CONVERSATION_MUTATION })
        id = data.startConversation.id
        sending.value = id
        await router.replace({ name: 'ai-engineer', params: { id } })
      }
      messages.value.push({ role: 'user', content: text }, { role: 'assistant', content: '' })
      const answer = messages.value.at(-1)
      stop = new AbortController()
      try {
        const response = await apiFetch(`/ai-engineer/conversations/${id}/send`, {
          method: 'POST',
          body: JSON.stringify({ message: text }),
          signal: stop.signal,
        })
        if (!response.ok) throw new Error(`AI tidak bisa menjawab (HTTP ${response.status}).`)
        await readEvents(response.body, (event) => {
          if (event.type === 'text-delta') answer.content += event.delta ?? ''
          if (event.type === 'error') throw new Error(event.errorText || 'AI gagal menjawab.')
        })
        if (!answer.content) throw new Error('AI tidak memberi jawaban. Coba lagi sebentar lagi.')
      } catch (e) {
        if (!answer.content) messages.value = messages.value.filter((m) => m !== answer)
        if (e.name !== 'AbortError') throw e
      }
    })
    sending.value = false
    const kept = error.value
    await loadList()
    error.value ||= kept
  }

  const remove = (id) =>
    guard(async () => {
      await apolloClient.mutate({ mutation: DELETE_CONVERSATION_MUTATION, variables: { id } })
      conversations.value = conversations.value.filter((c) => c.id !== id)
      if (id === activeId.value) await router.push({ name: 'ai-engineer' })
    })

  loadList()
  return { conversations, messages, error, sending, activeId, send, remove, stop: () => stop?.abort() }
}
