/**
 * Capacitor configuration for wrapping this app for the Google Play Store.
 *
 * Steps (run once, after `npm run build`):
 *   npm i -D @capacitor/cli && npm i @capacitor/core @capacitor/android
 *   npx cap add android
 *   npx cap sync android
 *   npx cap open android
 */
const config = {
  appId: 'com.envelopebudget.app',
  appName: 'Envelope Budget',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
    backgroundColor: '#FFFFFF',
  },
};

export default config;
