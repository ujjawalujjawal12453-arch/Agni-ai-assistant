import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.mindmint.puzzleclub',
  appName: 'Mindmint Puzzle Club',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
