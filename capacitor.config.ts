import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'cat.gencat.ics.kangurapp',
  appName: 'KangurApp',
  webDir: 'dist', 
  plugins: {
    FirebaseAuthentication: {
      skipNativeAuth: false,
      providers: ['password']
    }
  }
};

export default config;