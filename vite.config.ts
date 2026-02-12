import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  // Cargar variables de entorno desde .env
  const env = loadEnv(mode, process.cwd(), '');

  // Buscar la API key en múltiples fuentes
  const apiKey = env.VITE_GEMINI_API_KEY || env.GEMINI_API_KEY || '';

  // Log de diagnóstico (solo en desarrollo)
  if (mode === 'development') {
    console.log('🔧 Vite Config - Modo:', mode);
    console.log('🔑 API Key detectada:', apiKey ? '✅ SI (longitud: ' + apiKey.length + ')' : '❌ NO');
    if (!apiKey) {
      console.warn('⚠️  ADVERTENCIA: No se encontró VITE_GEMINI_API_KEY en el archivo .env');
      console.warn('   Crea un archivo .env con: VITE_GEMINI_API_KEY=tu_clave_aqui');
    }
  }

  return {
    server: {
      port: 3000,
      host: '0.0.0.0',
    },
    plugins: [react()],
    define: {
      // Exponer variables al código del cliente
      'process.env.GEMINI_API_KEY': JSON.stringify(apiKey),
    },
    build: {
      chunkSizeWarningLimit: 1000,
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: ['react', 'react-dom'],
            utils: ['@google/generative-ai', '@supabase/supabase-js', 'lucide-react']
          }
        }
      }
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      }
    }
  };
});
