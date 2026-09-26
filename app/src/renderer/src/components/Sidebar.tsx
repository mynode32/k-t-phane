import type { Section } from '../types'

interface SidebarProps {
  sections: Section[]
  activeId: string
  onSelect: (id: string) => void
}

export function Sidebar({ sections, activeId, onSelect }: SidebarProps): React.JSX.Element {
  return (
    <nav className="w-56 shrink-0 border-r border-stone-200 bg-stone-100 p-2">
      <ul className="space-y-1">
        {sections.map((section) => (
          <li key={section.id}>
            <button
              type="button"
              aria-current={section.id === activeId ? 'page' : undefined}
              onClick={() => onSelect(section.id)}
              className={`w-full rounded px-3 py-2 text-left text-sm ${
                section.id === activeId ? 'bg-stone-900 text-white' : 'hover:bg-stone-200'
              }`}
            >
              {section.title}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  )
}
