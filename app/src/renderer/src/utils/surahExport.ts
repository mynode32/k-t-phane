import type { Ayah, Surah, SurahHadithBundle, SurahLexiconBundle } from '../../../main/db/queries'
import type { SurahCampRecord, SurahLetterStats } from './surahStudyEngine'

export function buildSurahMarkdownReport(params: {
  surah: Surah
  camp: SurahCampRecord
  ayahs: Ayah[]
  hadiths: SurahHadithBundle | null
  lexicon: SurahLexiconBundle | null
  letterStats: SurahLetterStats
}): string {
  const { surah, camp, ayahs, hadiths, lexicon, letterStats } = params
  const pct = surah.ayah_count > 0 ? Math.round((camp.completedAyahs.length / surah.ayah_count) * 100) : 0
  const lines: string[] = [
    `# ${surah.number}. ${surah.name_tr} Sûresi (${surah.name_ar}) — İlmî Çalışma Raporu`,
    '',
    `- **Nüzûl:** ${surah.revelation_place === 'Mekki' ? 'Mekkî' : 'Medenî'}`,
    `- **Âyet / Kelime / Harf:** ${surah.ayah_count} âyet · ${letterStats.totalWords} kelime · ${letterStats.totalLetters} harf`,
    `- **Kamp İlerlemesi:** %${pct} (${camp.completedAyahs.length}/${surah.ayah_count} âyet · ${camp.completedHadiths.length} hadis · ${camp.completedWords.length} nadir kelime)`,
    `- **Oluşturulma Tarihi:** ${new Date().toLocaleDateString('tr-TR')}`,
    ''
  ]

  if (camp.notes.trim()) {
    lines.push('## Kişisel Çalışma Notlarım', '', camp.notes.trim(), '')
  }

  if (hadiths && hadiths.authentic.length > 0) {
    lines.push(`## Sahîh & Tekrarsız Hadisler (${hadiths.authentic.length})`, '')
    for (const h of hadiths.authentic.slice(0, 15)) {
      lines.push(`### ${h.book_title} · No. ${h.hadith_number} (${h.grade_label})`)
      if (h.also_in.length > 0) lines.push(`*Diğer kaynaklar:* ${h.also_in.join(', ')}`)
      lines.push('', `> ${h.text_ar}`, '')
      if (h.text_tr) lines.push(h.text_tr, '')
    }
  }

  if (lexicon && lexicon.rare_words.length > 0) {
    lines.push(`## Zor & Nadir Kelimeler (${lexicon.rare_words.length})`, '')
    lines.push('| Kelime | Kök | Bu Sûredeki Manası | Kur\'an Sıklığı | Âyetler |')
    lines.push('| --- | --- | --- | --- | --- |')
    for (const w of lexicon.rare_words.slice(0, 40)) {
      lines.push(`| ${w.word_ar} | ${w.root} | ${w.meaning_tr ?? '—'} | ${w.quran_freq} | ${w.ayahs.join(', ')} |`)
    }
    lines.push('')
  }

  lines.push('## Âyetler & Türkçe Mealleri', '')
  for (const a of ayahs) {
    const mark = camp.completedAyahs.includes(a.ayah) ? '✓' : '○'
    lines.push(`**${mark} ${surah.number}:${a.ayah}** — ${a.text_uthmani}`)
    if (a.translation_tr) lines.push(`> ${a.translation_tr}`)
    lines.push('')
  }

  return lines.join('\n')
}

export function downloadTextFile(filename: string, content: string, mime = 'text/markdown;charset=utf-8'): void {
  const blob = new Blob([content], { type: mime })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function printSurahReportPdf(title: string, markdownText: string): void {
  const escaped = markdownText
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/^# (.+)$/gm, '<h1>$1</h1>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/^> (.+)$/gm, '<blockquote>$1</blockquote>')
    .replace(/\n/g, '<br/>')

  const win = window.open('', '_blank', 'width=900,height=700')
  if (!win) return
  win.document.write(`<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>${title}</title>
    <style>
      body { font-family: Georgia, serif; max-width: 780px; margin: 32px auto; color: #18181b; line-height: 1.7; padding: 0 20px; }
      h1 { font-size: 22px; border-bottom: 2px solid #0f6b4a; padding-bottom: 8px; }
      h2 { font-size: 16px; color: #0f6b4a; margin-top: 24px; }
      h3 { font-size: 14px; margin-top: 16px; }
      blockquote { border-left: 3px solid #d9aa4a; margin: 8px 0; padding-left: 12px; color: #3f3f46; }
    </style></head><body>${escaped}</body></html>`)
  win.document.close()
  win.focus()
  setTimeout(() => win.print(), 250)
}
