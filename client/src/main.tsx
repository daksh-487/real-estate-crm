import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Toaster } from 'react-hot-toast'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 3000,
        style: {
          background: '#ffffff',
          color: '#344767',
          border: '1px solid #e5e7eb',
          borderRadius: '10px',
          fontSize: '13px',
          boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
        },
        success: {
          iconTheme: { primary: '#43A047', secondary: '#fff' },
        },
        error: {
          iconTheme: { primary: '#E53935', secondary: '#fff' },
        },
      }}
    />
    <App />
  </StrictMode>,
)
