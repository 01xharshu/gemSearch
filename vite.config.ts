import { defineConfig } from 'vite'
import tailwind from '@tailwindcss/vite'
export default defineConfig({ appType: 'mpa', base: './', plugins: [tailwind()], worker: { format: 'es' } })
