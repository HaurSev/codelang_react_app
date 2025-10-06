import React, { useState, useEffect, type ReactNode } from 'react';
import { AuthContext, type User, type AuthContextType } from './AuthContextTypes';
import { API_ENDPOINTS } from '../constants';

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch(`http://localhost:3000/api${API_ENDPOINTS.AUTH}`, {
          credentials: 'include',
        });
        
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
          const savedUser = localStorage.getItem('user');
          if (savedUser) {
            try {
              setUser(JSON.parse(savedUser));
            } catch {
              localStorage.removeItem('user');
            }
          }
          setIsLoading(false);
          return;
        }
        
        if (response.ok) {
          const data = await response.json();
          if (data?.data) {
            const user: User = {
              id: data.data.id,
              username: data.data.username,
              email: `${data.data.username}@example.com`,
              createdAt: new Date().toISOString(),
              postsCount: 0,
              commentsCount: 0,
              likesReceived: 0
            };
            setUser(user);
            localStorage.setItem('user', JSON.stringify(user));
          }
        } else if (response.status === 401) {
          localStorage.removeItem('user');
          setUser(null);
        } else {
          const savedUser = localStorage.getItem('user');
          if (savedUser) {
            try {
              setUser(JSON.parse(savedUser));
            } catch {
              localStorage.removeItem('user');
            }
          }
        }
      } catch (error) {
        console.error('Auth check error:', error);
        const savedUser = localStorage.getItem('user');
        if (savedUser) {
          try {
            setUser(JSON.parse(savedUser));
          } catch {
            localStorage.removeItem('user');
          }
        }
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();
  }, []);

  const login = async (username: string, password: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      
      const response = await fetch(`http://localhost:3000/api${API_ENDPOINTS.LOGIN}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({ username, password }),
      });
      
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        console.error('API server not available - received HTML response');
        setIsLoading(false);
        return false;
      }
      
      const data = await response.json();
      
      if (response.ok && data?.data) {
        const user: User = {
          id: data.data.id,
          username: data.data.username,
          email: `${data.data.username}@example.com`,
          createdAt: new Date().toISOString(),
          postsCount: 0,
          commentsCount: 0,
          likesReceived: 0
        };
        
        setUser(user);
        localStorage.setItem('user', JSON.stringify(user));
        setIsLoading(false);
        return true;
      } else {
        setIsLoading(false);
        return false;
      }
    } catch (error) {
      console.error('Login error:', error);
      setIsLoading(false);
      return false;
    }
  };

  const register = async (username: string, password: string, confirmPassword: string): Promise<boolean> => {
    setIsLoading(true);
    try {
      
      if (password !== confirmPassword) {
        setIsLoading(false);
        return false;
      }
      
      const response = await fetch(`http://localhost:3000/api${API_ENDPOINTS.REGISTER}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });
      
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        console.error('API server not available - received HTML response');
        setIsLoading(false);
        return false;
      }
      
      const data = await response.json();
      
      if (response.ok && data?.data) {
        setIsLoading(false);
        return true;
      } else {
        setIsLoading(false);
        return false;
      }
    } catch (error) {
      console.error('Registration error:', error);
      setIsLoading(false);
      return false;
    }
  };

  const logout = async () => {
    try {
      await fetch('http://localhost:3000/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setUser(null);
      localStorage.removeItem('user');
    }
  };

  const value: AuthContextType = {
    user,
    login,
    register,
    logout,
    isLoading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

