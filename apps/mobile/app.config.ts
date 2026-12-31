import type { ConfigContext, ExpoConfig } from 'expo/config';

// Everything else is in app.json. The build number changes with every build, so GitHub passes it in.
export default function appConfig({ config }: ConfigContext): Partial<ExpoConfig> {
  const buildNumber = process.env.BUILD_NUMBER;
  if (!buildNumber) return config;
  if (!/^[1-9]\d*$/.test(buildNumber)) throw new Error(`BUILD_NUMBER isn't a whole number: ${buildNumber}`);

  return {
    ...config,
    ios: { ...config.ios, buildNumber },
    android: { ...config.android, versionCode: Number(buildNumber) },
  };
}
