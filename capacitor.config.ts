import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.vyloracare.app',
  appName: 'Vylora Care',
  webDir: 'out',
  server: {
    url: 'https://vylora-care.vercel.app',
    cleartext: false,
  },
  plugins: {
    LocalNotifications: {
      smallIcon: 'ic_launcher_foreground',
      iconColor: '#B85D7A',
      sound: 'alarm_obat.wav',
    },
  },
};

export default config;