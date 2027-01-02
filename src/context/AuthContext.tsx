/**
 * @file Context autentikasi global dengan auto-rehydration sesi awal dan subscription real-time.
 * @layer Context
 */

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";

import {
  getCurrentSession,
  signInWithEmail,
  signOutUser,
  signUpWithEmail,
  subscribeAuthState,
} from "@/services/authService";
import type {
  AuthActionResult,
  AuthContextValue,
  AuthCredentials,
  AuthSession,
  SignUpPayload,
} from "@/types";

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Provider autentikasi global yang mengelola sesi, rehidrasi startup, dan aksi auth.
 *
 * @param props - Komponen anak yang menerima state autentikasi.
 * @returns Elemen Context Provider autentikasi.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;

    getCurrentSession()
      .then((initialSession) => {
        if (!isMounted) return;
        setSession(initialSession);
      })
      .catch((error) => {
        console.error("[AuthContext.rehydrate]", error);
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    const unsubscribe = subscribeAuthState((_event, nextSession) => {
      if (!isMounted) return;
      setSession(nextSession);
      setIsLoading(false);
    });

    return () => {
      isMounted = false;
      unsubscribe();
    };
  }, []);

  const signIn = useCallback(
    async (credentials: AuthCredentials): Promise<AuthActionResult> => {
      return signInWithEmail(credentials);
    },
    [],
  );

  const signUp = useCallback(
    async (payload: SignUpPayload): Promise<AuthActionResult> => {
      return signUpWithEmail(payload);
    },
    [],
  );

  const signOut = useCallback(async (): Promise<AuthActionResult> => {
    return signOutUser();
  }, []);

  const user = session?.user ?? null;

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      session,
      isLoading,
      signIn,
      signUp,
      signOut,
    }),
    [user, session, isLoading, signIn, signUp, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Hook untuk mengakses status sesi dan aksi autentikasi global.
 *
 * @returns Objek status dan aksi autentikasi (`AuthContextValue`).
 * @throws Error bila dipanggil di luar `AuthProvider`.
 */
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth harus dipakai di dalam AuthProvider");
  }
  return ctx;
}
