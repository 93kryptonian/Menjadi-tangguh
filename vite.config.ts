import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  // Cegah URL pengelola (edit) Google Form ikut terkirim ke browser lewat bundle publik.
  const feedback = loadEnv(mode, process.cwd(), 'VITE_').VITE_FEEDBACK_FORM_URL ?? ''
  if (/\/edit([/?#]|$)/.test(feedback)) {
    throw new Error('VITE_FEEDBACK_FORM_URL tampak seperti URL EDIT form. Gunakan URL pengisian publik (.../viewform).')
  }
  return {
    plugins: [react(), tailwindcss()],
    server: { port: 5173, open: false },
  }
})
