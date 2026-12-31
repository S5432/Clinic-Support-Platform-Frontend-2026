import { describe, expect, it } from "vitest";
import {
  getActiveWorkspace,
  getUserWorkspaces,
  WORKSPACES,
} from "./workspaces.js";

describe("role-aware workspace navigation", () => {
  it("maps super administrators to the admin workspace", () => {
    expect(getUserWorkspaces({ roles: ["super_admin"] })).toEqual(["admin"]);
  });
  it("offers a workspace for every assigned role", () => {
    expect(
      getUserWorkspaces({ roles: ["patient", "doctor", "staff"] }),
    ).toEqual(["patient", "staff", "doctor"]);
  });
  it("uses the requested workspace path when it is assigned", () => {
    expect(
      getActiveWorkspace("/doctor/appointments", {
        roles: ["patient", "doctor"],
      }),
    ).toBe("doctor");
  });
  it("defines the roadmap navigation groups", () => {
    expect(WORKSPACES.patient.items.map((item) => item.to)).toEqual([
      "/app",
      "/app/book",
      "/app/appointments",
      "/app/support",
      "/app/help",
      "/app/notifications",
      "/account",
    ]);
    expect(WORKSPACES.admin.items).toHaveLength(9);
  });
});
