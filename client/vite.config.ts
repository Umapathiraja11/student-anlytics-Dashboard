import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const proxyTarget =
    env.VITE_API_PROXY_TARGET?.trim() ||
    `http://127.0.0.1:${env.VITE_API_PORT?.trim() || '5000'}`;

  const apiProxy = {
    '/api': {
      target: proxyTarget,
      changeOrigin: true,
    },
  };

  return {
    // Tailwind via Vite plugin so repo-root postcss.config.mjs (Next) never processes client CSS.
    plugins: [tailwindcss(), react()],
    server: {
      port: 5173,
      proxy: apiProxy,
    },
    // `vite preview` runs in production mode; axios uses relative /api unless VITE_API_URL is set.
    preview: {
      proxy: apiProxy,
    },
  };
});
