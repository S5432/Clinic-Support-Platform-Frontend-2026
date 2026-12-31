import { expect, test, type Page } from "@playwright/test";

const appointmentId = "9b13f3f8-4a7b-4f20-8c66-4d1bda2d1234";
const appointment = {
  id: appointmentId,
  patient_user_id: "e2e-patient",
  service_id: "service-1",
  location_id: "location-1",
  doctor_user_id: "doctor-1",
  starts_at: "2027-02-10T10:00:00Z",
  ends_at: "2027-02-10T10:30:00Z",
  timezone: "Asia/Kolkata",
  status: "confirmed",
  approval_mode: "automatic",
  hold_expires_at: null,
  cancellation_reason: null,
  cancellation_notice_minutes: 1440,
  self_service_cancellation_allowed: true,
  late_cancellation_request_allowed: true,
  reschedule_notice_minutes: 1440,
  self_service_rescheduling_allowed: true,
  late_reschedule_request_allowed: true,
  created_at: "2026-12-30T10:00:00Z",
  updated_at: "2026-12-30T10:00:00Z",
  doctor_name: "Dr. Sample",
  location_name: "Central Clinic",
  service_name: "General consultation",
};
async function signIn(page: Page) {
  await page.addInitScript(() =>
    sessionStorage.setItem("sv.refresh", "phase3-p2-refresh"),
  );
  await page.route("**/api/v1/auth/refresh", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        access_token: "phase3-p2-access",
        refresh_token: "phase3-p2-next",
        token_type: "bearer",
        expires_in: 900,
      }),
    }),
  );
  await page.route("**/api/v1/users/me", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        id: "e2e-patient",
        email: "patient@example.test",
        full_name: "Sample Patient",
        roles: ["patient"],
        is_verified: true,
        created_at: "2026-01-01T00:00:00Z",
      }),
    }),
  );
}

test("patient can switch upcoming and past appointment views and open details", async ({
  page,
}) => {
  await signIn(page);
  await page.route("**/api/v1/appointments?**", (route) => {
    const url = new URL(route.request().url());
    const isPast = url.searchParams.has("starts_before");
    return route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        items: [{ ...appointment, status: isPast ? "completed" : "confirmed" }],
        total: 1,
        page: 1,
        page_size: 20,
        pages: 1,
      }),
    });
  });
  await page.route(`**/api/v1/appointments/${appointmentId}`, (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(appointment),
    }),
  );
  await page.route(`**/api/v1/appointments/${appointmentId}/history`, (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify([
        {
          id: "history-1",
          appointment_id: appointmentId,
          actor_id: null,
          from_status: "pending_approval",
          to_status: "confirmed",
          note: "Approved",
          correlation_id: null,
          created_at: "2026-12-30T10:00:00Z",
        },
      ]),
    }),
  );
  await page.route(
    `**/api/v1/appointments/${appointmentId}/reschedule-history`,
    (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: "[]",
      }),
  );
  await page.route(
    `**/api/v1/appointments/${appointmentId}/cancellation-eligibility`,
    (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          appointment_id: appointmentId,
          status: "confirmed",
          cancellation_deadline: "2027-02-09T10:00:00Z",
          evaluated_at: "2026-12-31T00:00:00Z",
          self_service_cancellation_allowed: true,
          can_cancel_now: true,
          can_request_late_cancellation: false,
          requires_staff_action: false,
          policy_notice_minutes: 1440,
        }),
      }),
  );
  await page.route(
    `**/api/v1/appointments/${appointmentId}/reschedule-eligibility`,
    (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          appointment_id: appointmentId,
          status: "confirmed",
          reschedule_deadline: "2027-02-09T10:00:00Z",
          evaluated_at: "2026-12-31T00:00:00Z",
          policy_notice_minutes: 1440,
          self_service_rescheduling_allowed: true,
          can_reschedule_now: true,
          can_request_late_reschedule: false,
          requires_staff_action: false,
        }),
      }),
  );
  await page.goto("/app/appointments");
  await expect(
    page.getByRole("heading", { name: "My appointments" }),
  ).toBeVisible();
  await expect(page.getByText("General consultation")).toBeVisible();
  await page.getByRole("button", { name: "Past" }).click();
  // await expect(page.getByText("Completed")).toBeVisible();
  await expect(page.getByText("Completed", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Upcoming" }).click();
  await page.getByRole("link", { name: "View details" }).click();
  await expect(
    page.getByRole("heading", { name: "Appointment details" }),
  ).toBeVisible();
  await expect(page.getByText("Appointment history")).toBeVisible();
  await expect(page.getByText("Approved")).toBeVisible();
});

test("patient cancellation is shown only after eligibility and posts server-authoritative cancellation", async ({
  page,
}) => {
  let cancelled = false;
  await signIn(page);
  await page.route(`**/api/v1/appointments/${appointmentId}`, (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        ...appointment,
        status: cancelled ? "cancelled" : "confirmed",
      }),
    }),
  );
  await page.route(`**/api/v1/appointments/${appointmentId}/history`, (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "[]" }),
  );
  await page.route(
    `**/api/v1/appointments/${appointmentId}/reschedule-history`,
    (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: "[]",
      }),
  );
  await page.route(
    `**/api/v1/appointments/${appointmentId}/cancellation-eligibility`,
    (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          appointment_id: appointmentId,
          status: "confirmed",
          cancellation_deadline: "2027-02-09T10:00:00Z",
          evaluated_at: "2026-12-31T00:00:00Z",
          self_service_cancellation_allowed: true,
          can_cancel_now: true,
          can_request_late_cancellation: false,
          requires_staff_action: false,
          policy_notice_minutes: 1440,
        }),
      }),
  );
  await page.route(
    `**/api/v1/appointments/${appointmentId}/reschedule-eligibility`,
    (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          appointment_id: appointmentId,
          status: "confirmed",
          reschedule_deadline: "2027-02-09T10:00:00Z",
          evaluated_at: "2026-12-31T00:00:00Z",
          policy_notice_minutes: 1440,
          self_service_rescheduling_allowed: false,
          can_reschedule_now: false,
          can_request_late_reschedule: false,
          requires_staff_action: true,
        }),
      }),
  );
  await page.route(
    `**/api/v1/appointments/${appointmentId}/cancel`,
    async (route) => {
      cancelled = true;
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ ...appointment, status: "cancelled" }),
      });
    },
  );
  await page.goto(`/app/appointments/${appointmentId}`);
  await page.getByRole("button", { name: "Cancel appointment" }).click();
  await page.getByRole("button", { name: "Confirm cancellation" }).click();
  await expect(page.getByText("Your appointment was cancelled.")).toBeVisible();
});

test("late cancellation request leaves the appointment unchanged and tells the patient staff review is pending", async ({
  page,
}) => {
  let requestBody: Record<string, unknown> | null = null;
  await signIn(page);
  await page.route(`**/api/v1/appointments/${appointmentId}`, (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(appointment),
    }),
  );
  await page.route(`**/api/v1/appointments/${appointmentId}/history`, (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "[]" }),
  );
  await page.route(
    `**/api/v1/appointments/${appointmentId}/reschedule-history`,
    (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: "[]",
      }),
  );
  await page.route(
    `**/api/v1/appointments/${appointmentId}/cancellation-eligibility`,
    (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          appointment_id: appointmentId,
          status: "confirmed",
          cancellation_deadline: "2026-12-30T10:00:00Z",
          evaluated_at: "2026-12-31T00:00:00Z",
          self_service_cancellation_allowed: true,
          can_cancel_now: false,
          can_request_late_cancellation: true,
          requires_staff_action: true,
          policy_notice_minutes: 1440,
          reason: "A clinic staff member must review your request.",
        }),
      }),
  );
  await page.route(
    `**/api/v1/appointments/${appointmentId}/reschedule-eligibility`,
    (route) =>
      route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          appointment_id: appointmentId,
          status: "confirmed",
          reschedule_deadline: "2026-12-30T10:00:00Z",
          evaluated_at: "2026-12-31T00:00:00Z",
          policy_notice_minutes: 1440,
          self_service_rescheduling_allowed: true,
          can_reschedule_now: false,
          can_request_late_reschedule: false,
          requires_staff_action: true,
        }),
      }),
  );
  await page.route(
    `**/api/v1/appointments/${appointmentId}/cancellation-requests`,
    async (route) => {
      requestBody = route.request().postDataJSON();
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({
          id: "request-1",
          appointment_id: appointmentId,
          requested_by_id: "e2e-patient",
          reason: requestBody.reason,
          status: "pending",
          reviewed_by_id: null,
          review_note: null,
          reviewed_at: null,
          created_at: "2026-12-31T00:00:00Z",
        }),
      });
    },
  );
  await page.goto(`/app/appointments/${appointmentId}`);
  await page.getByRole("button", { name: "Request late cancellation" }).click();
  await page
    .getByLabel("Reason (optional for direct cancellation)")
    .fill("Unexpected travel disruption");
  await page.getByRole("button", { name: "Send request" }).click();
  await expect(page.getByText(/waiting for staff review/i)).toBeVisible();
  expect(requestBody).toEqual({ reason: "Unexpected travel disruption" });
  await expect(page.getByText("Confirmed")).toBeVisible();
});
