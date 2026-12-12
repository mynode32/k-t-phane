import { useEffect, useRef, useState } from 'react'
import { ShareCardModal, type ShareCardData } from './ShareCardModal'

interface SelectionToolbarProps {
  activeSection: string
  selectedAyah: { surah: number; ayah: number } | null
}

type HighlightColor = 'yellow' | 'green' | 'rose' | 'blue'

const HIGHLIGHT_COLORS: { id: HighlightColor; label: string; dot: string }[] = [
  { id: 'yellow', label: 'Sarı', dot: '#facc15' },
  { id: 'green', label: 'Yeşil', dot: '#34d399' },
  { id: 'rose', label: 'Pembe', dot: '#f472b6' },
  { id: 'blue', label: 'Mavi', dot: '#60a5fa' }
]

const SECTION_LABELS: Record<string, string> = {
  home: 'Kütüphanem',
  quran: "Kur'an-ı Kerim",
  tefsir: 'Tefsir',
  sure_calis: 'Sûre Çalışma',
  hadis: 'Hadîs-i Şerîf',
  sahabe: 'Ashâb-ı Kirâm',
  hanefi_fikih: 'Hanefî Fıkhı',
  mecelle: 'Mecelle-i Ahkâm-ı Adliyye',
  lugat: 'Lügat & Istılah',
  siyer: 'Siyer-i Nebî',
  usul: 'Fıkıh Usûlü',
  klasikler: 'Klasik Eserler',
  zikir: 'Zikir & Dualar'
}

function hashSnippet(text: string): string {
  let h = 0
  for (let i = 0; i < text.length; i++) {
    h = ((h << 5) - h + text.charCodeAt(i)) | 0
  }
  return Math.abs(h).toString(36)
}

function isPureArabicSelection(text: string): boolean {
  const hasAr = /[\u0600-\u06FF]/.test(text)
  const hasLatin = /[A-Za-zÇĞİÖŞÜçğıöşü]/.test(text)
  return hasAr && !hasLatin
}

function isEditableElement(node: Node | null): boolean {
  let el: HTMLElement | null =
    node instanceof HTMLElement ? node : node?.parentElement ?? null
  while (el) {
    const tag = el.tagName
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || el.isContentEditable) {
      return true
    }
    if (el.dataset.selectionToolbar === 'true') {
      return true
    }
    el = el.parentElement
  }
  return false
}

export function SelectionToolbar({
  activeSection,
  selectedAyah
}: SelectionToolbarProps): React.JSX.Element | null {
  const [selectionState, setSelectionState] = useState<{
    text: string
    x: number
    y: number
    below: boolean
  } | null>(null)
  const [mode, setMode] = useState<'bar' | 'highlight' | 'note'>('bar')
  const [noteBody, setNoteBody] = useState('')
  const [statusToast, setStatusToast] = useState<string | null>(null)
  const [shareCard, setShareCard] = useState<ShareCardData | null>(null)

  const savedRangeRef = useRef<Range | null>(null)
  const toolbarRef = useRef<HTMLDivElement | null>(null)

  function resolveTarget(text: string): { targetType: string; targetId: string; label: string } {
    if ((activeSection === 'quran' || activeSection === 'tefsir') && selectedAyah) {
      return {
        targetType: 'ayah',
        targetId: `${selectedAyah.surah}:${selectedAyah.ayah}`,
        label: `Sûre ${selectedAyah.surah} · Âyet ${selectedAyah.ayah}`
      }
    }
    const label = SECTION_LABELS[activeSection] ?? 'Kütüphanem'
    return {
      targetType: activeSection || 'reading',
      targetId: `${activeSection}:${hashSnippet(text.slice(0, 120))}`,
      label
    }
  }

  function showToast(msg: string): void {
    setStatusToast(msg)
    window.setTimeout(() => {
      setStatusToast((cur) => (cur === msg ? null : cur))
    }, 2200)
  }

  function clearBar(): void {
    setSelectionState(null)
    setMode('bar')
    setNoteBody('')
    savedRangeRef.current = null
  }

  useEffect(() => {
    let debounceTimer: number | null = null

    function captureSelection(): void {
      if (typeof window === 'undefined' || !window.getSelection) return
      const sel = window.getSelection()
      if (!sel || sel.isCollapsed || sel.rangeCount === 0) {
        return
      }
      if (isEditableElement(sel.anchorNode) || isEditableElement(sel.focusNode)) {
        return
      }
      const text = sel.toString().replace(/\s+/g, ' ').trim()
      // Ignore very short selections or pure-Arabic selections (which use the Arabic word/phrase popup)
      if (text.length < 4 || isPureArabicSelection(text)) {
        return
      }
      const range = sel.getRangeAt(0)
      const rect = range.getBoundingClientRect()
      if (rect.width === 0 && rect.height === 0) return

      savedRangeRef.current = range.cloneRange()
      const vw = window.innerWidth
      const vh = window.innerHeight
      const isTouchMobile =
        vw < 900 ||
        (typeof navigator !== 'undefined' && navigator.maxTouchPoints > 0) ||
        'ontouchstart' in window

      const centerX =
        vw < 460
          ? vw / 2
          : Math.max(175, Math.min(vw - 175, rect.left + rect.width / 2))

      let showBelow: boolean
      let y: number
      if (isTouchMobile) {
        // Android/iOS native ActionMode ("Kopyala | Tümünü seç | Paylaş") always appears ABOVE the selection.
        // Place our toolbar cleanly BELOW the selection teardrop handles so they never overlap.
        showBelow = true
        const maxBottomY = Math.max(120, vh - 164)
        y = Math.min(maxBottomY, Math.max(88, rect.bottom + 42))
      } else {
        showBelow = rect.top < 110
        y = showBelow ? rect.bottom + 10 : rect.top - 10
      }

      setMode('bar')
      setNoteBody('')
      setSelectionState({ text, x: centerX, y, below: showBelow })
    }

    function onMouseUp(e: MouseEvent): void {
      if (toolbarRef.current?.contains(e.target as Node)) return
      window.setTimeout(captureSelection, 20)
    }

    function onSelectionChange(): void {
      if (debounceTimer) window.clearTimeout(debounceTimer)
      debounceTimer = window.setTimeout(() => {
        const sel = window.getSelection()
        if (!sel || sel.isCollapsed || !sel.toString().trim()) {
          // Only dismiss if user isn't typing inside the note box
          setMode((currentMode) => {
            if (currentMode === 'note') return currentMode
            setSelectionState(null)
            return 'bar'
          })
          return
        }
        captureSelection()
      }, 180)
    }

    function onPointerDown(e: PointerEvent): void {
      if (toolbarRef.current?.contains(e.target as Node)) return
      setSelectionState(null)
      setMode('bar')
    }

    function onKeyDown(e: KeyboardEvent): void {
      if (e.key === 'Escape') {
        clearBar()
      }
    }

    document.addEventListener('mouseup', onMouseUp)
    document.addEventListener('selectionchange', onSelectionChange)
    document.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('keydown', onKeyDown)
    return () => {
      if (debounceTimer) window.clearTimeout(debounceTimer)
      document.removeEventListener('mouseup', onMouseUp)
      document.removeEventListener('selectionchange', onSelectionChange)
      document.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  function paintRangeHighlight(color: HighlightColor): void {
    const range = savedRangeRef.current
    if (!range) return
    try {
      const mark = document.createElement('mark')
      mark.className = `kutuphanem-hl kutuphanem-hl--${color}`
      mark.dataset.kutuphanemHl = color
      range.surroundContents(mark)
    } catch {
      // Cross-element range selection: safely skip DOM wrap while DB highlight is still saved
    }
    try {
      window.getSelection()?.removeAllRanges()
    } catch {
      // ignore
    }
  }

  async function handleCopy(): Promise<void> {
    if (!selectionState) return
    try {
      await navigator.clipboard.writeText(selectionState.text)
      showToast('✓ Panoya kopyalandı')
    } catch {
      showToast('Kopyalanamadı')
    }
    clearBar()
  }

  function handleShare(): void {
    if (!selectionState) return
    const { label } = resolveTarget(selectionState.text)
    setShareCard({
      kind: activeSection === 'hadis' ? 'hadith' : 'ayah',
      badge: label,
      reference: label,
      arabic: '',
      turkish: selectionState.text,
      filenameSlug: `alinti-${hashSnippet(selectionState.text)}`
    })
    clearBar()
  }

  async function handleHighlight(color: HighlightColor): Promise<void> {
    if (!selectionState) return
    const { targetType, targetId } = resolveTarget(selectionState.text)
    paintRangeHighlight(color)
    try {
      if (typeof window.api?.addHighlight === 'function') {
        await window.api.addHighlight(targetType, targetId, selectionState.text, color)
      }
      showToast('✓ Vurgulandı (Çalışma Masasına kaydedildi)')
    } catch {
      showToast('✓ Vurgulandı')
    }
    clearBar()
  }

  async function handleSaveNote(): Promise<void> {
    if (!selectionState || !noteBody.trim()) return
    const { targetType, targetId } = resolveTarget(selectionState.text)
    const formattedBody = `“${selectionState.text.slice(0, 220)}${selectionState.text.length > 220 ? '…' : ''}”\n\n${noteBody.trim()}`
    try {
      if (typeof window.api?.addNote === 'function') {
        await window.api.addNote(targetType, targetId, formattedBody)
      }
      showToast('✓ Not Çalışma Masasına kaydedildi')
    } catch {
      showToast('Not kaydedilemedi')
    }
    clearBar()
  }

  async function handleBookmark(): Promise<void> {
    if (!selectionState) return
    const { targetType, targetId } = resolveTarget(selectionState.text)
    try {
      if (typeof window.api?.addBookmark === 'function') {
        await window.api.addBookmark(targetType, targetId)
      }
      showToast('✓ Yer imlerine işaretlendi')
    } catch {
      showToast('İşaretlenemedi')
    }
    clearBar()
  }

  return (
    <>
      {selectionState && (
        <div
          ref={toolbarRef}
          data-selection-toolbar="true"
          role="toolbar"
          aria-label="Metin seçim araçları"
          onMouseDown={(e) => {
            if (mode !== 'note') e.preventDefault()
          }}
          style={{
            position: 'fixed',
            left: `${selectionState.x}px`,
            top: `${selectionState.y}px`,
            transform: selectionState.below ? 'translate(-50%, 0)' : 'translate(-50%, -100%)'
          }}
          className="z-[70] max-w-[94vw] rounded-2xl border border-stone-200 bg-white text-stone-900 shadow-2xl"
        >
          {mode === 'bar' && (
            <div className="flex items-center divide-x divide-stone-200/70 px-1 py-1">
              <button
                type="button"
                onClick={() => void handleCopy()}
                className="flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[11px] font-medium text-stone-800 hover:bg-stone-100 transition cursor-pointer"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <rect x="9" y="9" width="13" height="13" rx="2" />
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                </svg>
                <span>Kopyala</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                className="flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[11px] font-medium text-stone-800 hover:bg-stone-100 transition cursor-pointer"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="18" cy="5" r="3" />
                  <circle cx="6" cy="12" r="3" />
                  <circle cx="18" cy="19" r="3" />
                  <path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98" />
                </svg>
                <span>Paylaş</span>
              </button>

              <button
                type="button"
                onClick={() => setMode('highlight')}
                className="flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[11px] font-medium text-stone-800 hover:bg-stone-100 transition cursor-pointer"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m9 11-6 6v3h9l3-3" />
                  <path d="m22 12-4.6 4.6a2 2 0 0 1-2.8 0l-5.2-5.2a2 2 0 0 1 0-2.8L14 4" />
                </svg>
                <span>Vurgula</span>
              </button>

              <button
                type="button"
                onClick={() => setMode('note')}
                className="flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[11px] font-medium text-stone-800 hover:bg-stone-100 transition cursor-pointer"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 20h9" />
                  <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
                </svg>
                <span>Not Yaz</span>
              </button>

              <button
                type="button"
                onClick={() => void handleBookmark()}
                className="flex flex-col items-center gap-0.5 rounded-xl px-3 py-1.5 text-[11px] font-medium text-stone-800 hover:bg-stone-100 transition cursor-pointer"
              >
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v17l-6-4-6 4V4Z" />
                </svg>
                <span>İşaretle</span>
              </button>
            </div>
          )}

          {mode === 'highlight' && (
            <div className="flex items-center gap-2 px-3 py-2">
              <span className="text-[11px] font-semibold text-stone-600">Renk seç:</span>
              {HIGHLIGHT_COLORS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => void handleHighlight(c.id)}
                  aria-label={`${c.label} vurgula`}
                  title={c.label}
                  className="h-6 w-6 rounded-full border border-stone-300 transition hover:scale-110 cursor-pointer"
                  style={{ backgroundColor: c.dot }}
                />
              ))}
              <button
                type="button"
                onClick={() => setMode('bar')}
                className="ml-1 rounded-lg px-2 py-1 text-[11px] text-stone-500 hover:bg-stone-100 cursor-pointer"
              >
                Geri
              </button>
            </div>
          )}

          {mode === 'note' && (
            <div className="w-[320px] max-w-[90vw] p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-rubric-700">Seçili Metne Not Yaz</span>
                <button
                  type="button"
                  onClick={clearBar}
                  className="text-[11px] text-stone-500 hover:text-stone-900 cursor-pointer"
                >
                  Kapat
                </button>
              </div>
              <p className="rounded-lg bg-stone-100 px-2.5 py-1.5 text-[11px] italic text-stone-600 line-clamp-2">
                “{selectionState.text}”
              </p>
              <textarea
                rows={3}
                autoFocus
                value={noteBody}
                onChange={(e) => setNoteBody(e.target.value)}
                placeholder="Notunuzu buraya yazın…"
                className="w-full resize-none rounded-lg border border-stone-300 bg-stone-50 px-2.5 py-1.5 text-xs text-stone-900 outline-none focus:border-rubric-600"
              />
              <div className="flex justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => setMode('bar')}
                  className="rounded-lg border border-stone-200 px-2.5 py-1 text-[11px] font-medium text-stone-600 hover:bg-stone-100 cursor-pointer"
                >
                  İptal
                </button>
                <button
                  type="button"
                  disabled={!noteBody.trim()}
                  onClick={() => void handleSaveNote()}
                  className="rounded-lg bg-rubric-700 px-3 py-1 text-[11px] font-semibold text-white hover:bg-rubric-800 disabled:opacity-40 cursor-pointer"
                >
                  Notu Kaydet
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {statusToast && (
        <div
          role="status"
          className="fixed bottom-20 left-1/2 z-[75] -translate-x-1/2 rounded-full border border-emerald-500/40 bg-stone-900/95 px-4 py-1.5 text-xs font-semibold text-white shadow-lg"
        >
          {statusToast}
        </div>
      )}

      {shareCard && <ShareCardModal data={shareCard} onClose={() => setShareCard(null)} />}
    </>
  )
}
