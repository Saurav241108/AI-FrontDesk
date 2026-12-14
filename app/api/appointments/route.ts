
import { NextResponse, connection } from "next/server";
import { createClient } from "../../../utils/supabase/server";

export async function GET() {
  await connection();

  try {
    const supabase = await createClient();

    // 1. Verify the logged-in user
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

    // 2. Find businesses owned by this user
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
      return NextResponse.json({ appointments: [] });
    }

    // 3. Fetch appointments for those businesses only
    const { data: appointments, error: appointmentError } = await supabase
      .from("appointments")
      .select(
        "id, business_id, service_id, staff_id, customer_name, customer_phone, customer_email, starts_at, ends_at, status, source, notes, custom_fields, created_at"
      )
      .in("business_id", businessIds)
      .order("starts_at", { ascending: true });

    if (appointmentError) {
      console.error("Appointment fetch error:", appointmentError);

      return NextResponse.json(
        { error: "Failed to fetch appointments." },
        { status: 500 }
      );
    }

    // 4. Return appointments
    return NextResponse.json({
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
