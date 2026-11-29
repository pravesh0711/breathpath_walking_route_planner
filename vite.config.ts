import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { breathPathApiPlugin } from './server/apiPlugin';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), breathPathApiPlugin()],
  server: {
    port: 3000,
    host: true, // Listen on all local IPs so user can test from laptop or phone
  },
  preview: {
    port: 3000,
    host: true,
  },
});
