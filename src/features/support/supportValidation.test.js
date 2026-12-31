import { describe, expect, it } from "vitest";
import { validateSupportForm } from "./supportValidation.js";

const valid = {
  category: "appointment",
  subject: "Appointment question",
  message: "Please help me with my upcoming visit.",
  appointment_id: "",
};

describe("support form validation", () => {
  it("accepts valid support requests", () => {
    expect(validateSupportForm(valid)).toEqual({});
  });

  it("enforces backend subject and message limits", () => {
    expect(validateSupportForm({ ...valid, subject: "abc" }).subject).toBe(
      "subject",
    );
    expect(validateSupportForm({ ...valid, message: "short" }).message).toBe(
      "message",
    );
    expect(
      validateSupportForm({ ...valid, subject: "x".repeat(161) }).subject,
    ).toBe("subject");
    expect(
      validateSupportForm({ ...valid, message: "x".repeat(2001) }).message,
    ).toBe("message");
  });

  it("requires a valid UUID when an appointment is supplied", () => {
    expect(
      validateSupportForm({ ...valid, appointment_id: "not-a-uuid" })
        .appointment_id,
    ).toBe("appointment_id");
    expect(
      validateSupportForm({
        ...valid,
        appointment_id: "a1b2c3d4-e5f6-4789-8abc-1234567890ab",
      }),
    ).toEqual({});
  });
});
