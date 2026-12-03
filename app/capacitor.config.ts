import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.kutuphanem.app',
  appName: 'Kütüphanem',
  webDir: 'dist-web',
  android: {
    backgroundColor: '#050706',
    allowMixedContent: true
  },
  server: {
    androidScheme: 'https'
  }
}

export default config
