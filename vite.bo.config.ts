import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// 일본법인 BO — 메인 사이트와 별개인 앱. 디자인 시스템(토큰 · 공용 컴포넌트)만 ../src 에서 가져다 씁니다.
// GitHub Pages: /dentium_Online/jp-bo/ 에 올리므로 상대 경로(base './')로 빌드합니다.
export default defineConfig({
  root: 'bo',
  base: './',
  plugins: [react()],
  build: { outDir: '../dist-bo', emptyOutDir: true },
  server: { host: true, port: 5174 },
});
