import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLazyQuery } from '@animaapp/playground-react-sdk';
import type { AuthUser } from '@/types/auth';

type AuthContextType = {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  hasPermission: (featureId: string) => boolean;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  // SDK Hooks for querying data
  const { query: queryEmployees } = useLazyQuery('Employee');
  const { query: queryDivisions } = useLazyQuery('Division');
  const { query: queryBranches } = useLazyQuery('Branch');

  useEffect(() => {
    // Check if user is already logged in
    const storedUser = localStorage.getItem('authUser');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setIsLoading(false);
  }, []);

  const login = async (username: string, password: string) => {
    setIsLoading(true);
    try {
      // 1. Find employee by username
      const employees = await queryEmployees({
        where: { username: { eq: username } }
      });

      if (!employees || employees.length === 0) {
        throw new Error('Username tidak ditemukan');
      }

      const employee = employees[0];

      // 2. Verify password (RESTORED)
      // Note: In a real production app, use bcrypt hashing. 
      // Here we compare plain text as requested for the "standard app" requirement.
      if (employee.password !== password) {
        throw new Error('Password salah');
      }

      if (!employee.isActive) {
        throw new Error('Akun ini telah dinonaktifkan');
      }

      // 3. Fetch Division and Branch details
      let divisionName = 'Unknown';
      let branchName = 'Unknown';
      let allowedFeatures: string[] = [];

      if (employee.divisionId) {
        try {
          const division = await queryDivisions(employee.divisionId);
          if (division) {
            divisionName = division.name;
            // Parse features JSON string to array
            try {
              allowedFeatures = JSON.parse(division.features || '[]');
            } catch (e) {
              console.error('Error parsing division features', e);
              allowedFeatures = [];
            }
          }
        } catch (e) {
          console.error('Failed to fetch division', e);
        }
      }

      if (employee.branchId) {
        try {
          const branch = await queryBranches(employee.branchId);
          if (branch) branchName = branch.name;
        } catch (e) {
          console.error('Failed to fetch branch', e);
        }
      }

      // 4. Create session
      const authUser: AuthUser = {
        id: employee.id,
        fullName: employee.fullName,
        username: employee.username,
        divisionId: employee.divisionId,
        divisionName,
        branchId: employee.branchId,
        branchName,
        role: divisionName.toLowerCase(),
        features: allowedFeatures,
      };

      setUser(authUser);
      localStorage.setItem('authUser', JSON.stringify(authUser));
      navigate('/');
      
    } catch (error: any) {
      console.error('Login error:', error);
      throw new Error(error.message || 'Login gagal');
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('authUser');
    navigate('/login');
  };

  const hasPermission = (featureId: string): boolean => {
    if (!user) return false;
    
    // Owner always has access
    if (user.username === 'yanri' || user.divisionName === 'Owner') return true;
    
    // Check if featureId exists in user's allowed features
    return user.features.includes(featureId);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        logout,
        hasPermission,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
