import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.femoracare.app',
  appName: 'Femora Care',
  webDir: 'out',
  server: {
    url: 'https://domain-production-anda.com',
    cleartext: true,
  },
};

export default config;
