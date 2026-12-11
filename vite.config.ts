import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' — 빌드 결과를 어느 경로에 올려도 동작하도록 상대 경로로 출력 (GitHub Pages: /dentium_Online/)
// 코드에서 public 파일은 'assets/...' 상대 경로로 참조합니다(단일 페이지 · 라우팅 없음).
export default defineConfig({
  base: './',
  plugins: [react()],
  server: { host: true, port: 5173 },
});
