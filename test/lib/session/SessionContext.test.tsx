// @vitest-environment jsdom
import type { ReactNode } from "react";
import {
  SessionProvider,
  useSession,
  useSessionId,
  useSessionToken,
} from "@/lib/session/SessionContext";
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const localStorageMock = (() => {
  const store: Record<string, string> = {};
  return {
    getItem: vi.fn((key: string) => store[key] ?? null),
    setItem: vi.fn((key: string, value: string) => {
      store[key] = value;
    }),
    removeItem: vi.fn((key: string) => {
      delete store[key];
    }),
    clear: vi.fn(() => {
      Object.keys(store).forEach(k => delete store[k]);
    }),
  };
})();

Object.defineProperty(globalThis, "localStorage", {
  value: localStorageMock,
  writable: true,
});

function wrapper({ children }: { children: ReactNode }) {
  return <SessionProvider>{children}</SessionProvider>;
}

describe("useSessionId", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorageMock.clear();
  });

  it("should generate and persist session ID in localStorage", async () => {
    const { result } = renderHook(() => useSessionId(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current).toMatch(uuidRegex);
    expect(localStorageMock.setItem).toHaveBeenCalled();
  });

  it("should reuse session ID from localStorage", async () => {
    const existingId = "a1b2c3d4-e5f6-7890-abcd-ef1234567890";
    (localStorageMock.getItem as ReturnType<typeof vi.fn>).mockImplementation((key: string) => {
      if (key === "localepack_session_id") return existingId;
      return null;
    });

    const { result } = renderHook(() => useSessionId(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current).toBe(existingId);
  });

  it("should return valid UUID format", async () => {
    const { result } = renderHook(() => useSessionId(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current).toMatch(uuidRegex);
  });
});

describe("useSessionToken", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorageMock.clear();
  });

  it("should store session token", async () => {
    const { result } = renderHook(() => useSession(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    act(() => {
      result.current.setSessionToken("token-xyz");
    });

    expect(result.current.sessionToken).toBe("token-xyz");
  });

  it("should retrieve stored session token", async () => {
    const { result } = renderHook(() => useSession(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    act(() => {
      result.current.setSessionToken("stored-token");
    });

    expect(result.current.sessionToken).toBe("stored-token");
  });

  it("should return null when no token stored", async () => {
    const { result } = renderHook(() => useSessionToken(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current).toBeNull();
  });
});

describe("useSession clearSession", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorageMock.clear();
  });

  it("should clear session ID and generate a new one", async () => {
    const { result } = renderHook(() => useSession(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    const firstId = result.current.sessionId;
    act(() => {
      result.current.clearSession();
    });

    expect(result.current.sessionId).toMatch(uuidRegex);
    expect(result.current.sessionId).not.toBe(firstId);
  });

  it("should clear associated token", async () => {
    const { result } = renderHook(() => useSession(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    act(() => {
      result.current.setSessionToken("token");
    });
    act(() => {
      result.current.clearSession();
    });

    expect(result.current.sessionToken).toBeNull();
  });
});

describe("initializeSession", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorageMock.clear();
  });

  it("should accept a valid session ID", async () => {
    const { result } = renderHook(() => useSession(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    const validId = "a1b2c3d4-e5f6-7890-abcd-ef1234567890";
    act(() => {
      result.current.initializeSession(validId);
    });

    expect(result.current.sessionId).toBe(validId);
    expect(localStorageMock.setItem).toHaveBeenCalledWith("localepack_session_id", validId);
  });

  it("should generate a new ID when invalid session ID is provided", async () => {
    const { result } = renderHook(() => useSession(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    act(() => {
      result.current.initializeSession("not-a-uuid");
    });

    expect(result.current.sessionId).toMatch(uuidRegex);
    expect(result.current.sessionId).not.toBe("not-a-uuid");
  });

  it("should generate a new ID when no argument is provided", async () => {
    const { result } = renderHook(() => useSession(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    const firstId = result.current.sessionId;
    act(() => {
      result.current.initializeSession();
    });

    expect(result.current.sessionId).toMatch(uuidRegex);
    expect(result.current.sessionId).not.toBe(firstId);
  });
});

describe("isValidSessionId", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorageMock.clear();
  });

  it("should return true for valid UUID", async () => {
    const { result } = renderHook(() => useSession(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.isValidSessionId("a1b2c3d4-e5f6-7890-abcd-ef1234567890")).toBe(true);
  });

  it("should return false for invalid string", async () => {
    const { result } = renderHook(() => useSession(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.isValidSessionId("not-valid")).toBe(false);
  });
});

describe("setSessionToken edge cases", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorageMock.clear();
  });

  it("should remove token from localStorage when set to null", async () => {
    const { result } = renderHook(() => useSession(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    act(() => {
      result.current.setSessionToken("token-abc");
    });

    act(() => {
      result.current.setSessionToken(null);
    });

    expect(result.current.sessionToken).toBeNull();
    expect(localStorageMock.removeItem).toHaveBeenCalledWith("localepack_session_token");
  });
});

describe("provider", () => {
  it("should throw when hooks used outside provider", () => {
    expect(() => renderHook(() => useSession())).toThrow(
      "useSession must be used within a SessionProvider",
    );
  });

  it("should render children", async () => {
    const { result } = renderHook(() => useSession(), { wrapper });

    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current.sessionId).toBeDefined();
  });
});
