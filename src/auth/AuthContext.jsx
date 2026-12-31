import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import { http } from "../api/http.js";
import * as authApi from "../api/auth.js";

const AuthContext = createContext(null);

const SIGNED_OUT = {
  status: "unauthenticated",
  user: null,
  bootError: null,
  sessionExpired: false,
  signedOut: true,
};

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [state, setState] = useState({
    status: "loading",
    user: null,
    bootError: null,
    sessionExpired: false,
    signedOut: false,
  });
  const [mfaChallenge, setMfaChallenge] = useState(null);

  const boot = useCallback(async () => {
    setState((s) => ({ ...s, status: "loading", bootError: null }));
    try {
      const user = await authApi.restoreSession();
      setState({
        status: user ? "authenticated" : "unauthenticated",
        user,
        bootError: null,
        sessionExpired: false,
        signedOut: false,
      });
    } catch (err) {
      setState({
        status: "error",
        user: null,
        bootError: err,
        sessionExpired: false,
        signedOut: false,
      });
    }
  }, []);

  useEffect(() => {
    boot();
  }, [boot]);

  // The API client calls this when a refresh is rejected (expired / replayed / revoked refresh token).
  useEffect(() => {
    http.setSessionExpiredHandler(() => {
      queryClient.clear();
      setState({
        status: "unauthenticated",
        user: null,
        bootError: null,
        sessionExpired: true,
        signedOut: false,
      });
    });
    return () => http.setSessionExpiredHandler(null);
  }, [queryClient]);

  const login = useCallback(async (email, password) => {
    const result = await authApi.login(email, password);
    if (result.mfaRequired) {
      setMfaChallenge(result.challenge);
      return { mfaRequired: true };
    }
    setMfaChallenge(null);
    setState({
      status: "authenticated",
      user: result.user,
      bootError: null,
      sessionExpired: false,
      signedOut: false,
    });
    return { mfaRequired: false, user: result.user };
  }, []);

  const verifyMfa = useCallback(
    async (code) => {
      if (!mfaChallenge?.mfa_token)
        throw new Error("Your sign-in challenge has expired. Start again.");
      const user = await authApi.verifyMfa(mfaChallenge.mfa_token, code);
      setMfaChallenge(null);
      setState({
        status: "authenticated",
        user,
        bootError: null,
        sessionExpired: false,
        signedOut: false,
      });
      return user;
    },
    [mfaChallenge],
  );

  const resendMfa = useCallback(async () => {
    if (!mfaChallenge?.mfa_token)
      throw new Error("Your sign-in challenge has expired. Start again.");
    const challenge = await authApi.resendMfa(mfaChallenge.mfa_token);
    setMfaChallenge(challenge);
    return challenge;
  }, [mfaChallenge]);

  const clearMfaChallenge = useCallback(() => setMfaChallenge(null), []);

  const signOut = useCallback(async () => {
    setMfaChallenge(null);
    await authApi.logout(); // never throws; local tokens are always cleared
    queryClient.clear();
    setState(SIGNED_OUT);
  }, [queryClient]);

  const signOutEverywhere = useCallback(async () => {
    setMfaChallenge(null);
    await authApi.logoutAll(); // throws on failure so the UI can tell the user it did not happen
    queryClient.clear();
    setState(SIGNED_OUT);
  }, [queryClient]);

  const setUser = useCallback((user) => setState((s) => ({ ...s, user })), []);

  const value = useMemo(
    () => ({
      status: state.status,
      user: state.user,
      isAuthenticated: state.status === "authenticated",
      isAdmin: Boolean(
        state.user?.is_admin ||
        state.user?.roles?.some((role) =>
          ["admin", "super_admin"].includes(
            String(
              typeof role === "string"
                ? role
                : (role?.name ??
                    role?.code ??
                    role?.role_name ??
                    role?.role ??
                    ""),
            ).toLowerCase(),
          ),
        ),
      ), // display only - the server enforces permissions
      bootError: state.bootError,
      sessionExpired: state.sessionExpired,
      signedOut: state.signedOut,
      mfaChallenge,
      retryBoot: boot,
      login,
      verifyMfa,
      resendMfa,
      clearMfaChallenge,
      signOut,
      signOutEverywhere,
      setUser,
    }),
    [
      state,
      boot,
      login,
      verifyMfa,
      resendMfa,
      clearMfaChallenge,
      mfaChallenge,
      signOut,
      signOutEverywhere,
      setUser,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
