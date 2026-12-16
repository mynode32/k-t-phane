import { app, BrowserWindow, ipcMain } from 'electron'
import electronUpdater from 'electron-updater'

const { autoUpdater } = electronUpdater

export interface DesktopUpdateStatus {
  state: 'idle' | 'checking' | 'available' | 'downloading' | 'downloaded' | 'up-to-date' | 'error'
  version?: string
  percent?: number
  message?: string
}

let initialized = false

export function setupDesktopAutoUpdater(
  getMainWindow: () => BrowserWindow | null,
  onBeforeInstall?: () => void
): void {
  if (initialized) return
  initialized = true

  autoUpdater.autoDownload = false
  autoUpdater.autoInstallOnAppQuit = true

  const broadcast = (status: DesktopUpdateStatus): void => {
    const win = getMainWindow()
    if (win && !win.isDestroyed()) {
      win.webContents.send('updater:status', status)
    }
  }

  autoUpdater.on('checking-for-update', () => {
    broadcast({ state: 'checking', message: 'GitHub üzerinden yeni sürüm kontrol ediliyor…' })
  })

  autoUpdater.on('update-available', (info) => {
    broadcast({
      state: 'available',
      version: info.version,
      message: `Yeni sürüm bulundu (v${info.version}). İndirmeye hazır.`
    })
  })

  autoUpdater.on('download-progress', (p) => {
    broadcast({
      state: 'downloading',
      percent: Math.round(p.percent),
      message: `Güncelleme indiriliyor (%${Math.round(p.percent)})…`
    })
  })

  autoUpdater.on('update-downloaded', (info) => {
    broadcast({
      state: 'downloaded',
      version: info.version,
      percent: 100,
      message: `v${info.version} indirildi ve kuruluma hazır!`
    })
  })

  autoUpdater.on('update-not-available', (info) => {
    broadcast({
      state: 'up-to-date',
      version: info.version,
      message: `Uygulamanız güncel (v${app.getVersion()}).`
    })
  })

  autoUpdater.on('error', (err) => {
    broadcast({
      state: 'error',
      message: `Güncelleme kontrolü başarısız: ${err?.message ?? String(err)}`
    })
  })

  ipcMain.handle('updater:check', async () => {
    if (!app.isPackaged) {
      const status: DesktopUpdateStatus = {
        state: 'up-to-date',
        version: app.getVersion(),
        message: 'Geliştirme modunda otomatik güncelleme pasiftir.'
      }
      broadcast(status)
      return status
    }
    try {
      await autoUpdater.checkForUpdates()
      return { state: 'checking' }
    } catch (err) {
      const status: DesktopUpdateStatus = {
        state: 'error',
        message: err instanceof Error ? err.message : String(err)
      }
      broadcast(status)
      return status
    }
  })

  ipcMain.handle('updater:download', async () => {
    if (!app.isPackaged) {
      const status: DesktopUpdateStatus = {
        state: 'error',
        message: 'Geliştirme modunda indirme pasiftir.'
      }
      broadcast(status)
      return status
    }
    try {
      broadcast({ state: 'downloading', percent: 0, message: 'Güncelleme indiriliyor (%0)…' })
      await autoUpdater.downloadUpdate()
      return { state: 'downloading' }
    } catch (err) {
      const status: DesktopUpdateStatus = {
        state: 'error',
        message: err instanceof Error ? err.message : String(err)
      }
      broadcast(status)
      return status
    }
  })

  ipcMain.handle('updater:install', () => {
    if (app.isPackaged) {
      setImmediate(() => {
        try {
          onBeforeInstall?.()
        } catch {
          // ignore cleanup errors before install
        }
        app.removeAllListeners('window-all-closed')
        for (const win of BrowserWindow.getAllWindows()) {
          if (!win.isDestroyed()) win.destroy()
        }
        autoUpdater.quitAndInstall(true, true)
      })
    }
  })

  // Silent background check 5 seconds after launch on packaged desktop builds
  if (app.isPackaged) {
    setTimeout(() => {
      void autoUpdater.checkForUpdates().catch(() => undefined)
    }, 5000)
  }
}
