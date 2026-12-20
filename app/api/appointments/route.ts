
import { NextResponse, connection } from "next/server";
import { createClient } from "../../../utils/supabase/server";
import {
  validateAppointmentInput,
  type AppointmentBookingInput,
} from "../../../utils/appointments/validation";

type BusinessHours = {
  staff_id: string | null;
  day_of_week: number;
  open_time: string;
  close_time: string;
};

type LocalTime = {
  year: number;
  month: number;
  day: number;
  weekday: number;
  seconds: number;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidBookingShape(
  body: Record<string, unknown>
): body is Record<string, unknown> & AppointmentBookingInput {
  return (
    typeof body.business_id === "string" &&
    typeof body.service_id === "string" &&
    typeof body.customer_name === "string" &&
    typeof body.customer_phone === "string" &&
    typeof body.starts_at === "string" &&
    (body.staff_id === undefined ||
      body.staff_id === null ||
      typeof body.staff_id === "string") &&
    (body.customer_email === undefined ||
      body.customer_email === null ||
      typeof body.customer_email === "string") &&
    (body.notes === undefined ||
      body.notes === null ||
      typeof body.notes === "string")
  );
}

function getLocalTime(date: Date, timezone: string): LocalTime {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const get = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "";

  const weekdays: Record<string, number> = {
    Sun: 0,
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
  };

  return {
    year: Number(get("year")),
    month: Number(get("month")),
    day: Number(get("day")),
    weekday: weekdays[get("weekday")],
    seconds:
      Number(get("hour")) * 3600 +
      Number(get("minute")) * 60 +
      Number(get("second")),
  };
}

function timeToSeconds(time: string): number {
  const [hours, minutes, seconds = "0"] = time.split(":");

  return (
    Number(hours) * 3600 +
    Number(minutes) * 60 +
    Number(seconds)
  );
}

function isWithinBusinessHours(
  start: LocalTime,
  end: LocalTime,
  hours: BusinessHours[]
): boolean {
  // Appointments crossing into another local day are not supported yet.
  if (
    start.year !== end.year ||
    start.month !== end.month ||
    start.day !== end.day
  ) {
    return false;
  }

  return hours.some((item) => {
    if (item.day_of_week !== start.weekday) {
      return false;
    }

    const opening = timeToSeconds(item.open_time);
    const closing = timeToSeconds(item.close_time);

    return start.seconds >= opening && end.seconds <= closing;
  });
}


// GET: Fetch appointments belonging to the logged-in business owner.
export async function GET() {
  await connection();

  try {
    const supabase = await createClient();

    // 1. Verify the logged-in user.
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    // 2. Fetch businesses owned by this user.
    const { data: businesses, error: businessError } = await supabase
      .from("businesses")
      .select("id, name")
      .eq("owner_id", user.id);

    if (businessError) {
      console.error("Business fetch error:", businessError);

      return NextResponse.json(
        { error: "Failed to fetch businesses." },
        { status: 500 }
      );
    }

    const businessIds = businesses?.map((business) => business.id) ?? [];

    // 3. Return empty data if the user has no businesses.
    if (businessIds.length === 0) {
      return NextResponse.json({
        businesses: [],
        appointments: [],
      });
    }

    // 4. Fetch appointments with their service and staff names.
    const { data: appointments, error: appointmentError } = await supabase
      .from("appointments")
      .select(`
        id,
        business_id,
        service_id,
        staff_id,
        customer_name,
        customer_phone,
        customer_email,
        starts_at,
        ends_at,
        status,
        source,
        notes,
        custom_fields,
        created_at,
        service:services(name),
        staff:staff(name)
      `)
      .in("business_id", businessIds)
      .order("starts_at", { ascending: true });

    if (appointmentError) {
      console.error("Appointment fetch error:", appointmentError);

      return NextResponse.json(
        { error: "Failed to fetch appointments." },
        { status: 500 }
      );
    }

    // 5. Return businesses and appointments.
    return NextResponse.json({
      businesses: businesses ?? [],
      appointments: appointments ?? [],
    });

  } catch (error) {
    console.error("Unexpected appointments API error:", error);

    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}

  

// POST: Validate availability and create a new appointment.
export async function POST(request: Request) {
  await connection();

  try {
    const supabase = await createClient();

    // 1. Verify the logged-in user.
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    // 2. Read and validate request JSON.
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Request body must contain valid JSON." },
        { status: 400 }
      );
    }

    if (!isRecord(body) || !isValidBookingShape(body)) {
      return NextResponse.json(
        { error: "Invalid appointment request fields." },
        { status: 400 }
      );
    }

    const input: AppointmentBookingInput = {
      business_id: body.business_id,
      service_id: body.service_id,
      staff_id: body.staff_id ?? null,
      customer_name: body.customer_name,
      customer_phone: body.customer_phone,
      customer_email: body.customer_email ?? null,
      starts_at: body.starts_at,
      notes: body.notes ?? null,
    };

    const validationError = validateAppointmentInput(input);

    if (validationError) {
      return NextResponse.json(
        { error: validationError },
        { status: 400 }
      );
    }

    // 3. Verify business ownership.
    const { data: business, error: businessError } = await supabase
      .from("businesses")
      .select("id, timezone")
      .eq("id", input.business_id)
      .eq("owner_id", user.id)
      .maybeSingle();

    if (businessError) {
      console.error("Business verification error:", businessError);

      return NextResponse.json(
        { error: "Failed to verify business." },
        { status: 500 }
      );
    }

    if (!business) {
      return NextResponse.json(
        { error: "Business not found or access denied." },
        { status: 404 }
      );
    }

    // 4. Verify that the service is active and belongs to this business.
    const { data: service, error: serviceError } = await supabase
      .from("services")
      .select("id, duration_min")
      .eq("id", input.service_id)
      .eq("business_id", business.id)
      .eq("active", true)
      .maybeSingle();

    if (serviceError) {
      console.error("Service verification error:", serviceError);

      return NextResponse.json(
        { error: "Failed to verify service." },
        { status: 500 }
      );
    }

    if (!service) {
      return NextResponse.json(
        { error: "Active service not found for this business." },
        { status: 400 }
      );
    }

    // 5. Calculate appointment start and end timestamps.
    const startDate = new Date(input.starts_at);
    const endDate = new Date(
      startDate.getTime() + service.duration_min * 60_000
    );

    const startsAt = startDate.toISOString();
    const endsAt = endDate.toISOString();

    // 6. Convert timestamps into the business's local timezone.
    const timezone = business.timezone || "America/New_York";

    let localStart: LocalTime;
    let localEnd: LocalTime;

    try {
      localStart = getLocalTime(startDate, timezone);
      localEnd = getLocalTime(endDate, timezone);
    } catch {
      return NextResponse.json(
        { error: "The business has an invalid timezone setting." },
        { status: 500 }
      );
    }

    // 7. Fetch general and staff-specific business hours.
    const { data: allHours, error: hoursError } = await supabase
      .from("business_hours")
      .select("staff_id, day_of_week, open_time, close_time")
      .eq("business_id", business.id);

    if (hoursError) {
      console.error("Business hours fetch error:", hoursError);

      return NextResponse.json(
        { error: "Failed to fetch business hours." },
        { status: 500 }
      );
    }

    const hours = (allHours ?? []) as BusinessHours[];
    const generalHours = hours.filter(
      (item) => item.staff_id === null
    );

    // 8. Fetch active staff members.
    const { data: staffMembers, error: staffError } = await supabase
      .from("staff")
      .select("id")
      .eq("business_id", business.id)
      .eq("active", true)
      .order("created_at", { ascending: true });

    if (staffError) {
      console.error("Staff fetch error:", staffError);

      return NextResponse.json(
        { error: "Failed to fetch staff members." },
        { status: 500 }
      );
    }

    const candidates = input.staff_id
      ? (staffMembers ?? []).filter(
          (staff) => staff.id === input.staff_id
        )
      : staffMembers ?? [];

    if (candidates.length === 0) {
      return NextResponse.json(
        { error: "No active staff member is available for this request." },
        { status: 409 }
      );
    }

    // 9. Find an available staff member.
    let selectedStaffId: string | null = null;

    for (const staff of candidates) {
      const individualHours = hours.filter(
        (item) => item.staff_id === staff.id
      );

      // Individual hours override general hours when configured.
      // Otherwise, use general business hours.
      const applicableHours =
        individualHours.length > 0
          ? individualHours
          : generalHours;

      if (
        !isWithinBusinessHours(
          localStart,
          localEnd,
          applicableHours
        )
      ) {
        continue;
      }

      // Check for an existing overlapping booked appointment.
      const {
        data: conflictingAppointment,
        error: conflictError,
      } = await supabase
        .from("appointments")
        .select("id")
        .eq("business_id", business.id)
        .eq("staff_id", staff.id)
        .eq("status", "booked")
        .lt("starts_at", endsAt)
        .gt("ends_at", startsAt)
        .limit(1)
        .maybeSingle();

      if (conflictError) {
        console.error("Appointment conflict check error:", conflictError);

        return NextResponse.json(
          { error: "Failed to check appointment availability." },
          { status: 500 }
        );
      }

      if (!conflictingAppointment) {
        selectedStaffId = staff.id;
        break;
      }
    }

    if (!selectedStaffId) {
      return NextResponse.json(
        {
          error:
            "No staff member is available for the requested appointment time.",
        },
        { status: 409 }
      );
    }

    // 10. Insert the appointment.
    const { data: appointment, error: insertError } = await supabase
      .from("appointments")
      .insert({
        business_id: business.id,
        service_id: service.id,
        staff_id: selectedStaffId,
        customer_name: input.customer_name.trim(),
        customer_phone: input.customer_phone.trim(),
        customer_email: input.customer_email?.trim() || null,
        starts_at: startsAt,
        ends_at: endsAt,
        status: "booked",
        source: "phone",
        notes: input.notes?.trim() || null,
      })
      .select(
        "id, business_id, service_id, staff_id, customer_name, customer_phone, customer_email, starts_at, ends_at, status, source, notes, created_at"
      )
      .single();

    if (insertError) {
      console.error("Appointment insert error:", insertError);

      if (insertError.code === "23P01") {
        return NextResponse.json(
          { error: "This staff member has just been booked for that time." },
          { status: 409 }
        );
      }

      return NextResponse.json(
        { error: "Failed to create appointment." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        message: "Appointment booked successfully.",
        appointment,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Unexpected appointment booking error:", error);

    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}

 // PATCH: Cancel an existing appointment.
export async function PATCH(request: Request) {
  await connection();

  try {
    const supabase = await createClient();

    // 1. Verify the logged-in user.
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json(
        { error: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    // 2. Read request body.
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Request body must contain valid JSON." },
        { status: 400 }
      );
    }

    // 3. Validate appointment ID.
    if (
      !isRecord(body) ||
      typeof body.appointment_id !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
        body.appointment_id
      )
    ) {
      return NextResponse.json(
        { error: "A valid appointment ID is required." },
        { status: 400 }
      );
    }

    // 4. Fetch businesses owned by this user.
    const { data: businesses, error: businessError } = await supabase
      .from("businesses")
      .select("id")
      .eq("owner_id", user.id);

    if (businessError) {
      console.error("Business fetch error:", businessError);

      return NextResponse.json(
        { error: "Failed to fetch businesses." },
        { status: 500 }
      );
    }

    const businessIds = businesses?.map((business) => business.id) ?? [];

    if (businessIds.length === 0) {
      return NextResponse.json(
        { error: "No business found." },
        { status: 404 }
      );
    }

    // 5. Cancel only a booked appointment belonging to this owner.
    const { data: appointment, error: updateError } = await supabase
      .from("appointments")
      .update({ status: "cancelled" })
      .eq("id", body.appointment_id)
      .in("business_id", businessIds)
      .eq("status", "booked")
      .select("id, status")
      .maybeSingle();

    if (updateError) {
      console.error("Appointment cancellation error:", updateError);

      return NextResponse.json(
        { error: "Failed to cancel appointment." },
        { status: 500 }
      );
    }

    if (!appointment) {
      return NextResponse.json(
        { error: "Appointment not found or cannot be cancelled." },
        { status: 404 }
      );
    }

    // 6. Return success.
    return NextResponse.json({
      message: "Appointment cancelled successfully.",
      appointment,
    });

  } catch (error) {
    console.error("Unexpected appointment cancellation error:", error);

    return NextResponse.json(
      { error: "Internal server error." },
      { status: 500 }
    );
  }
}
