// pages/_app.js
import '../styles/globals.css'
import { CartProvider } from '../context/CartContext'
import { Toaster } from 'react-hot-toast'

export default function App({ Component, pageProps }) {
  return (
    <CartProvider>
      <Toaster position="top-right" toastOptions={{
        style: { background: '#1d4ed8', color: '#fff', borderRadius: '8px' },
        success: { style: { background: '#16a34a', color: '#fff' } },
        error: { style: { background: '#dc2626', color: '#fff' } },
      }} />

      <Component {...pageProps} />

      {/* WhatsApp Floating Button — visible on every page */}
      <a
        href="https://wa.me/910461-000000?text=Hi%20Priyam%20Boutique!%20I%20have%20a%20question."
        target="_blank"
        rel="noreferrer"
        title="Chat with us on WhatsApp"
        style={{
          position: 'fixed',
          bottom: '24px',
          right: '24px',
          zIndex: 9999,
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          background: '#25d366',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 20px rgba(37, 211, 102, 0.4)',
          transition: 'transform 0.2s ease, box-shadow 0.2s ease',
          textDecoration: 'none',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.transform = 'scale(1.12)'
          e.currentTarget.style.boxShadow = '0 6px 28px rgba(37, 211, 102, 0.55)'
        }}
        onMouseLeave={e => {
          e.currentTarget.style.transform = 'scale(1)'
          e.currentTarget.style.boxShadow = '0 4px 20px rgba(37, 211, 102, 0.4)'
        }}
      >
        {/* WhatsApp SVG icon */}
        <svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M16 3C9.373 3 4 8.373 4 15c0 2.385.668 4.61 1.828 6.51L4 29l7.698-1.8A12.94 12.94 0 0016 28c6.627 0 12-5.373 12-12S22.627 3 16 3z" fill="#fff"/>
          <path d="M21.707 18.293c-.293-.146-1.74-.858-2.01-.955-.268-.098-.463-.146-.658.147-.195.293-.756.955-.927 1.15-.171.196-.342.22-.635.073-.293-.147-1.236-.456-2.354-1.453-.87-.777-1.457-1.736-1.628-2.03-.171-.293-.018-.451.129-.597.132-.131.293-.342.44-.513.146-.17.195-.292.293-.487.097-.195.049-.366-.025-.513-.073-.146-.658-1.585-.902-2.17-.237-.57-.478-.493-.658-.502l-.56-.01c-.195 0-.512.073-.78.366-.269.293-1.025 1.001-1.025 2.44s1.05 2.83 1.196 3.025c.147.195 2.065 3.154 5.003 4.42.7.302 1.245.483 1.67.618.702.224 1.341.192 1.846.116.563-.084 1.74-.711 1.986-1.397.244-.685.244-1.272.17-1.395-.073-.122-.268-.195-.56-.342z" fill="#25d366"/>
        </svg>
      </a>
    </CartProvider>
  )
}