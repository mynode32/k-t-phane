import type { KutuphanemApi } from '../../preload'

declare global {
  interface Window {
    api: KutuphanemApi
  }
}
