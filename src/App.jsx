import { lazy } from "react";
import { Route, Routes } from "react-router-dom";
import Aurora from "./components/layout/Aurora.jsx";
import AuthLayout from "./components/layout/AuthLayout.jsx";
import AppLayout from "./components/layout/AppLayout.jsx";
import { GuestOnly, RequireAdmin, RequireAuth } from "./auth/guards.jsx";

// Route-level code splitting: each screen is downloaded only when it is first opened.
const LoginPage = lazy(() => import("./features/auth/pages/LoginPage.jsx"));
const RegisterPage = lazy(() => import("./features/auth/pages/RegisterPage.jsx"));
const ForgotPasswordPage = lazy(() => import("./features/auth/pages/ForgotPasswordPage.jsx"));
const ResetPasswordPage = lazy(() => import("./features/auth/pages/ResetPasswordPage.jsx"));
const CheckEmailPage = lazy(() => import("./features/auth/pages/CheckEmailPage.jsx"));
const VerifyEmailPage = lazy(() => import("./features/auth/pages/VerifyEmailPage.jsx"));
const DashboardPage = lazy(() => import("./features/dashboard/DashboardPage.jsx"));
const ProfilePage = lazy(() => import("./features/account/pages/ProfilePage.jsx"));
const SecurityPage = lazy(() => import("./features/account/pages/SecurityPage.jsx"));
const UsersPage = lazy(() => import("./features/admin/pages/UsersPage.jsx"));
const UserDetailPage = lazy(() => import("./features/admin/pages/UserDetailPage.jsx"));
const NotFoundPage = lazy(() => import("./pages/NotFoundPage.jsx"));

export default function App() {
  return (
    <>
      <Aurora />
      <Routes>
        {/* Signed-out only */}
        <Route element={<GuestOnly />}>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          </Route>
        </Route>

        {/* Reachable from emailed links whether or not you are signed in */}
        <Route element={<AuthLayout />}>
          <Route path="/check-email" element={<CheckEmailPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
        </Route>

        {/* Signed-in */}
        <Route element={<RequireAuth />}>
          <Route element={<AppLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="/account" element={<ProfilePage />} />
            <Route path="/account/security" element={<SecurityPage />} />
            <Route element={<RequireAdmin />}>
              <Route path="/admin/users" element={<UsersPage />} />
              <Route path="/admin/users/:id" element={<UserDetailPage />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
