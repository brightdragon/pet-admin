import react from '@vitejs/plugin-react'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  // 공유용 빌드는 어느 경로에서 열려도 파일을 찾도록 상대 경로를 쓰고, dist-share에 따로 만듭니다.
  // GitHub Pages 빌드는 BASE_PATH=/pet-admin/ 처럼 저장소 이름 경로를 넘겨줍니다.
  base: mode === 'share' ? './' : (process.env.BASE_PATH ?? '/'),
  build: mode === 'share' ? { outDir: 'dist-share' } : undefined,
  plugins: [react()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
}))
