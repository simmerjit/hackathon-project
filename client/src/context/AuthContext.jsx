import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth, useUser } from '@clerk/clerk-react';
import { authAPI } from '../services/api';
import api from '../services/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const { user: clerkUser } = useUser();
  const isMock = import.meta.env.VITE_MOCK_MODE === 'true';
  
  const [dbUser, setDbUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Auto-set mock user if in MOCK_MODE or token is NOT live
  useEffect(() => {
    if (isMock || (isSignedIn && !import.meta.env.VITE_CLERK_PUBLISHABLE_KEY?.includes('pk_live'))) {
      setDbUser({
        _id: 'mock_scholar_id_123',
        name: 'Scholar X',
        email: 'scholar@elite.edu',
        streak: 12,
        totalPoints: 2450,
        purchasedCourses: [],
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=200&auto=format&fit=crop'
      });
      setLoading(false);
    }
  }, [isSignedIn, isMock]);

  useEffect(() => {
    if (!isMock && isSignedIn && import.meta.env.VITE_CLERK_PUBLISHABLE_KEY?.includes('pk_live')) {
      const authInterceptor = api.interceptors.request.use(async (config) => {
        const token = await getToken();
        config.headers.Authorization = `Bearer ${token}`;
        return config;
      });
      return () => api.interceptors.request.eject(authInterceptor);
    }
  }, [isSignedIn, getToken, isMock]);

  useEffect(() => {
    if (!isMock && isSignedIn && import.meta.env.VITE_CLERK_PUBLISHABLE_KEY?.includes('pk_live')) {
      const fetchDbUser = async () => {
        if (!isLoaded) return;
        try {
          const res = await authAPI.getMe();
          setDbUser(res.data);
        } catch (error) {
          setDbUser(null);
        }
        setLoading(false);
      };
      fetchDbUser();
    }
  }, [isLoaded, isSignedIn, isMock]);

  return (
    <AuthContext.Provider value={{ 
      user: dbUser, 
      clerkUser, 
      loading, 
      isLoaded, 
      isSignedIn: isMock ? true : isSignedIn, 
      updateUser: (u) => setDbUser(u) 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useDbAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useDbAuth must be used within AuthProvider');
  return context;
};
