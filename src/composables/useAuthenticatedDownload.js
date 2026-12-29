import { apiFetch } from '@/api/rest'


/**
 * Composable generik untuk mengunduh file dari endpoint REST yang butuh
 * header Authorization (bukan cookie session seperti blade lama).
 *
 * Kenapa ini perlu dan bukan sekadar <a href="...">: link download di
 * blade lama bergantung pada cookie session Laravel yang otomatis
 * terkirim oleh browser. Sekarang backend pakai JWT lewat header
 * `Authorization: Bearer <token>` (lihat routes/api.php + middleware
 * auth:api), yang TIDAK ikut terkirim pada navigasi <a> biasa. Jadi
 * file diambil sebagai blob lewat fetch dengan header itu, lalu
 * "didownload" secara manual lewat elemen <a> sementara.
 *
 * Dibuat generik (bukan khusus storage) supaya bisa dipakai modul lain
 * nanti yang punya endpoint REST serupa (mis. export laporan).
 */
export function useAuthenticatedDownload() {
  /**
   * @param {string} path - path relatif terhadap VITE_API_URL, mis. "/storage/12/download"
   * @param {string} suggestedFilename - nama file saat disimpan
   */
  async function download(path, suggestedFilename) {
    const response = await apiFetch(path)

    if (!response.ok) {
      throw new Error(
        response.status === 404 ? 'File tidak ditemukan di server.' : `Gagal mengunduh (status ${response.status}).`,
      )
    }

    const blob = await response.blob()
    const objectUrl = URL.createObjectURL(blob)

    const link = document.createElement('a')
    link.href = objectUrl
    link.download = suggestedFilename
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(objectUrl)
  }

  return { download }
}
