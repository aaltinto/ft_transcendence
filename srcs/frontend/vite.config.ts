import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

const host = `192.168.10.3`

export default defineConfig({
  plugins: [
    tailwindcss(),
  ],
  server: {
    port: 8443, // Vite'ın kendi çalışma portu
    proxy: {
      // '/auth' ile başlayan herhangi bir API isteği gelirse...
      '/auth': {
        target: `https://${host}:8443`, // ...bu isteği Nginx'in çalıştığı adrese yönlendir.
        changeOrigin: true, // Sunucuya isteğin bizden (Vite) geldiğini gizle, sanki doğrudan Nginx'ten geliyormuş gibi yap.
        secure: false,      // Nginx'in kullandığı sertifika resmi bir otoriteden alınmadığı (self-signed) için bu kurala güvenmesini sağla.
      },
      // Gelecekteki diğer servisler için de aynı mantık geçerli olacak
      '/user': {
        target: `https://${host}:8443`,
        changeOrigin: true,
        secure: false,
      },
       '/game': {
        target: `https://${host}:8443`,
        changeOrigin: true,
        secure: false,
      },
       '/image': {
        target: `https://${host}:8443`,
        changeOrigin: true,
        secure: false,
      },
      '/chat-api': {
        target: `https://${host}:8443`,
        changeOrigin: true,
        secure: false,
      }
    }
  }
})