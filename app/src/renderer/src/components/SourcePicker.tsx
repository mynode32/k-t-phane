import { useMemo } from 'react'

export interface PickerItem {
  id: string
  label: string
  sublabel?: string
  group: string
}

interface SourcePickerProps {
  items: PickerItem[]
  selected: Set<string>
  onToggle: (id: string) => void
}

export function SourcePicker({ items, selected, onToggle }: SourcePickerProps): React.JSX.Element {
  const groups = useMemo(() => {
    const map = new Map<string, PickerItem[]>()
    for (const item of items) {
      const list = map.get(item.group) ?? []
      list.push(item)
      map.set(item.group, list)
    }
    return Array.from(map.entries())
  }, [items])

  return (
    <div className="max-h-80 overflow-y-auto rounded-sm border border-stone-300 bg-white p-3 text-sm shadow-sm">
      {groups.map(([group, groupItems]) => (
        <div key={group} className="mb-3 last:mb-0">
          <p className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-stone-400">{group}</p>
          {groupItems.map((item) => (
            <label key={item.id} className="flex items-center gap-2 py-0.5 text-stone-800">
              <input
                type="checkbox"
                checked={selected.has(item.id)}
                onChange={() => onToggle(item.id)}
                className="accent-rubric-600"
              />
              <span>
                {item.label}
                {item.sublabel ? <span className="text-stone-400"> — {item.sublabel}</span> : null}
              </span>
            </label>
          ))}
        </div>
      ))}
    </div>
  )
}
