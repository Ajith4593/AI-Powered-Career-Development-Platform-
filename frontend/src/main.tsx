import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#1E232D',
            color: '#F7F1EB',
            borderRadius: '0.75rem',
            padding: '12px 16px',
            fontSize: '14px',
            fontFamily: 'Inter, sans-serif',
          },
          success: {
            iconTheme: {
              primary: '#269B72',
              secondary: '#F7F1EB',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#F7F1EB',
            },
          },
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
)
