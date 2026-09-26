import type { Section } from '../types'

interface SidebarProps {
  sections: Section[]
  activeId: string
  onSelect: (id: string) => void
}

export function Sidebar({ sections, activeId, onSelect }: SidebarProps): React.JSX.Element {
  return (
    <nav className="w-52 shrink-0 border-r border-stone-300 bg-stone-100 px-3 py-4">
      <ul className="space-y-0.5">
        {sections.map((section) => (
          <li key={section.id}>
            <button
              type="button"
              aria-current={section.id === activeId ? 'page' : undefined}
              onClick={() => onSelect(section.id)}
              className={`w-full rounded-sm px-3 py-2 text-left text-sm transition-colors ${
                section.id === activeId
                  ? 'bg-rubric-50 font-medium text-rubric-700'
                  : 'text-stone-600 hover:bg-stone-200/70'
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
