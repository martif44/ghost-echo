import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'cat.ghostecho.app',
  appName: 'Ghost Echo',
  webDir: 'dist',
  plugins: {
    SystemBars: { style: 'DARK', insetsHandling: 'native' },
  },
};

export default config;
