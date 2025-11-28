import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authApi, User, setToken, removeToken, getToken } from '@/lib/api';
import { toast } from 'sonner';

interface AuthContextType {
  user: User | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: {
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
    phoneNumber?: string;
  }) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setTokenState] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is already logged in
    const storedToken = getToken();
    if (storedToken) {
      setTokenState(storedToken);
      // Fetch user data
      authApi
        .getMe()
        .then((response) => {
          setUser(response.user);
        })
        .catch(() => {
          // Token might be invalid, remove it
          removeToken();
          setTokenState(null);
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const response = await authApi.login(email, password);
      setToken(response.token); // Save token to localStorage
      setUser(response.user);
      setTokenState(response.token);
      toast.success('Login successful!');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Login failed');
      throw error;
    }
  };

  const register = async (userData: {
    email: string;
    password: string;
    firstName?: string;
    lastName?: string;
    phoneNumber?: string;
  }) => {
    try {
      const response = await authApi.register(userData);
      setToken(response.token); // Save token to localStorage
      setUser(response.user);
      setTokenState(response.token);
      toast.success('Registration successful!');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Registration failed');
      throw error;
    }
  };

  const logout = () => {
    authApi.logout();
    setUser(null);
    setTokenState(null);
    toast.success('Logged out successfully');
  };

  const refreshUser = async () => {
    const storedToken = getToken();
    if (storedToken) {
      try {
        const response = await authApi.getMe();
        setUser(response.user);
      } catch (error) {
        // Token might be invalid, remove it
        removeToken();
        setUser(null);
        setTokenState(null);
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        refreshUser,
        isAuthenticated: !!user && !!token,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

