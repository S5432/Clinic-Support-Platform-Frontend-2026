import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";
import { BootError, FullScreenLoader } from "../components/ui/Splash.jsx";
import ForbiddenPage from "../pages/ForbiddenPage.jsx";
import { safeNext } from "../utils/navigation.js";
import {
  getUserWorkspaces,
  WORKSPACES,
} from "../design-system/navigation/workspaces.js";

/** Signed-in users only. Others go to /login?next=<where they were headed>. */
export function RequireAuth() {
  const { status, bootError, retryBoot, signedOut } = useAuth();
  const location = useLocation();

  if (status === "loading") return <FullScreenLoader />;
  if (status === "error")
    return <BootError error={bootError} onRetry={retryBoot} />;
  if (status === "unauthenticated") {
    if (signedOut) return <Navigate to="/login" replace />; // deliberate sign-out: no "next"
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?next=${next}`} replace />;
  }
  return <Outlet />;
}

/** Admin-only screens. Display convenience only - the API enforces the role on every request. */
export function RequireAdmin() {
  const { isAdmin } = useAuth();
  return isAdmin ? <Outlet /> : <ForbiddenPage />;
}

/** Login / register / forgot-password: signed-in users are sent on to the app. */
export function GuestOnly() {
  const { status, bootError, retryBoot, isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (status === "loading") return <FullScreenLoader />;
  if (status === "error")
    return <BootError error={bootError} onRetry={retryBoot} />;
  if (isAuthenticated) {
    const requested = new URLSearchParams(location.search).get("next");
    const defaultWorkspace = getUserWorkspaces(user)[0] || "patient";
    const next = requested
      ? safeNext(requested)
      : WORKSPACES[defaultWorkspace].base;
    return <Navigate to={next} replace />;
  }
  return <Outlet />;
}

/** Workspace guard is a navigation convenience; backend permissions remain authoritative. */
export function RequireWorkspaceRole({ workspace }) {
  const { user } = useAuth();
  return getUserWorkspaces(user).includes(workspace) ? (
    <Outlet />
  ) : (
    <ForbiddenPage />
  );
}
