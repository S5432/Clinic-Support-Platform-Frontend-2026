import { describe, expect, it } from "vitest";
import {
  getNotificationItems,
  getUnreadCount,
  notificationMessage,
  notificationTitle,
} from "./notificationUtils.js";

describe("notification helpers", () => {
  it("reads notification items from the API envelope", () => {
    expect(getNotificationItems({ items: [{ id: "1" }] })).toEqual([
      { id: "1" },
    ]);
    expect(getNotificationItems([{ id: "2" }])).toEqual([{ id: "2" }]);
    expect(getNotificationItems({})).toEqual([]);
  });

  it("normalizes unread counts safely", () => {
    expect(getUnreadCount({ unread_count: 4 })).toBe(4);
    expect(getUnreadCount({ count: "2" })).toBe(2);
    expect(getUnreadCount({ unread_count: -2 })).toBe(0);
    expect(getUnreadCount(null)).toBe(0);
  });

  it("uses backend subject and body fields", () => {
    expect(notificationTitle({ subject: "Appointment update" })).toBe(
      "Appointment update",
    );
    expect(notificationMessage({ body: "Your visit changed." })).toBe(
      "Your visit changed.",
    );
  });
});
