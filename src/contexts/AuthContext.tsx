import React, { useState, useEffect, type ReactNode } from 'react';
import { AuthContext, type User, type AuthContextType } from './AuthContextTypes';

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check authentication status on app load
    const checkAuth = async () => {
      try {
        const response = await fetch('http://localhost:3000/api/auth', {
          credentials: 'include', // Include cookies
        });
        
        // Check if response is HTML (404 error page)
        const contentType = response.headers.get('content-type');
        if (!contentType || !contentType.includes('application/json')) {
          console.log('API server not available, using localStorage fallback');
          // Fallback to localStorage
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
        } else {
          // If auth check fails, try to load from localStorage as fallback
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
        // Fallback to localStorage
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
      console.log('Attempting login for username:', username);
      
      // Use the proper login endpoint
      const response = await fetch('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Include cookies for JWT token
        body: JSON.stringify({ username, password }),
      });
      
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        console.error('API server not available - received HTML response');
        setIsLoading(false);
        return false;
      }
      
      const data = await response.json();
      console.log('Login API response:', data);
      
      if (response.ok && data?.data) {
        // Convert API user to our User interface
        const user: User = {
          id: data.data.id,
          username: data.data.username,
          email: `${data.data.username}@example.com`,
          createdAt: new Date().toISOString(),
          postsCount: 0, // Not available in login response
          commentsCount: 0, // Not available in login response
          likesReceived: 0 // Not available in login response
        };
        
        console.log('Login successful, setting user:', user);
        setUser(user);
        localStorage.setItem('user', JSON.stringify(user));
        setIsLoading(false);
        return true;
      } else {
        console.log('Login failed:', data.message || 'Invalid credentials');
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
      console.log('Attempting registration for username:', username);
      
      // Validate password confirmation
      if (password !== confirmPassword) {
        console.log('Registration failed: passwords do not match');
        setIsLoading(false);
        return false;
      }
      
      // Use the proper register endpoint
      const response = await fetch('http://localhost:3000/api/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username, password }),
      });
      
      // Check if response is HTML (404 error page)
      const contentType = response.headers.get('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        console.error('API server not available - received HTML response');
        setIsLoading(false);
        return false;
      }
      
      const data = await response.json();
      console.log('Register API response:', data);
      
      if (response.ok && data?.data) {
        console.log('Registration successful');
        setIsLoading(false);
        return true;
      } else {
        console.log('Registration failed:', data.message || 'Registration failed');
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
      // Call logout endpoint to clear server-side session
      await fetch('http://localhost:3000/api/auth/logout', {
        method: 'POST',
        credentials: 'include', // Include cookies
      });
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Always clear local state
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

