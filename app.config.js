const appJson = require("./app.json");

/**
 * Konfigurasi dinamis Expo yang mewarisi `app.json` dan menyuntikkan path file
 * `GOOGLE_SERVICES_JSON` dari EAS Environment Variables saat cloud build.
 */
module.exports = ({ config }) => ({
  ...appJson.expo,
  ...config,
  android: {
    ...appJson.expo.android,
    ...config.android,
    googleServicesFile:
      process.env.GOOGLE_SERVICES_JSON ?? appJson.expo.android.googleServicesFile,
  },
});
