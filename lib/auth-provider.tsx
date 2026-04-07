import React, { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: "user" | "admin";
}

export interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (phone: string, otp: string) => Promise<void>;
  logout: () => Promise<void>;
  selectOrganization: (parishId: number, outstationId: number) => Promise<void>;
  currentParish: { id: number; name: string } | null;
  currentOutstation: { id: number; name: string } | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentParish, setCurrentParish] = useState<{ id: number; name: string } | null>(null);
  const [currentOutstation, setCurrentOutstation] = useState<{ id: number; name: string } | null>(null);

  // Initialize auth state from storage
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const storedUser = await AsyncStorage.getItem("auth_user");
        const storedParish = await AsyncStorage.getItem("current_parish");
        const storedOutstation = await AsyncStorage.getItem("current_outstation");

        if (storedUser) {
          setUser(JSON.parse(storedUser));
        }
        if (storedParish) {
          setCurrentParish(JSON.parse(storedParish));
        }
        if (storedOutstation) {
          setCurrentOutstation(JSON.parse(storedOutstation));
        }
      } catch (error) {
        console.error("Failed to initialize auth:", error);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async (phone: string, otp: string) => {
    try {
      setIsLoading(true);
      // TODO: Call API to verify OTP and get user
      // For now, create a mock user
      const mockUser: AuthUser = {
        id: 1,
        name: "Youth Member",
        email: `user@${phone}.com`,
        phone,
        role: "user",
      };

      setUser(mockUser);
      await AsyncStorage.setItem("auth_user", JSON.stringify(mockUser));
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      setUser(null);
      setCurrentParish(null);
      setCurrentOutstation(null);
      await AsyncStorage.removeItem("auth_user");
      await AsyncStorage.removeItem("current_parish");
      await AsyncStorage.removeItem("current_outstation");
    } catch (error) {
      console.error("Failed to logout:", error);
    }
  };

  const selectOrganization = async (parishId: number, outstationId: number) => {
    try {
      // TODO: Fetch actual parish and outstation names from API
      const parish = { id: parishId, name: `Parish ${parishId}` };
      const outstation = { id: outstationId, name: `Outstation ${outstationId}` };

      setCurrentParish(parish);
      setCurrentOutstation(outstation);
      await AsyncStorage.setItem("current_parish", JSON.stringify(parish));
      await AsyncStorage.setItem("current_outstation", JSON.stringify(outstation));
    } catch (error) {
      console.error("Failed to select organization:", error);
    }
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    logout,
    selectOrganization,
    currentParish,
    currentOutstation,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
