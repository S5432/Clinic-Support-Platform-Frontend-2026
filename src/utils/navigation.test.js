import { test } from "vitest";
import assert from "node:assert/strict";
import { pageItems, safeNext } from "./navigation.js";
import { parseUtc } from "./format.js";
import { fieldErrors } from "../api/errors.js";
import { ApiError } from "../api/client.js";
import {
  passwordStrength,
  validateEmail,
  validateNewPassword,
} from "./validators.js";

test("safeNext only allows same-site relative paths", () => {
  assert.equal(safeNext("/admin/users?page=2"), "/admin/users?page=2");
  assert.equal(safeNext("//evil.com"), "/");
  assert.equal(safeNext("https://evil.com"), "/");
  assert.equal(safeNext("/\\evil.com"), "/");
  assert.equal(safeNext("/login"), "/");
  assert.equal(safeNext("/reset-password?token=x"), "/");
  assert.equal(safeNext(null), "/");
  assert.equal(safeNext("/a\nb"), "/");
});

test("pageItems condenses long ranges", () => {
  assert.deepEqual(pageItems(1, 5), [1, 2, 3, 4, 5]);
  assert.deepEqual(pageItems(1, 20), [1, 2, "gap-end", 20]);
  assert.deepEqual(pageItems(10, 20), [
    1,
    "gap-start",
    9,
    10,
    11,
    "gap-end",
    20,
  ]);
  assert.deepEqual(pageItems(20, 20), [1, "gap-start", 19, 20]);
});

test("parseUtc treats zone-less timestamps as UTC", () => {
  assert.equal(
    parseUtc("2026-11-20T09:15:00.123456").toISOString(),
    "2026-11-20T09:15:00.123Z",
  );
  assert.equal(
    parseUtc("2026-11-20T09:15:00Z").toISOString(),
    "2026-11-20T09:15:00.000Z",
  );
  assert.equal(
    parseUtc("2026-11-20T14:45:00+05:30").toISOString(),
    "2026-11-20T09:15:00.000Z",
  );
  assert.equal(parseUtc("nonsense"), null);
});

test("fieldErrors maps validation details to field names", () => {
  const err = new ApiError({
    status: 422,
    code: "VALIDATION_ERROR",
    details: [
      {
        location: ["body", "new_password"],
        message: "String should have at least 8 characters",
        type: "string_too_short",
      },
      {
        location: ["body", "email"],
        message: "value is not a valid email address",
        type: "value_error",
      },
    ],
  });
  assert.deepEqual(fieldErrors(err), {
    new_password: "String should have at least 8 characters",
    email: "Enter a valid email address.",
  });
  assert.deepEqual(fieldErrors(new Error("x")), {});
});

test("validators", () => {
  assert.equal(validateEmail(" a@b.co "), "");
  assert.notEqual(validateEmail("nope"), "");
  assert.notEqual(validateNewPassword("short"), "");
  assert.equal(validateNewPassword("long-enough-1"), "");
  assert.equal(passwordStrength("abc").label, "Too short");
  assert.equal(passwordStrength("Correct-Horse-Battery-9").label, "Strong");
});
