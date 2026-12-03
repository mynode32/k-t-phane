import React from 'react'
import ReactDOM from 'react-dom/client'
import { installAndroidNativeBridgeIfNeeded, isAndroidNativeApp } from './platform/capacitorSqliteBridge'
import { installWebApiBridgeIfNeeded } from './platform/webApiBridge'
import App from './App'
import './styles.css'

const isNativeAndroid = installAndroidNativeBridgeIfNeeded()
if (!isNativeAndroid) {
  installWebApiBridgeIfNeeded()
}

if ('serviceWorker' in navigator && typeof window !== 'undefined' && !('electron' in window)) {
  if (isAndroidNativeApp()) {
    // Never run a browser Service Worker inside Capacitor APK — it breaks OTA hashed JS bundles
    navigator.serviceWorker
      .getRegistrations()
      .then((regs) => regs.forEach((r) => r.unregister()))
      .catch(() => undefined)
    if ('caches' in window) {
      caches
        .keys()
        .then((keys) => Promise.all(keys.map((k) => caches.delete(k))))
        .catch(() => undefined)
    }
  } else {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Service worker optional in dev/local preview
      })
    })
  }
}

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { error: null }
  }
  static getDerivedStateFromError(error: Error): { error: Error } {
    return { error }
  }
  render(): React.ReactNode {
    if (this.state.error) {
      return (
        <div
          style={{
            minHeight: '100dvh',
            background: '#050706',
            color: '#f4f2ec',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '24px',
            textAlign: 'center',
            gap: '12px',
            fontFamily: 'system-ui, sans-serif'
          }}
        >
          <h2 style={{ fontSize: '18px', fontWeight: 700, color: '#e2bc6b' }}>Kütüphanem — Arayüz Hatası</h2>
          <p style={{ fontSize: '13px', color: '#fca5a5', maxWidth: '340px', wordBreak: 'break-word' }}>
            {this.state.error.message || String(this.state.error)}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            style={{
              padding: '10px 20px',
              borderRadius: '999px',
              background: '#10b981',
              color: '#04120d',
              fontWeight: 700,
              fontSize: '13px',
              border: 'none'
            }}
          >
            Yeniden Yükle
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </React.StrictMode>
)
