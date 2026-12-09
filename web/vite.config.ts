import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// En production le site est servi sur https://<user>.github.io/IOT_project/
export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/IOT_project/' : '/',
  plugins: [react()],
  server: { port: 5173, strictPort: true },
}));
