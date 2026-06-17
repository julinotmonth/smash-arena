import { Toaster } from 'react-hot-toast'

export default function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      gutter={12}
      toastOptions={{
        duration: 4000,
        style: {
          background: '#111827',
          color: '#F0F6FF',
          border: '1px solid rgba(255, 255, 255, 0.06)',
          borderRadius: '12px',
          fontSize: '14px',
          fontFamily: "'Plus Jakarta Sans', sans-serif",
        },
        success: {
          iconTheme: { primary: '#00C853', secondary: '#111827' },
          style: { border: '1px solid rgba(0, 200, 83, 0.3)' },
        },
        error: {
          iconTheme: { primary: '#FF3D57', secondary: '#111827' },
          style: { border: '1px solid rgba(255, 61, 87, 0.3)' },
        },
      }}
    />
  )
}
