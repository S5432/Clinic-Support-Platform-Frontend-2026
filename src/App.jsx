import { lazy } from "react";
import { Route, Routes } from "react-router-dom";
import Aurora from "./components/layout/Aurora.jsx";
import AuthLayout from "./components/layout/AuthLayout.jsx";
import AppLayout from "./components/layout/AppLayout.jsx";
import {
  GuestOnly,
  RequireAdmin,
  RequireAuth,
  RequireWorkspaceRole,
} from "./auth/guards.jsx";
import ForbiddenPage from "./pages/ForbiddenPage.jsx";
import WorkspaceHomePage from "./design-system/layout/WorkspaceHomePage.jsx";
import WorkspaceSectionPage from "./design-system/layout/WorkspaceSectionPage.jsx";
import ComponentGallery from "./design-system/pages/ComponentGallery.jsx";

const LoginPage = lazy(() => import("./features/auth/pages/LoginPage.jsx"));
const RegisterPage = lazy(
  () => import("./features/auth/pages/RegisterPage.jsx"),
);
const ForgotPasswordPage = lazy(
  () => import("./features/auth/pages/ForgotPasswordPage.jsx"),
);
const ResetPasswordPage = lazy(
  () => import("./features/auth/pages/ResetPasswordPage.jsx"),
);
const CheckEmailPage = lazy(
  () => import("./features/auth/pages/CheckEmailPage.jsx"),
);
const VerifyEmailPage = lazy(
  () => import("./features/auth/pages/VerifyEmailPage.jsx"),
);
const MfaPage = lazy(() => import("./features/auth/pages/MfaPage.jsx"));
const AcceptInvitationPage = lazy(
  () => import("./features/auth/pages/AcceptInvitationPage.jsx"),
);
const DashboardPage = lazy(
  () => import("./features/dashboard/DashboardPage.jsx"),
);
const BookingPage = lazy(
  () => import("./features/booking/pages/BookingPage.jsx"),
);
const AppointmentsPage = lazy(
  () => import("./features/appointments/pages/AppointmentsPage.jsx"),
);
const AppointmentDetailPage = lazy(
  () => import("./features/appointments/pages/AppointmentDetailPage.jsx"),
);
const NotificationsPage = lazy(
  () => import("./features/notifications/pages/NotificationsPage.jsx"),
);
const NotificationPreferencesPage = lazy(
  () =>
    import("./features/notifications/pages/NotificationPreferencesPage.jsx"),
);
const SupportPage = lazy(
  () => import("./features/support/pages/SupportPage.jsx"),
);
const ProfilePage = lazy(
  () => import("./features/account/pages/ProfilePage.jsx"),
);
const SecurityPage = lazy(
  () => import("./features/account/pages/SecurityPage.jsx"),
);
const UsersPage = lazy(() => import("./features/admin/pages/UsersPage.jsx"));
const UserDetailPage = lazy(
  () => import("./features/admin/pages/UserDetailPage.jsx"),
);
const NotFoundPage = lazy(() => import("./pages/NotFoundPage.jsx"));

export default function App() {
  return (
    <>
      <Aurora />
      <Routes>
        {import.meta.env.DEV && (
          <Route path="/dev/components" element={<ComponentGallery />} />
        )}
        <Route element={<GuestOnly />}>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          </Route>
        </Route>
        <Route element={<AuthLayout />}>
          <Route path="/check-email" element={<CheckEmailPage />} />
          <Route path="/resend-verification" element={<CheckEmailPage />} />
          <Route path="/verify-email" element={<VerifyEmailPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/mfa" element={<MfaPage />} />
          <Route path="/accept-invitation" element={<AcceptInvitationPage />} />
        </Route>
        <Route element={<RequireAuth />}>
          <Route element={<AppLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="account" element={<ProfilePage />} />
            <Route path="account/security" element={<SecurityPage />} />
            <Route
              path="app"
              element={<RequireWorkspaceRole workspace="patient" />}
            >
              <Route index element={<DashboardPage workspace="patient" />} />
              <Route path="book" element={<BookingPage />} />
              <Route
                path="dashboard"
                element={<DashboardPage workspace="patient" />}
              />
              <Route path="appointments" element={<AppointmentsPage />} />
              <Route
                path="appointments/:id"
                element={<AppointmentDetailPage />}
              />
              <Route path="support" element={<SupportPage />} />
              <Route path="help" element={<WorkspaceSectionPage />} />
              <Route path="notifications" element={<NotificationsPage />} />
              <Route
                path="profile/notifications"
                element={<NotificationPreferencesPage />}
              />
            </Route>
            <Route
              path="staff"
              element={<RequireWorkspaceRole workspace="staff" />}
            >
              <Route index element={<WorkspaceHomePage workspace="staff" />} />
              <Route path="appointments" element={<WorkspaceSectionPage />} />
              <Route path="requests" element={<WorkspaceSectionPage />} />
              <Route path="escalations" element={<WorkspaceSectionPage />} />
              <Route path="leads" element={<WorkspaceSectionPage />} />
              <Route path="knowledge" element={<WorkspaceSectionPage />} />
            </Route>
            <Route
              path="doctor"
              element={<RequireWorkspaceRole workspace="doctor" />}
            >
              <Route index element={<WorkspaceHomePage workspace="doctor" />} />
              <Route path="appointments" element={<WorkspaceSectionPage />} />
              <Route path="escalations" element={<WorkspaceSectionPage />} />
              <Route path="leads" element={<WorkspaceSectionPage />} />
              <Route path="knowledge" element={<WorkspaceSectionPage />} />
            </Route>
            <Route
              path="admin"
              element={<RequireWorkspaceRole workspace="admin" />}
            >
              <Route index element={<WorkspaceHomePage workspace="admin" />} />
              <Route path="clinic" element={<WorkspaceSectionPage />} />
              <Route path="services" element={<WorkspaceSectionPage />} />
              <Route path="schedules" element={<WorkspaceSectionPage />} />
              <Route path="users" element={<RequireAdmin />}>
                <Route index element={<UsersPage />} />
                <Route path=":id" element={<UserDetailPage />} />
              </Route>
              <Route path="roles" element={<WorkspaceSectionPage />} />
              <Route path="knowledge" element={<WorkspaceSectionPage />} />
              <Route path="privacy" element={<WorkspaceSectionPage />} />
              <Route path="launch" element={<WorkspaceSectionPage />} />
            </Route>
          </Route>
        </Route>
        <Route path="/403" element={<ForbiddenPage />} />
        <Route path="/404" element={<NotFoundPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
