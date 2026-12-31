export function validateSupportForm(form) {
  const errors = {};
  if (!form.category) errors.category = "required";
  const subjectLength = form.subject.trim().length;
  if (subjectLength < 4 || subjectLength > 160) errors.subject = "subject";
  const messageLength = form.message.trim().length;
  if (messageLength < 10 || messageLength > 2000) errors.message = "message";
  const appointmentId = form.appointment_id.trim();
  if (
    appointmentId &&
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
      appointmentId,
    )
  )
    errors.appointment_id = "appointment_id";
  return errors;
}
