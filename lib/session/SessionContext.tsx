"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  generateSessionId,
  isValidSessionId as validateSessionId,
} from "@/lib/session/session-utils";

const SESSION_ID_KEY = "localepack_session_id";
const SESSION_TOKEN_KEY = "localepack_session_token";

export interface SessionState {
  sessionId: string;
  sessionToken: string | null;
  isInitialized: boolean;
}

export interface SessionContextValue extends SessionState {
  initializeSession: (sessionId?: string) => string;
  setSessionToken: (token: string | null) => void;
  clearSession: () => void;
  isValidSessionId: (id: string) => boolean;
}

const SessionContext = createContext<SessionContextValue | null>(null);

/**
 * Get or create session ID from localStorage (client-side only)
 */
function getOrCreateSessionId(): string {
  if (typeof window === "undefined") {
    return generateSessionId();
  }

  const stored = localStorage.getItem(SESSION_ID_KEY);
  if (stored && validateSessionId(stored)) {
    return stored;
  }

  const newId = generateSessionId();
  localStorage.setItem(SESSION_ID_KEY, newId);
  return newId;
}

/**
 * Get session token from localStorage (client-side only)
 */
function getSessionToken(): string | null {
  if (typeof window === "undefined") {
    return null;
  }
  return localStorage.getItem(SESSION_TOKEN_KEY);
}

interface SessionProviderProps {
  children: React.ReactNode;
}

export function SessionProvider({ children }: SessionProviderProps) {
  const [state, setState] = useState<SessionState>({
    sessionId: "",
    sessionToken: null,
    isInitialized: false,
  });

  // Initialize session from localStorage on mount
  useEffect(() => {
    if (state.isInitialized) return;

    const sessionId = getOrCreateSessionId();
    const sessionToken = getSessionToken();

    setState({
      sessionId,
      sessionToken,
      isInitialized: true,
    });
  }, [state.isInitialized]);

  /**
   * Initialize or reinitialize session with optional specific ID
   * Returns the session ID being used
   */
  const initializeSession = useCallback((sessionId?: string): string => {
    let id: string;

    if (sessionId) {
      // Validate provided session ID
      if (!validateSessionId(sessionId)) {
        console.warn("Invalid session ID provided, generating new one");
        id = generateSessionId();
      } else {
        id = sessionId;
      }
    } else {
      id = generateSessionId();
    }

    if (typeof window !== "undefined") {
      localStorage.setItem(SESSION_ID_KEY, id);
    }

    setState(prev => ({
      ...prev,
      sessionId: id,
    }));

    return id;
  }, []);

  /**
   * Store or clear the session JWT token
   */
  const setSessionToken = useCallback((token: string | null) => {
    if (typeof window !== "undefined") {
      if (token) {
        localStorage.setItem(SESSION_TOKEN_KEY, token);
      } else {
        localStorage.removeItem(SESSION_TOKEN_KEY);
      }
    }

    setState(prev => ({
      ...prev,
      sessionToken: token,
    }));
  }, []);

  /**
   * Clear the session completely (ID and token)
   */
  const clearSession = useCallback(() => {
    if (typeof window !== "undefined") {
      localStorage.removeItem(SESSION_ID_KEY);
      localStorage.removeItem(SESSION_TOKEN_KEY);
    }

    // Generate new session ID immediately
    const newId = generateSessionId();
    if (typeof window !== "undefined") {
      localStorage.setItem(SESSION_ID_KEY, newId);
    }

    setState({
      sessionId: newId,
      sessionToken: null,
      isInitialized: true,
    });
  }, []);

  /**
   * Validate if a string is a valid UUID
   */
  const isValidSessionId = useCallback((id: string): boolean => {
    return validateSessionId(id);
  }, []);

  const value = useMemo<SessionContextValue>(
    () => ({
      ...state,
      initializeSession,
      setSessionToken,
      clearSession,
      isValidSessionId,
    }),
    [state, initializeSession, setSessionToken, clearSession, isValidSessionId],
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

/**
 * Hook to access session context
 * Throws if used outside SessionProvider
 */
export function useSession(): SessionContextValue {
  const context = useContext(SessionContext);
  if (!context) {
    throw new Error("useSession must be used within a SessionProvider");
  }
  return context;
}

/**
 * Hook to get just the session ID (convenience wrapper)
 */
export function useSessionId(): string {
  const { sessionId } = useSession();
  return sessionId;
}

/**
 * Hook to get the session token for API calls
 */
export function useSessionToken(): string | null {
  const { sessionToken } = useSession();
  return sessionToken;
}
