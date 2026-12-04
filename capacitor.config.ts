import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.vyloracare.app',
  appName: 'Vylora Care',
  webDir: 'out',
  server: {
    url: 'https://vylora-care-7qb3.vercel.app',
    cleartext: false,
  },
  plugins: {
    LocalNotifications: {
      smallIcon: 'ic_stat_icon_config_sample',
      iconColor: '#B85D7A',
      sound: 'alarm_obat.wav',
    },
  },
};

export default config;