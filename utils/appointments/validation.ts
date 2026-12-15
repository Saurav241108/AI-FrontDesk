
export type AppointmentBookingInput = {
  business_id: string;
  service_id: string;
  staff_id?: string | null;
  customer_name: string;
  customer_phone: string;
  customer_email?: string | null;
  starts_at: string;
  notes?: string | null;
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function validateAppointmentInput(
  input: AppointmentBookingInput
): string | null {
  if (!UUID_REGEX.test(input.business_id)) {
    return "A valid business ID is required.";
  }

  if (!UUID_REGEX.test(input.service_id)) {
    return "A valid service ID is required.";
  }

  if (
    input.staff_id &&
    !UUID_REGEX.test(input.staff_id)
  ) {
    return "Invalid staff ID.";
  }

  if (!input.customer_name?.trim()) {
    return "Customer name is required.";
  }

  if (input.customer_name.trim().length > 100) {
    return "Customer name is too long.";
  }

  if (!input.customer_phone?.trim()) {
    return "Customer phone is required.";
  }

  if (input.customer_phone.trim().length > 30) {
    return "Customer phone is too long.";
  }

  if (
    input.customer_email &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.customer_email.trim())
  ) {
    return "Invalid customer email.";
  }

  const startTime = Date.parse(input.starts_at);

  if (!input.starts_at || Number.isNaN(startTime)) {
    return "A valid appointment start time is required.";
  }

  if (startTime <= Date.now()) {
    return "Appointment must be in the future.";
  }

  if (input.notes && input.notes.length > 2000) {
    return "Notes cannot exceed 2000 characters.";
  }

  return null;
}
