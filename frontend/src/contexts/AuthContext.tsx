
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";

import type { ReactNode } from "react";


// =========================
// Types
// =========================

export type UserRole = "customer" | "admin";

export interface User {
  id: number;
  email: string;
  name: string;
  role: UserRole;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: string | null;

  isAuthenticated: boolean;
  isAdmin: boolean;
  isCustomer: boolean;

  login: (
    email: string,
    password: string
  ) => Promise<User>;

  adminLogin: (
    email: string,
    password: string
  ) => Promise<User>;

  register: (
    name: string,
    email: string,
    password: string
  ) => Promise<User>;

  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}


// =========================
// Context
// =========================

const AuthContext = createContext<
  AuthContextType | undefined
>(undefined);


// =========================
// API Helper
// =========================

async function authRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const headers = new Headers(options.headers);

  if (options.body) {
    headers.set(
      "Content-Type",
      "application/json"
    );
  }

  const response = await fetch(endpoint, {
    ...options,
    headers,
    credentials: "include",
  });

  const data = await response
    .json()
    .catch(() => null);

  if (!response.ok) {
    throw new Error(
      typeof data?.detail === "string"
        ? data.detail
        : `Request failed (${response.status})`
    );
  }

  return data as T;
}


// =========================
// Auth Provider
// =========================

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [user, setUser] = useState<User | null>(
    null
  );

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<
    string | null
  >(null);


  // Restore existing session
  const refreshUser = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/auth/me", {
        credentials: "include",
      });

      if (response.status === 401) {
        setUser(null);
        return;
      }

      if (!response.ok) {
        throw new Error(
          "Could not verify your session"
        );
      }

      const data: User = await response.json();

      setUser(data);

    } catch (err) {
      setUser(null);

      setError(
        err instanceof Error
          ? err.message
          : "Authentication error"
      );

    } finally {
      setLoading(false);
    }
  }, []);


  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);


  // Shared authentication logic
  async function authenticate(
    endpoint: string,
    body: object
  ): Promise<User> {
    setError(null);

    try {
      const data = await authRequest<User>(
        endpoint,
        {
          method: "POST",
          body: JSON.stringify(body),
        }
      );

      setUser(data);
      return data;

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Authentication failed"
      );

      throw err;
    }
  }


  // Customer login
  function login(
    email: string,
    password: string
  ) {
    return authenticate("/auth/login", {
      email,
      password,
    });
  }


  // Administrator login
  function adminLogin(
    email: string,
    password: string
  ) {
    return authenticate("/auth/admin/login", {
      email,
      password,
    });
  }


  // Customer registration
  function register(
    name: string,
    email: string,
    password: string
  ) {
    return authenticate("/auth/register", {
      name,
      email,
      password,
    });
  }


  // Logout
  async function logout() {
    setError(null);

    try {
      await authRequest("/auth/logout", {
        method: "POST",
      });

      setUser(null);

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Logout failed"
      );

      throw err;
    }
  }


  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,

        isAuthenticated: user !== null,
        isAdmin: user?.role === "admin",
        isCustomer: user?.role === "customer",

        login,
        adminLogin,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}


// =========================
// Custom Hook
// =========================

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used within AuthProvider"
    );
  }

  return context;
}
