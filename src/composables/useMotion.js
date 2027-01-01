import { ref } from 'vue'

const query = window.matchMedia('(prefers-reduced-motion: reduce)')
/** Animasi yang berjalan terus. Mati bila perangkat meminta gerak dikurangi, dan bisa dijeda pengunjung. */
export const moving = ref(!query.matches)
query.addEventListener('change', () => (moving.value = !query.matches))
export const calm = () => query.matches

const seen = 'IntersectionObserver' in window
  ? new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        e.target.classList.add('tampak')
        seen.unobserve(e.target)
      }
    }, { rootMargin: '0px 0px -8% 0px' })
  : null

/** v-muncul: elemen naik perlahan saat pertama kali terlihat. Nilainya jeda dalam milidetik. */
export const vMuncul = {
  mounted(el, { value }) {
    if (!seen || calm()) return
    el.style.setProperty('--jeda', `${value ?? 0}ms`)
    el.classList.add('muncul')
    seen.observe(el)
  },
  unmounted: (el) => seen?.unobserve(el),
}
