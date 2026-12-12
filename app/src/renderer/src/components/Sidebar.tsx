import type { Section } from '../types'

interface SidebarProps {
  sections: Section[]
  activeId: string
  onSelect: (id: string) => void
  collapsed?: boolean
  onToggleCollapse?: () => void
}

export function NavIcon({ icon }: { icon: string }): React.JSX.Element {
  const paths: Record<string, React.ReactNode> = {
    home: (
      <>
        <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
        <path d="M9 21v-7h6v7" />
      </>
    ),
    sparkles: (
      <>
        <path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7z" />
        <path d="m19 17 .6 1.9L21.5 19.5l-1.9.6-.6 1.9-.6-1.9-1.9-.6 1.9-.6z" />
      </>
    ),
    'book-open': (
      <>
        <path d="M12 6c-2.5-2-5.5-2.5-9-2v14c3.5-.5 6.5 0 9 2 2.5-2 5.5-2 9-2V4c-3.5-.5-6.5 0-9 2Z" />
        <path d="M12 6v14" />
      </>
    ),
    book: (
      <>
        <path d="M5 3h14v17H6a2 2 0 0 1-2-2V5a2 2 0 0 1 1-2Z" />
        <path d="M4 17c0-1.1.9-2 2-2h13M8 7h7" />
      </>
    ),
    layers: (
      <>
        <path d="m12 3 9 5-9 5-9-5 9-5Z" />
        <path d="m3 12 9 5 9-5M3 16l9 5 9-5" />
      </>
    ),
    compass: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" />
      </>
    ),
    scale: (
      <>
        <path d="M12 3v17M5 20h14M4 7h16M7 7l-3 6h6L7 7ZM17 7l-3 6h6l-3-6Z" />
      </>
    ),
    heart: (
      <path d="M20.8 8.6c0 4.5-8.8 10.4-8.8 10.4S3.2 13.1 3.2 8.6a4.5 4.5 0 0 1 8.8-1.2 4.5 4.5 0 0 1 8.8 1.2Z" />
    ),
    library: (
      <>
        <path d="M4 4h4v17H4zM10 4h4v17h-4zM16 5l3-1 4 16-3 1z" />
        <path d="M3 21h19" />
      </>
    ),
    scroll: (
      <>
        <path d="M8 2h8a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z" />
        <path d="m19 19 2-2a2 2 0 0 0 0-2.8l-1-1" />
        <path d="M6 6H4a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
        <path d="M10 8h4M10 12h4" />
      </>
    ),
    search: (
      <>
        <circle cx="10.7" cy="10.7" r="6.7" />
        <path d="m16 16 5 5" />
      </>
    ),
    settings: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </>
    ),
    panel: (
      <>
        <rect x="3" y="4" width="18" height="16" rx="2" />
        <path d="M9 4v16" />
      </>
    ),
    bookmark: <path d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v17l-6-4-6 4V4Z" />,
    users: (
      <>
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </>
    ),
    crescent: (
      <>
        <path d="M19.5 14.5A8.2 8.2 0 0 1 9.5 4.5a8.5 8.5 0 1 0 10 10Z" />
        <path d="M16.8 6.2 17.5 8l1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7.7-1.8Z" />
      </>
    )
  }
  return (
    <svg
      width="16"
      height="16"
      className="h-4 w-4 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[icon] ?? paths.book}
    </svg>
  )
}

const CORE_IDS = new Set(['quran', 'tefsir', 'hadis'])
const WORKSPACE_IDS = new Set(['arama', 'favoriler', 'kisisel', 'asistan', 'ayarlar'])

export function Sidebar({
  sections,
  activeId,
  onSelect,
  collapsed = false,
  onToggleCollapse
}: SidebarProps): React.JSX.Element {
  const core = sections.filter((s) => CORE_IDS.has(s.id))
  const disciplines = sections.filter((s) => !CORE_IDS.has(s.id) && !WORKSPACE_IDS.has(s.id))
  const workspace = sections.filter((s) => WORKSPACE_IDS.has(s.id))

  function renderGroup(items: Section[]): React.JSX.Element {
    return (
      <ul>
        {items.map((section) => {
          const isCurrent = section.id === activeId
          return (
            <li key={section.id}>
              <button
                type="button"
                className="app-sidebar__item"
                aria-current={isCurrent ? 'page' : undefined}
                title={collapsed ? section.title : undefined}
                onClick={() => onSelect(section.id)}
              >
                <NavIcon icon={section.id === 'favoriler' ? 'bookmark' : section.icon} />
                {!collapsed && <span className="app-sidebar__label truncate">{section.title}</span>}
              </button>
            </li>
          )
        })}
      </ul>
    )
  }

  return (
    <nav
      className={`app-sidebar ${collapsed ? 'app-sidebar--collapsed' : ''}`}
      aria-label="Ana menü"
    >
      <button
        type="button"
        className="app-brand"
        onClick={() => onSelect('home')}
        aria-label="Kütüphanem ana sayfa"
        title="Kütüphanem"
      >
        <span className="app-brand__mark" aria-hidden="true">
          <NavIcon icon="book-open" />
        </span>
        {!collapsed && (
          <span className="app-brand__text">
            <strong>Kütüphanem</strong>
            <small>İslami İlimler Arşivi</small>
          </span>
        )}
      </button>

      <div className="app-sidebar__scroll">
        <div className="app-sidebar__group">
          {!collapsed && <p className="app-sidebar__caption">Temel</p>}
          <ul>
            <li>
              <button
                type="button"
                className="app-sidebar__item"
                aria-current={activeId === 'home' ? 'page' : undefined}
                title={collapsed ? 'Keşfet' : undefined}
                onClick={() => onSelect('home')}
              >
                <NavIcon icon="home" />
                {!collapsed && <span className="app-sidebar__label">Keşfet</span>}
              </button>
            </li>
          </ul>
          {renderGroup(core)}
        </div>

        {disciplines.length > 0 && (
          <div className="app-sidebar__group">
            {!collapsed && <p className="app-sidebar__caption">İlimler</p>}
            {renderGroup(disciplines)}
          </div>
        )}

        {workspace.length > 0 && (
          <div className="app-sidebar__group">
            {!collapsed && <p className="app-sidebar__caption">Çalışma Alanı</p>}
            {renderGroup(workspace)}
          </div>
        )}
      </div>

      {onToggleCollapse && (
        <div className="app-sidebar__footer">
          <button
            type="button"
            className="app-sidebar__collapse-btn"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Menüyü genişlet' : 'Menüyü daralt'}
            title={collapsed ? 'Menüyü genişlet' : 'Menüyü daralt'}
          >
            <NavIcon icon="panel" />
            {!collapsed && <span className="app-sidebar__label">Menüyü daralt</span>}
          </button>
        </div>
      )}
    </nav>
  )
}
