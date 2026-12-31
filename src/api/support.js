import { http } from "./http.js";

export const listMySupportCases = (signal) =>
  http.get("/escalations/mine", { signal });
export const createSupportCase = ({
  category,
  subject,
  message,
  priority = "normal",
  appointmentId,
}) =>
  http.post("/ai/tools/execute", {
    tool_name: "escalate_to_human",
    arguments: {
      category,
      subject: subject.trim(),
      message: message.trim(),
      priority,
      ...(appointmentId ? { appointment_id: appointmentId } : {}),
    },
  });
