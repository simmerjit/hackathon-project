import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ClerkProvider } from '@clerk/clerk-react'
import { AuthProvider } from './context/AuthContext'
import './index.css'
import App from './App.jsx'

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY
const isMock = import.meta.env.VITE_MOCK_MODE === 'true';

const RootApp = () => (
  <AuthProvider>
    <App />
  </AuthProvider>
);

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {!isMock && PUBLISHABLE_KEY && !PUBLISHABLE_KEY.includes('bogus') ? (
      <ClerkProvider publishableKey={PUBLISHABLE_KEY}>
        <RootApp />
      </ClerkProvider>
    ) : (
      <RootApp />
    )}
  </StrictMode>,
)
