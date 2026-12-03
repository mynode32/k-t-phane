/**
 * OpenITI / Şâmile edisyonlarından gelen biçimsel işaretler.
 *
 * Kural (CLAUDE.md §6): metin VERİSİ asla değiştirilmez. Burada yapılan
 * temizlik yalnızca ekranda gösterilirken uygulanır; tefsir kaydı veritabanında
 * olduğu gibi kalır, kullanıcı isterse "Edisyon işaretlerini göster" ile
 * ham hâlini görebilir.
 */
const ARTIFACT_PATTERNS: RegExp[] = [
  // [[ ... ]] — segment / edisyon sınırları
  /\[\[[^\]]*\]\]/g,
  // # PageV01P234 — OpenITI sayfa kimlikleri
  /#?\s*PageV\d+P\d+/gi
]

export function stripEditionArtifacts(text: string): string {
  let out = text
  for (const pattern of ARTIFACT_PATTERNS) out = out.replace(pattern, '')
  return out
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/ ?\n ?/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}

/** Metinde gizlenecek bir edisyon işareti var mı? (rozet göstermek için) */
export function hasEditionArtifacts(text: string): boolean {
  return ARTIFACT_PATTERNS.some((pattern) => {
    pattern.lastIndex = 0
    return pattern.test(text)
  })
}
