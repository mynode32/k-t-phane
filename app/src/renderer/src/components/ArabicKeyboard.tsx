interface ArabicKeyboardProps {
  onKeyPress: (char: string) => void
  onBackspace: () => void
  onClear: () => void
}

const ROWS = [
  ['ض', 'ص', 'ث', 'ق', 'ف', 'غ', 'ع', 'ه', 'خ', 'ح', 'ج'],
  ['ش', 'س', 'ي', 'ب', 'ل', 'ا', 'ت', 'ن', 'م', 'ك', 'ط'],
  ['ئ', 'ء', 'ؤ', 'ر', 'لا', 'ى', 'ة', 'و', 'ز', 'ظ', 'ذ']
]

export function ArabicKeyboard({ onKeyPress, onBackspace, onClear }: ArabicKeyboardProps): React.JSX.Element {
  return (
    <div className="mt-2 select-none rounded-sm border border-stone-300 bg-stone-50 p-2" dir="rtl">
      {ROWS.map((row, i) => (
        <div key={i} className="mb-1 flex justify-center gap-1">
          {row.map((ch) => (
            <button
              key={ch}
              type="button"
              onClick={() => onKeyPress(ch)}
              className="min-w-[2rem] rounded-sm border border-stone-300 bg-white px-2 py-1 font-arabic text-lg hover:bg-stone-200"
            >
              {ch}
            </button>
          ))}
        </div>
      ))}
      <div className="mt-1 flex justify-center gap-2">
        <button
          type="button"
          onClick={onBackspace}
          className="rounded-sm border border-stone-300 bg-white px-3 py-1 text-xs hover:bg-stone-200"
        >
          ⌫ Sil
        </button>
        <button
          type="button"
          onClick={onClear}
          className="rounded-sm border border-stone-300 bg-white px-3 py-1 text-xs hover:bg-stone-200"
        >
          Temizle
        </button>
      </div>
    </div>
  )
}
