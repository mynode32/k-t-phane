export function EmptyLibraryNotice(): React.JSX.Element {
  return (
    <div className="m-6 rounded border border-amber-300 bg-amber-50 p-6">
      <p className="mb-2 font-semibold">Kütüphane henüz içe aktarılmamış.</p>
      <p className="mb-2 text-sm text-stone-700">
        Uygulamayı kullanmadan önce <code>importers/</code> klasöründeki script'leri sırayla çalıştırın:
      </p>
      <ol className="list-decimal space-y-1 pl-5 text-sm text-stone-700">
        <li>
          <code>python seed_surahs.py</code>
        </li>
        <li>
          <code>python import_quran_text.py</code>
        </li>
        <li>
          <code>python import_tafsir.py</code>
        </li>
      </ol>
    </div>
  )
}
