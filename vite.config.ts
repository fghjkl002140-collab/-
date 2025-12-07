import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  server: {
    host: '0.0.0.0', // すべてのネットワークインターフェースでリッスン（スマホアクセス用）
    port: 5173,
    strictPort: false, // ポートが使用中の場合は別のポートを自動選択
    hmr: {
      clientPort: 5173, // HMRクライアントのポート
    },
  },
});
