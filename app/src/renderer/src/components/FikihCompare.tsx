import { useEffect, useState } from 'react'
import type { Topic, TopicMatch } from '../../../main/db/queries'

interface FikihCompareProps {
  onSummarize?: (prompt: string) => void
}

function buildSummaryPrompt(topicTitle: string, matches: TopicMatch[]): string {
  const parts = matches.map((m) => {
    const sectionText = m.sections.map((s) => (s.title ? `${s.title}: ${s.text}` : s.text)).join('\n')
    return `${m.book_title}${m.mezhep ? ` (${m.mezhep})` : ''}:\n${sectionText}`
  })
  return (
    `"${topicTitle}" konusunda mezheplerin görüşlerini aşağıdaki metinlerden karşılaştır. ` +
    'Ortak noktaları ve ayrıldıkları meseleleri tablo gibi özetle:\n\n' +
    parts.join('\n\n')
  )
}

export function FikihCompare({ onSummarize }: FikihCompareProps): React.JSX.Element {
  const [topics, setTopics] = useState<Topic[]>([])
  const [topicId, setTopicId] = useState<string | null>(null)
  const [matches, setMatches] = useState<TopicMatch[] | null>(null)

  useEffect(() => {
    window.api.listTopics().then((t) => {
      setTopics(t)
      if (t.length > 0) setTopicId(t[0].id)
    })
  }, [])

  useEffect(() => {
    if (!topicId) return
    setMatches(null)
    window.api.getTopicComparison(topicId).then(setMatches)
  }, [topicId])

  return (
    <div>
      <div className="mb-6 border-b border-stone-300 pb-4">
        <p className="text-xs tracking-wider text-stone-400">FIKIH — KONU KARŞILAŞTIRMA</p>
        <select
          aria-label="Konu seç"
          value={topicId ?? ''}
          onChange={(e) => setTopicId(e.target.value)}
          className="mt-1 rounded-sm border border-stone-300 bg-stone-50 px-2 py-1 text-lg"
        >
          {topics.map((t) => (
            <option key={t.id} value={t.id}>
              {t.title}
            </option>
          ))}
        </select>
      </div>

      {matches === null ? (
        <p className="text-sm text-stone-500">Yükleniyor…</p>
      ) : matches.length === 0 ? (
        <p className="text-sm text-stone-500">Bu konu için seçili kaynaklarda bölüm bulunamadı.</p>
      ) : (
        <>
          {onSummarize ? (
            <button
              type="button"
              onClick={() =>
                onSummarize(buildSummaryPrompt(topics.find((t) => t.id === topicId)?.title ?? '', matches))
              }
              className="mb-5 rounded-sm border border-stone-300 px-3 py-1.5 text-xs uppercase tracking-wide text-rubric-700 hover:bg-stone-200"
            >
              Yapay Zekâ ile Özetle
            </button>
          ) : null}
          <div className="flex flex-col gap-8">
            {matches.map((m) => (
              <article key={m.book_id} className="border-t-2 border-stone-300 pt-3">
                <h3 className="mb-2 text-xs font-semibold tracking-wider text-rubric-700 uppercase">
                  {m.book_title}
                  {m.mezhep ? <span className="font-normal text-stone-500 normal-case"> — {m.mezhep}</span> : null}
                </h3>
                <div className="flex flex-col gap-4">
                  {m.sections.map((s) => (
                    <div key={s.id}>
                      {s.title ? (
                        <p dir="rtl" className="mb-1 text-right text-sm font-semibold text-stone-600">
                          {s.title}
                        </p>
                      ) : null}
                      <p
                        dir="rtl"
                        className="max-w-prose whitespace-pre-line text-right font-arabic leading-[1.95] text-stone-800"
                        style={{ fontSize: 'calc(1.2rem * var(--arabic-scale, 1.2))' }}
                      >
                        {s.text}
                      </p>
                    </div>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
