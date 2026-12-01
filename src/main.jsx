import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import App from './App';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';

// Festive fallback for any site photo (/img/*) that is missing or fails to load,
// so the layout never shows a broken-image icon.
const FALLBACK = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice">' +
  '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3d1a22"/><stop offset="1" stop-color="#1f3d2f"/></linearGradient></defs>' +
  '<rect width="800" height="600" fill="url(#g)"/>' +
  '<g fill="#e3cfa6" opacity=".55">' +
  Array.from({ length: 26 }, (_, i) => `<circle cx="${(i * 97) % 800}" cy="${(i * 61) % 600}" r="${1.5 + (i % 3)}"/>`).join('') +
  '</g><polygon points="400,170 440,250 360,250" fill="#e3cfa6" opacity=".35"/>' +
  '<polygon points="400,215 460,320 340,320" fill="#e3cfa6" opacity=".28"/>' +
  '<polygon points="400,280 480,400 320,400" fill="#e3cfa6" opacity=".22"/></svg>',
)}`;
window.addEventListener('error', (e) => {
  const el = e.target;
  if (el && el.tagName === 'IMG' && el.getAttribute('src')?.startsWith('/img/') && el.dataset.fb !== '1') {
    el.dataset.fb = '1';
    el.src = FALLBACK;
  }
}, true);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <CartProvider>
            <App />
          </CartProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  </StrictMode>
);
