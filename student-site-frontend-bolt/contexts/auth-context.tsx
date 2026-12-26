'use client';
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
  type ReactNode,
} from 'react';
import { usePathname } from 'next/navigation';

import {
  ApiError,
  getCurrentUser,
  login as loginApi,
  logout as logoutApi,
  type LoginRequest,
  type UserProfile,
} from '@/lib/api';
// ======================================================
// AUTHENTICATION TYPES
// ======================================================
export type AuthStatus =
  | 'loading'
  | 'authenticated'
  | 'unauthenticated'
  | 'error';
type AuthState = {
  user: UserProfile | null;
  status: AuthStatus;
  error: ApiError | null;
};
type AuthContextValue = AuthState & {
  isAuthenticated: boolean;
  isLoading: boolean;
  isAdmin: boolean;
  isAuthActionInProgress: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => Promise<void>;
  reloadUser: () => Promise<void>;
};
// ======================================================
// INITIAL STATE
// ======================================================
// Revalidate on lifecycle events after one minute, not on a polling timer.
const SESSION_MAX_AGE_MS = 60_000;
const AUTH_CHANNEL_NAME = 'jns-study-auth-events-v1';

const INITIAL_STATE: AuthState = {
  user: null,
  status: 'loading',
  error: null,
};
// ======================================================
// CONTEXT
// ======================================================
const AuthContext = createContext<AuthContextValue | undefined>(
  undefined,
);
// ======================================================
// ERROR NORMALIZATION
// ======================================================
function normalizeError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }
  return new ApiError(
    0,
    error instanceof Error
      ? error.message
      : 'An unexpected authentication error occurred.',
  );
}
// ======================================================
// AUTH PROVIDER
// ======================================================
export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const pathname = usePathname();
  const lastVerifiedAt = useRef(0);
  const [state, setState] =
    useState<AuthState>(INITIAL_STATE);
  const [
    isAuthActionInProgress,
    setIsAuthActionInProgress,
  ] = useState(false);
  // Prevent duplicate profile requests.
  const pendingProfileRequest =
    useRef<Promise<void> | null>(null);
  // Prevent stale requests from overwriting newer state.
  const requestVersion = useRef(0);
  // Prevent concurrent login/logout operations.
  const authActionInProgress = useRef(false);
  // Prevent state updates after unmount.
  const mounted = useRef(false);
  const channelRef = useRef<BroadcastChannel | null>(null);
  const remoteChangePending = useRef(false);

  // Notifications carry no credentials or identity data.
  const notifySessionChange = useCallback(() => {
    try {
      channelRef.current?.postMessage('session-changed');
    } catch {
      // Lifecycle revalidation remains available if messaging fails.
    }
  }, []);
  // ====================================================
  // LOAD CURRENT USER
  // ====================================================
  const reloadUser = useCallback((): Promise<void> => {
    if (authActionInProgress.current) {
      return Promise.resolve();
    }
    if (pendingProfileRequest.current) {
      return pendingProfileRequest.current;
    }
    const version = ++requestVersion.current;
    const canUpdateState = () =>
      mounted.current &&
      version === requestVersion.current;
    const task = (async () => {
      try {
        const user = await getCurrentUser();
        if (!canUpdateState()) {
          return;
        }
        lastVerifiedAt.current = Date.now();
        setState({
          user,
          status: 'authenticated',
          error: null,
        });
      } catch (error) {
        if (!canUpdateState()) {
          return;
        }
        const apiError = normalizeError(error);
        lastVerifiedAt.current = apiError.status === 401 ? Date.now() : 0;
        if (apiError.status === 401) {
          setState({
            user: null,
            status: 'unauthenticated',
            error: null,
          });
          return;
        }
        setState({
          user: null,
          status: 'error',
          error: apiError,
        });
      }
    })();
    const trackedTask = task.finally(() => {
      if (pendingProfileRequest.current === trackedTask) {
        pendingProfileRequest.current = null;
      }
    });
    pendingProfileRequest.current = trackedTask;
    return trackedTask;
  }, []);
  // ====================================================
  // INITIAL SESSION VERIFICATION
  // ====================================================
  useEffect(() => {
    mounted.current = true;
    void reloadUser();
    return () => {
      mounted.current = false;
    };
  }, [reloadUser]);
  // Reuse recent verification on navigation, focus and visibility changes.
  // Explicit reloadUser calls bypass the freshness window.
  const revalidateIfStale = useCallback(() => {
    if (document.visibilityState !== 'visible') return;
    if (Date.now() - lastVerifiedAt.current < SESSION_MAX_AGE_MS) return;
    void reloadUser();
  }, [reloadUser]);

  useEffect(() => {
    revalidateIfStale();
  }, [pathname, revalidateIfStale]);

  useEffect(() => {
    const recoverOnline = () => {
      if (document.visibilityState === 'visible') void reloadUser();
    };
    window.addEventListener('focus', revalidateIfStale);
    document.addEventListener('visibilitychange', revalidateIfStale);
    window.addEventListener('online', recoverOnline);
    return () => {
      window.removeEventListener('focus', revalidateIfStale);
      document.removeEventListener('visibilitychange', revalidateIfStale);
      window.removeEventListener('online', recoverOnline);
    };
  }, [reloadUser, revalidateIfStale]);

  // Revalidate against the backend rather than trusting a remote message.
  const reconcileRemoteChange = useCallback(() => {
    if (!mounted.current || authActionInProgress.current) return;
    remoteChangePending.current = false;
    ++requestVersion.current;
    pendingProfileRequest.current = null;
    lastVerifiedAt.current = 0;
    setState({ user: null, status: 'loading', error: null });
    void reloadUser();
  }, [reloadUser]);

  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return;
    let channel: BroadcastChannel;
    try {
      channel = new BroadcastChannel(AUTH_CHANNEL_NAME);
    } catch {
      return;
    }
    channelRef.current = channel;
    channel.onmessage = (event: MessageEvent<unknown>) => {
      if (event.data !== 'session-changed') return;
      remoteChangePending.current = true;
      reconcileRemoteChange();
    };
    return () => {
      channel.onmessage = null;
      channelRef.current = null;
      channel.close();
    };
  }, [reconcileRemoteChange]);

  // ====================================================
  // LOGIN
  // ====================================================
  const login = useCallback(
    async (credentials: LoginRequest): Promise<void> => {
      if (authActionInProgress.current) {
        throw new ApiError(
          409,
          'Another authentication operation is in progress.',
        );
      }
      authActionInProgress.current = true;
      setIsAuthActionInProgress(true);
      const version = ++requestVersion.current;
      pendingProfileRequest.current = null;
      let loginSucceeded = false;
      try {
        await loginApi(credentials);
        loginSucceeded = true;
        notifySessionChange();
        const user = await getCurrentUser();
        if (
          mounted.current &&
          version === requestVersion.current
        ) {
          lastVerifiedAt.current = Date.now();
          setState({
            user,
            status: 'authenticated',
            error: null,
          });
        }
      } catch (error) {
        const apiError = normalizeError(error);
        if (
          mounted.current &&
          version === requestVersion.current
        ) {
          lastVerifiedAt.current = 0;
          // Invalid credentials are not a session verification. Recover the
          // previous session after the transition, if login never succeeded.
          if (!loginSucceeded) {
            setState({ user: null, status: 'loading', error: null });
          } else {
          setState({
            user: null,
            status:
              apiError.status === 401
                ? 'unauthenticated'
                : 'error',
            error:
              apiError.status === 401
                ? null
                : apiError,
          });
          }
        }
        throw apiError;
      } finally {
        authActionInProgress.current = false;
        if (mounted.current) {
          setIsAuthActionInProgress(false);
          if (remoteChangePending.current) reconcileRemoteChange();
          else if (!loginSucceeded) void reloadUser();
        }
      }
    },
    [reloadUser, notifySessionChange, reconcileRemoteChange],
  );
  // ====================================================
  // LOGOUT
  // ====================================================
  const logout = useCallback(async (): Promise<void> => {
    if (authActionInProgress.current) {
      throw new ApiError(
        409,
        'Another authentication operation is in progress.',
      );
    }
    authActionInProgress.current = true;
    setIsAuthActionInProgress(true);
    const version = ++requestVersion.current;
    pendingProfileRequest.current = null;
    try {
      await logoutApi();
      notifySessionChange();
      if (
        mounted.current &&
        version === requestVersion.current
      ) {
        lastVerifiedAt.current = Date.now();
        setState({
          user: null,
          status: 'unauthenticated',
          error: null,
        });
      }
    } catch (error) {
      const apiError = normalizeError(error);
      if (
        mounted.current &&
        version === requestVersion.current
      ) {
        lastVerifiedAt.current = 0;
        setState({
          user: null,
          status: 'error',
          error: apiError,
        });
      }
      throw apiError;
    } finally {
      authActionInProgress.current = false;
      if (mounted.current) {
        setIsAuthActionInProgress(false);
        if (remoteChangePending.current) reconcileRemoteChange();
      }
    }
  }, [notifySessionChange, reconcileRemoteChange]);
  // ====================================================
  // DERIVED AUTHENTICATION STATE
  // ====================================================
  const value = useMemo<AuthContextValue>(() => {
    const isAuthenticated =
      state.status === 'authenticated' &&
      state.user !== null;
    return {
      ...state,
      isAuthenticated,
      isLoading: state.status === 'loading',
      isAdmin:
        isAuthenticated &&
        state.user?.role === 'ROLE_ADMIN',
      isAuthActionInProgress,
      login,
      logout,
      reloadUser,
    };
  }, [
    state,
    isAuthActionInProgress,
    login,
    logout,
    reloadUser,
  ]);
  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
// ======================================================
// CUSTOM AUTH HOOK
// ======================================================
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error(
      'useAuth must be used within an AuthProvider.',
    );
  }
  return context;
}
