/** Identitas di halaman depan. Sumber: README profil GitHub. Daftar proyek TIDAK di sini; itu mengikuti pin di GitHub. */
import {
  siAlpinedotjs, siAndroidstudio, siApachemaven, siBootstrap, siBulma, siCloudflare, siCodeigniter, siCss, siDbeaver, siDocker, siExpress,
  siFacebook, siFigma, siFlask, siGit, siGithub, siGithubactions, siGnubash, siGo, siGradle, siGraphql, siHtml5, siInertia, siInstagram,
  siJavascript, siJetpackcompose, siJsonwebtokens, siJupyter, siKaggle, siKeras, siKotlin, siLaravel, siLeaflet, siLinux, siMariadb, siMongodb,
  siMysql, siNextdotjs, siNginx, siNodedotjs, siNumpy, siOpencv, siOpenjdk, siPandas, siPhp, siPinia, siPostgresql, siPostman, siPython,
  siReact, siRedis, siSass, siScikitlearn, siSocketdotio, siSpringboot, siSqlite, siStripe, siTailscale, siTailwindcss, siTensorflow,
  siThreedotjs, siTiktok, siTypescript, siVite, siVitest, siVuedotjs,
} from 'simple-icons'

export const nama = 'Leos'
export const peran = ['Pengembang web full-stack', 'Laravel dan Vue, Go dan React', 'Aplikasi Android dengan Kotlin', 'Server sendiri di Linux dan Docker']

/** Warna merek yang gelap dicerahkan agar terbaca di latar gelap; yang nyaris hitam diganti putih kebiruan. */
function tint(hex) {
  const rgb = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16))
  const light = 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2]
  if (light < 50) return '#c0caf5'
  return light < 125 ? `rgb(${rgb.map((c) => Math.round(c + (255 - c) * 0.35)).join(' ')})` : `#${hex}`
}
const tool = (icon, name = icon.title) => ({ name, path: icon.path, color: tint(icon.hex) })

export const alat = [
  { nama: 'Bahasa', isi: [tool(siPhp), tool(siGo), tool(siJavascript), tool(siTypescript), tool(siOpenjdk, 'Java'), tool(siKotlin), tool(siPython), tool(siGnubash, 'Bash'), tool(siHtml5, 'HTML'), tool(siCss), tool(siSass)] },
  { nama: 'Tampilan dan mobile', isi: [tool(siVuedotjs, 'Vue'), tool(siReact), tool(siNextdotjs), tool(siPinia), tool(siTailwindcss), tool(siBootstrap), tool(siThreedotjs), tool(siVite), tool(siAndroidstudio), tool(siJetpackcompose), tool(siLeaflet), tool(siInertia), tool(siAlpinedotjs), tool(siBulma)] },
  { nama: 'Backend', isi: [tool(siLaravel), tool(siNodedotjs), tool(siExpress), tool(siSpringboot), tool(siFlask), tool(siGraphql), tool(siSocketdotio), tool(siCodeigniter), tool(siJsonwebtokens, 'JWT'), tool(siStripe)] },
  { nama: 'Database', isi: [tool(siPostgresql), tool(siMysql), tool(siSqlite), tool(siRedis), tool(siMongodb), tool(siMariadb)] },
  { nama: 'Data dan machine learning', isi: [tool(siTensorflow), tool(siScikitlearn), tool(siOpencv), tool(siPandas), tool(siNumpy), tool(siKeras), tool(siJupyter)] },
  { nama: 'Server dan perkakas', isi: [tool(siLinux), tool(siDocker), tool(siNginx), tool(siGithubactions), tool(siCloudflare), tool(siTailscale), tool(siGit), tool(siGithub), tool(siGradle), tool(siApachemaven, 'Maven'), tool(siPostman), tool(siFigma), tool(siVitest), tool(siDbeaver)] },
]
const semua = new Map(alat.flatMap((k) => k.isi).map((t) => [t.name, t]))
const pilih = (...names) => names.map((n) => semua.get(n))

/** Simpul berikon di jaringan pembuka. */
export const simpul = pilih('Laravel', 'Vue', 'Go', 'React', 'Kotlin', 'PostgreSQL', 'Redis', 'Docker', 'Linux', 'Python', 'NGINX', 'TypeScript')

export const bidang = [
  { judul: 'Aplikasi web', isi: 'Dari skema database sampai tampilan: API dan halaman yang dipakai sehari-hari, dibangun dengan Laravel dan Vue.', alat: pilih('Laravel', 'Vue', 'GraphQL', 'PostgreSQL', 'Redis') },
  { judul: 'Layanan dan bot', isi: 'Program yang bekerja terus di belakang layar, ditulis dengan Go, dengan Python untuk bagian machine learning.', alat: pilih('Go', 'Python', 'TensorFlow', 'React') },
  { judul: 'Aplikasi Android', isi: 'Aplikasi native dengan Kotlin dan Jetpack Compose.', alat: pilih('Kotlin', 'Jetpack Compose', 'Android Studio') },
  { judul: 'Server sendiri', isi: 'Server Linux yang dirawat sendiri, dari Nginx sampai jalur aman ke internet. Halaman ini berjalan di sana.', alat: pilih('Linux', 'NGINX', 'Docker', 'Tailscale', 'Cloudflare') },
]

/** Deskripsi cadangan untuk repo publik yang belum punya deskripsi di GitHub. Deskripsi dari GitHub selalu didahulukan. */
export const deskripsi = {
  NetScope: 'Aplikasi desktop untuk menemukan perangkat, memetakan topologi, dan memantau jaringan. Masih tahap perancangan.',
  'MAUT-PhoneRank': 'Sistem pendukung keputusan yang memeringkat ponsel gaming dengan metode Multi-Attribute Utility Theory.',
  'REACT-PHONE_RANK': 'Tampilan React untuk katalog ponsel yang datanya diambil dari API.',
  'goolang-live-chat': 'Aplikasi chat langsung dengan Go, lengkap dengan login JWT dan pembatalan token.',
  'Multifunction-APP': 'Backend Laravel untuk penyimpanan file, percakapan AI, pemantauan server, dan kelola pengguna.',
  'Multifunction-APP-FR': 'Tampilan Vue untuk Multifunction APP, termasuk halaman yang sedang Anda buka ini.',
}

/** Gambar kartu dipilih dari kata pertama yang cocok di nama dan deskripsi; selain itu dari nama proyeknya. */
export const gambar = [
  ['radar', /netscope|memantau jaringan/],
  ['grafik', /trading|indodax|crypto/],
  ['peta', /tata ruang|webgis|spasial|peta 2d|\bgis\b/],
  ['obrolan', /chat|gemini|percakapan/],
  ['ponsel', /android|ponsel|phone|wallpaper|mobile/],
  ['peringkat', /beban|load ?test|kapasitas|kasir|ranking/],
  ['jaringan', /jaringan|network|dtn|subscribe/],
  ['lapis', /infra|gateway|service|docker|nginx|backend|\bapi\b/],
  ['halaman', /frontend|dashboard|tampilan|guide|web|book/],
]

const sosial = (icon, url, name = icon.title) => ({ name, url, path: icon.path })
export const tautan = {
  Kode: [sosial(siGithub, 'https://github.com/StackOverfloweds'), sosial(siGithub, 'https://github.com/HaiPigGi', 'GitHub, akun lama'), sosial(siKaggle, 'https://kaggle.com/anjaybetul')],
  Sosial: [sosial(siInstagram, 'https://instagram.com/looyaaa__'), sosial(siTiktok, 'https://www.tiktok.com/@ajazuu'), sosial(siFacebook, 'https://fb.com/leobry')],
}
