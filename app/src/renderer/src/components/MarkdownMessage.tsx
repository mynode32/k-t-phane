import React, { useMemo } from 'react'

interface MarkdownMessageProps {
  content: string
}

function isArabic(text: string): boolean {
  const arabicRegex = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/g
  const matches = text.match(arabicRegex)
  return Boolean(matches && matches.length > text.length * 0.25)
}

function renderInlineFormatting(text: string): React.ReactNode[] {
  // Regex splitting by bold (**...**), italic (*...*), and code (`...`)
  const parts = text.split(/(\*\*.*?\*\*|\*.*?\*|`.*?`)/g)
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={index} className="font-bold text-stone-950">
          {part.slice(2, -2)}
        </strong>
      )
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return (
        <em key={index} className="italic text-stone-800">
          {part.slice(1, -1)}
        </em>
      )
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return (
        <code key={index} className="rounded bg-stone-200/70 px-1.5 py-0.5 font-mono text-xs text-rubric-800">
          {part.slice(1, -1)}
        </code>
      )
    }
    return part
  })
}

interface TableData {
  headers: string[]
  rows: string[][]
}

function parseTable(lines: string[]): TableData | null {
  if (lines.length < 2) return null
  const headerLine = lines[0]
  const separatorLine = lines[1]
  if (!separatorLine.includes('-') || !separatorLine.includes('|')) return null

  const parseCells = (line: string): string[] =>
    line
      .split('|')
      .slice(1, -1)
      .map((c) => c.trim())

  const headers = parseCells(headerLine)
  const rows: string[][] = []

  for (let i = 2; i < lines.length; i++) {
    const line = lines[i].trim()
    if (line.startsWith('|') && line.endsWith('|')) {
      rows.push(parseCells(line))
    }
  }

  return { headers, rows }
}

export function MarkdownMessage({ content }: MarkdownMessageProps): React.JSX.Element {
  const elements = useMemo(() => {
    const lines = content.split('\n')
    const result: React.ReactNode[] = []
    let i = 0

    while (i < lines.length) {
      const line = lines[i]
      const trimmed = line.trim()

      // 1. Table Detection
      if (trimmed.startsWith('|') && trimmed.endsWith('|') && i + 1 < lines.length && lines[i + 1].includes('---')) {
        const tableLines: string[] = []
        while (i < lines.length && lines[i].trim().startsWith('|') && lines[i].trim().endsWith('|')) {
          tableLines.push(lines[i].trim())
          i++
        }
        const tableData = parseTable(tableLines)
        if (tableData) {
          result.push(
            <div key={`table-${i}`} className="my-3.5 overflow-x-auto rounded-lg border border-amber-200 bg-white shadow-2xs">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-amber-100/70 text-amber-950 font-bold border-b border-amber-200">
                    {tableData.headers.map((h, hi) => (
                      <th key={hi} className="p-2.5">
                        {renderInlineFormatting(h)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {tableData.rows.map((row, ri) => (
                    <tr key={ri} className={ri % 2 === 0 ? 'bg-white' : 'bg-stone-50/70'}>
                      {row.map((cell, ci) => (
                        <td key={ci} className="p-2.5 text-stone-800 leading-relaxed">
                          {renderInlineFormatting(cell)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        }
        continue
      }

      // 2. Code or Preformatted ASCII / Mermaid Schema Block
      if (trimmed.startsWith('```')) {
        const lang = trimmed.slice(3).trim()
        const codeLines: string[] = []
        i++
        while (i < lines.length && !lines[i].trim().startsWith('```')) {
          codeLines.push(lines[i])
          i++
        }
        i++ // skip closing ```
        result.push(
          <div key={`code-${i}`} className="my-3 rounded-lg border border-stone-300/60 bg-[#141815] p-3.5 text-[#f4f2ec] shadow-xs">
            {lang ? <span className="block text-[10px] uppercase font-mono tracking-wider text-amber-400 mb-1">{lang} Şeması</span> : null}
            <pre className="overflow-x-auto font-mono text-xs leading-relaxed">
              <code>{codeLines.join('\n')}</code>
            </pre>
          </div>
        )
        continue
      }

      // 3. Headings
      if (trimmed.startsWith('### ')) {
        result.push(
          <h4 key={`h4-${i}`} className="mt-4 mb-1.5 text-sm font-bold text-rubric-900 flex items-center gap-1.5 border-b border-stone-200/80 pb-1">
            <span className="text-rubric-600">✦</span>
            <span>{renderInlineFormatting(trimmed.slice(4))}</span>
          </h4>
        )
        i++
        continue
      }
      if (trimmed.startsWith('## ')) {
        result.push(
          <h3 key={`h3-${i}`} className="mt-5 mb-2 text-base font-bold text-stone-900 border-b border-amber-300/80 pb-1 flex items-center gap-2">
            <span>{renderInlineFormatting(trimmed.slice(3))}</span>
          </h3>
        )
        i++
        continue
      }
      if (trimmed.startsWith('# ')) {
        result.push(
          <h2 key={`h2-${i}`} className="mt-5 mb-2 text-lg font-extrabold text-stone-950 border-b border-rubric-500 pb-1">
            {renderInlineFormatting(trimmed.slice(2))}
          </h2>
        )
        i++
        continue
      }

      // 4. Blockquotes & Scholarly Callouts (, , , , )
      if (trimmed.startsWith('>')) {
        const quoteText = trimmed.replace(/^>\s*/, '')
        const isBelagat = quoteText.includes('') || quoteText.includes('BELÂĞAT') || quoteText.includes('BELAĞAT')
        const isFazilet = quoteText.includes('') || quoteText.includes('FAZİLET')
        const isAmel = quoteText.includes('') || quoteText.includes('AMELÎ')
        const isKimlik = quoteText.includes('') || quoteText.includes('KİMLİK')
        const isSema = quoteText.includes('') || quoteText.includes('ŞEMA')

        const borderStyle = isBelagat
          ? 'border-purple-400 bg-purple-50/60 text-purple-950'
          : isFazilet
          ? 'border-amber-400 bg-amber-50/70 text-amber-950'
          : isAmel
          ? 'border-emerald-400 bg-emerald-50/60 text-emerald-950'
          : isKimlik
          ? 'border-blue-400 bg-blue-50/60 text-blue-950'
          : isSema
          ? 'border-teal-400 bg-teal-50/60 text-teal-950'
          : 'border-stone-400 bg-stone-100/70 text-stone-900'

        result.push(
          <div key={`quote-${i}`} className={`my-2.5 rounded-r-lg border-l-4 p-3 text-xs shadow-2xs leading-relaxed ${borderStyle}`}>
            {renderInlineFormatting(quoteText)}
          </div>
        )
        i++
        continue
      }

      // 5. Bullet Lists & Numbered Lists
      if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
        const listItems: string[] = []
        while (i < lines.length && (lines[i].trim().startsWith('- ') || lines[i].trim().startsWith('* '))) {
          listItems.push(lines[i].trim().slice(2))
          i++
        }
        result.push(
          <ul key={`ul-${i}`} className="my-2 space-y-1 pl-4 text-xs text-stone-800 list-disc">
            {listItems.map((li, lidx) => (
              <li key={lidx} className="leading-relaxed">
                {renderInlineFormatting(li)}
              </li>
            ))}
          </ul>
        )
        continue
      }

      // 6. Numbered Lists
      if (/^\d+\.\s/.test(trimmed)) {
        const listItems: string[] = []
        while (i < lines.length && /^\d+\.\s/.test(lines[i].trim())) {
          listItems.push(lines[i].trim().replace(/^\d+\.\s/, ''))
          i++
        }
        result.push(
          <ol key={`ol-${i}`} className="my-2 space-y-1 pl-4 text-xs text-stone-800 list-decimal">
            {listItems.map((li, lidx) => (
              <li key={lidx} className="leading-relaxed">
                {renderInlineFormatting(li)}
              </li>
            ))}
          </ol>
        )
        continue
      }

      // 7. Regular Paragraphs (Check for Arabic text)
      if (trimmed.length > 0) {
        const arabic = isArabic(trimmed)
        if (arabic) {
          result.push(
            <p
              key={`p-${i}`}
              dir="rtl"
              lang="ar"
              className="my-2.5 rounded-lg border border-amber-200/80 bg-amber-50/60 p-3 text-right font-arabic leading-[2.3] text-stone-950 text-base shadow-2xs"
            >
              {trimmed}
            </p>
          )
        } else {
          result.push(
            <p key={`p-${i}`} className="my-1.5 text-xs text-stone-800 leading-relaxed">
              {renderInlineFormatting(trimmed)}
            </p>
          )
        }
      }

      i++
    }

    return result
  }, [content])

  return <div className="space-y-1">{elements}</div>
}
