"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export interface User {
  id: string;
  nom: string;
  email: string;
  role: string;
  avatar?: string;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, nom?: string) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    // Vérifier si un utilisateur est déjà sauvegardé dans localStorage
    const savedUser = localStorage.getItem("resasalle_user");
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        console.error("Erreur de lecture de l'utilisateur", e);
      }
    }
  }, []);

  const login = (email: string, nom?: string) => {
    const newUser: User = {
      id: "1",
      nom: nom || (email.split("@")[0].charAt(0).toUpperCase() + email.split("@")[0].slice(1)),
      email,
      role: "Administrateur",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    };
    setUser(newUser);
    localStorage.setItem("resasalle_user", JSON.stringify(newUser));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("resasalle_user");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth doit être utilisé au sein d'un AuthProvider");
  }
  return context;
}
