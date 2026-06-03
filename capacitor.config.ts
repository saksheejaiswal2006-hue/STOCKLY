import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.stockly.app', // (Keep whatever your appId is)
  appName: 'STOCKLY',
  webDir: 'dist',
  server: {
    cleartext: true,
    androidScheme: 'http' // <--- THIS IS THE MAGIC KEY!
  }
};

export default config;