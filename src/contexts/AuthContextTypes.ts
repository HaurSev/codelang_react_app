import { createContext } from 'react';

export interface User {
  id: string;
  username: string;
  email?: string;
  createdAt: string;
  postsCount: number;
  commentsCount: number;
  likesReceived: number;
}

export interface AuthContextType {
  user: User | null;
  login: (username: string, password: string) => Promise<boolean>;
  register: (username: string, password: string, confirmPassword: string) => Promise<boolean>;
  logout: () => Promise<void>;
  isLoading: boolean;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);
