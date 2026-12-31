import { expect, test, type Page } from "@playwright/test";
const user = {
  id: "p3-patient",
  email: "patient@example.test",
  full_name: "Test Patient",
  roles: ["patient"],
  is_active: true,
  is_verified: true,
  preferred_language: "en",
  timezone: "Asia/Kolkata",
  marketing_opt_in: false,
  mfa_enabled: false,
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
};
const tokens = {
  access_token: "p3-access-token",
  refresh_token: "p3-refresh-token",
  token_type: "bearer",
  expires_in: 900,
};
async function auth(page: Page) {
  await page.addInitScript(() =>
    sessionStorage.setItem("sv.refresh", "p3-existing-refresh"),
  );
  await page.route("**/api/v1/auth/refresh", (r) =>
    r.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(tokens),
    }),
  );
  await page.route("**/api/v1/users/me", (r) =>
    r.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(user),
    }),
  );
}
const service = "11111111-1111-4111-8111-111111111111",
  location = "22222222-2222-4222-8222-222222222222",
  doctor = "33333333-3333-4333-8333-333333333333";
const catalog = [
  {
    service: {
      id: service,
      name: "General consultation",
      description: "",
      duration_minutes: 30,
    },
    translation: {
      language: "en",
      name: "General consultation",
      description: "Meet with a primary care doctor",
    },
    location_ids: [location],
    eligible_doctor_ids: [doctor],
    locations: [
      {
        id: location,
        name: "Central Clinic",
        address_line1: "1 Main St",
        address_line2: null,
        city: "Indore",
        region: "MP",
        postal_code: "452001",
        country_code: "IN",
        timezone: "Asia/Kolkata",
      },
    ],
    doctors: [
      {
        user_id: doctor,
        full_name: "Dr Example",
        professional_title: "MD",
        specialty: "General medicine",
        spoken_languages: ["en"],
        location_ids: [location],
      },
    ],
  },
];
const slot = {
  starts_at: "2027-01-05T04:30:00Z",
  ends_at: "2027-01-05T05:00:00Z",
  local_starts_at: "2027-01-05T10:00:00+05:30",
  local_ends_at: "2027-01-05T10:30:00+05:30",
  timezone: "Asia/Kolkata",
  doctor_user_id: doctor,
  resource_requirements: [],
};

test("patient can complete the service-to-booking flow with an idempotent hold and booking", async ({
  page,
}) => {
  await auth(page);
  let holdBody: any = null,
    bookingBody: any = null,
    holdKey = "",
    bookingKey = "";
  await page.route("**/api/v1/clinic/catalog/appointment-catalog**", (r) =>
    r.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(catalog),
    }),
  );
  await page.route("**/api/v1/clinic/scheduling/availability**", (r) =>
    r.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        service_id: service,
        location_id: location,
        timezone: "Asia/Kolkata",
        slot_interval_minutes: 15,
        slots: [slot],
      }),
    }),
  );
  await page.route("**/api/v1/appointments/holds", async (r) => {
    holdBody = r.request().postDataJSON();
    holdKey = r.request().headers()["idempotency-key"];
    await r.fulfill({
      status: 201,
      contentType: "application/json",
      body: JSON.stringify({
        id: "hold-123",
        patient_user_id: user.id,
        service_id: service,
        location_id: location,
        doctor_user_id: doctor,
        starts_at: slot.starts_at,
        ends_at: slot.ends_at,
        timezone: "Asia/Kolkata",
        status: "held",
        approval_mode: "automatic",
        hold_expires_at: "2027-01-05T04:35:00Z",
        cancellation_reason: null,
        cancellation_notice_minutes: 0,
        self_service_cancellation_allowed: true,
        late_cancellation_request_allowed: true,
        reschedule_notice_minutes: 0,
        self_service_rescheduling_allowed: true,
        late_reschedule_request_allowed: true,
        created_at: slot.starts_at,
        updated_at: slot.starts_at,
      }),
    });
  });
  await page.route("**/api/v1/appointments", async (r) => {
    if (r.request().method() === "POST") {
      bookingBody = r.request().postDataJSON();
      bookingKey = r.request().headers()["idempotency-key"];
      await r.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({
          id: "appt-123",
          patient_user_id: user.id,
          service_id: service,
          location_id: location,
          doctor_user_id: doctor,
          starts_at: slot.starts_at,
          ends_at: slot.ends_at,
          timezone: "Asia/Kolkata",
          status: "confirmed",
          approval_mode: "automatic",
          hold_expires_at: null,
          cancellation_reason: null,
          cancellation_notice_minutes: 0,
          self_service_cancellation_allowed: true,
          late_cancellation_request_allowed: true,
          reschedule_notice_minutes: 0,
          self_service_rescheduling_allowed: true,
          late_reschedule_request_allowed: true,
          created_at: slot.starts_at,
          updated_at: slot.starts_at,
          service_name: "General consultation",
          location_name: "Central Clinic",
          doctor_name: "Dr Example",
        }),
      });
    } else await r.continue();
  });
  await page.route("**/api/v1/dashboard/me", (r) =>
    r.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        scope: "patient",
        metrics: { appointments: { total: 0, upcoming: 0, by_status: {} } },
      }),
    }),
  );
  await page.goto("/app/book");
  await page.getByRole("button", { name: /General consultation/ }).click();
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByLabel("Clinic location").selectOption(location);
  await page.getByLabel("Doctor").selectOption(doctor);
  await page.getByRole("button", { name: "Continue" }).click();
  await page.getByRole("button", { name: /10:00/ }).click();
  await page.getByRole("button", { name: "Reserve this time" }).click();
  await expect(
    page.getByRole("heading", { name: "Review your appointment" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Confirm booking" }).click();
  await expect(
    page.getByRole("heading", { name: "Your appointment is confirmed" }),
  ).toBeVisible();
  expect(holdBody).toMatchObject({
    service_id: service,
    location_id: location,
    doctor_user_id: doctor,
    starts_at: slot.starts_at,
  });
  expect(bookingBody).toMatchObject({
    service_id: service,
    location_id: location,
    doctor_user_id: doctor,
    hold_id: "hold-123",
  });
  expect(holdKey.length).toBeGreaterThanOrEqual(8);
  expect(bookingKey.length).toBeGreaterThanOrEqual(8);
});

test("patient dashboard reads the scoped dashboard metrics from the backend", async ({
  page,
}) => {
  await auth(page);
  let dashboardUrl = "";
  await page.route("**/api/v1/dashboard/me", async (route) => {
    dashboardUrl = route.request().url();
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        scope: "patient",
        metrics: {
          appointments: {
            total: 4,
            upcoming: 2,
            by_status: { confirmed: 2, completed: 2 },
          },
          leads: { total: 0, by_status: {} },
          escalations: { total: 0, open: 0, by_status: {} },
        },
      }),
    });
  });
  await page.goto("/app/dashboard");
  await expect(page.getByText("Total appointments")).toBeVisible();
  await expect(page.getByText("Upcoming visits")).toBeVisible();
  await expect(
    page.locator(".stat__value").filter({ hasText: "4" }),
  ).toBeVisible();
  await expect(
    page.locator(".stat__value").filter({ hasText: "2" }),
  ).toBeVisible();
  expect(dashboardUrl).toContain("/api/v1/dashboard/me");
});
