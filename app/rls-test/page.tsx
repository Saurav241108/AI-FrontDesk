
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";

type Business = {
  id: string;
  name: string;
  owner_id: string;
};

type Service = {
  id: string;
  business_id: string;
  name: string;
  duration_min: number;
  price: number | null;
};

type Staff = {
  id: string;
  business_id: string;
  name: string;
  role: string | null;
  active: boolean;
};

type BusinessHour = {
  id: string;
  business_id: string;
  staff_id: string | null;
  day_of_week: number;
  open_time: string;
  close_time: string;
};
type Appointment = {
  id: string;
  business_id: string;
  status: string;
  starts_at: string;
  ends_at: string;
};


export default function RlsTestPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [services, setServices] = useState<Service[]>([]);

  const [message, setMessage] = useState("Checking login...");
  const [serviceMessage, setServiceMessage] = useState("");
  const [staff, setStaff] = useState<Staff[]>([]);
  const [staffMessage, setStaffMessage] = useState("");
  const [loading, setLoading] = useState(true);

const [businessHours, setBusinessHours] = useState<BusinessHour[]>([]);
const [businessHoursMessage, setBusinessHoursMessage] = useState("");
const [appointments, setAppointments] = useState<Appointment[]>([]);
const [appointmentsMessage, setAppointmentsMessage] = useState("");
const [rlsTestMessage, setRlsTestMessage] = useState("");
const [testingRls, setTestingRls] = useState(false);

  useEffect(() => {
    async function checkData() {
      const supabase = createClient();

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

   if (authError || !user) {
  setMessage("You are not logged in. Please log in first.");
  setLoading(false);
  return;
}


      setMessage(`Logged in as: ${user.email}`);

      const { data: businessData, error: businessError } = await supabase
        .from("businesses")
        .select("id, name, owner_id");

      if (businessError) {
        setMessage(`Business database error: ${businessError.message}`);
      } else {
        setBusinesses(businessData ?? []);

      }


      const { data: serviceData, error: servicesError } = await supabase
        .from("services")
        .select("id, business_id, name, duration_min, price");

          if (servicesError) {
        setServiceMessage(`Services database error: ${servicesError.message}`);
      } else {
        setServices(serviceData ?? []);
        setServiceMessage("");
      }

      // Fetch staff
      const { data: staffData, error: staffError } = await supabase
        .from("staff")
        .select("id, business_id, name, role, active");

      if (staffError) {
        setStaffMessage(`Staff database error: ${staffError.message}`);
      } else {
        setStaff(staffData ?? []);
        setStaffMessage("");
      }




      // Fetch business hours
      const { data: businessHoursData, error: businessHoursError } =
        await supabase
          .from("business_hours")
          .select(
            "id, business_id, staff_id, day_of_week, open_time, close_time"
          );

      if (businessHoursError) {
        setBusinessHoursMessage(
          `Business hours database error: ${businessHoursError.message}`
        );
      } else {
  setBusinessHours(businessHoursData ?? []);
  setBusinessHoursMessage("");
}// Fetch appointments
const { data: appointmentData, error: appointmentError } =
  await supabase
    .from("appointments")
    .select("id, business_id, status, starts_at, ends_at");

if (appointmentError) {
  setAppointmentsMessage(
    `Appointments database error: ${appointmentError.message}`
  );
} else {
  setAppointments(appointmentData ?? []);
  setAppointmentsMessage("");
}


      setLoading(false);

    }
    checkData();
  }, []);
  async function testCrossOwnerInsert() {
  setTestingRls(true);
  setRlsTestMessage("Testing cross-owner INSERT...");

  const supabase = createClient();

  const { error } = await supabase
    .from("business_hours")
    .insert({
      business_id: "efbf8996-ea37-40f1-86a4-38c148b76c0a",
      staff_id: null,
      day_of_week: 2,
      open_time: "10:00",
      close_time: "11:00",
    });

  if (error) {
    setRlsTestMessage(
      `INSERT blocked: ${error.message}`
    );
  } else {
    setRlsTestMessage(
      "WARNING: INSERT succeeded. Cross-owner protection may not be working!"
    );
  }


  setTestingRls(false);
}

async function testOwnBusinessInsert() {
  setTestingRls(true);
  setRlsTestMessage("Testing own-business INSERT...");

  const supabase = createClient();

  const { data: userData } = await supabase.auth.getUser();

  if (!userData.user) {
    setRlsTestMessage("Please log in first.");
    setTestingRls(false);
    return;
  }

  const { data, error } = await supabase
    .from("business_hours")
    .insert({
      business_id: "5ecd67bc-4c4e-4d5e-a5f4-6979b5431b2c",
      staff_id: null,
      day_of_week: 2,
      open_time: "09:00",
      close_time: "17:00",
    })
    .select();

  if (error) {
    setRlsTestMessage(`Own-business INSERT failed: ${error.message}`);
  } else {
    setRlsTestMessage(
      `SUCCESS: Own-business INSERT allowed. Record ID: ${data[0].id}`
    );
  }

  setTestingRls(false);
}

async function testOwnAppointmentInsert() {
  setTestingRls(true);
  setRlsTestMessage("Testing own-business appointment INSERT...");

  const supabase = createClient();

  const { data, error } = await supabase
    .from("appointments")
    .insert({
      business_id: "5ecd67bc-4c4e-4d5e-a5f4-6979b5431b2c",
      service_id: null,
      staff_id: null,
      customer_name: "Owner A Appointment RLS Test",
      customer_phone: "+15550000003",
      customer_email: "ownerapptest@example.com",
      starts_at: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
      ends_at: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000 + 30 * 60 * 1000).toISOString(),
      status: "booked",
      source: "phone",
      notes: "Own-business appointment INSERT RLS test"
    })
    .select();

  if (error) {
    setRlsTestMessage(
      `Own-business appointment INSERT failed: ${error.message}`
    );
  } else {
    setRlsTestMessage(
      `SUCCESS: Own-business appointment INSERT allowed. Appointment ID: ${data[0].id}`
    );
  }

  setTestingRls(false);
}

async function testCrossOwnerAppointmentInsert() {
  setTestingRls(true);
  setRlsTestMessage("Testing cross-owner appointment INSERT...");

  const supabase = createClient();

  const { error } = await supabase
    .from("appointments")
    .insert({
      business_id: "efbf8996-ea37-40f1-86a4-38c148b76c0a",
      service_id: null,
      staff_id: null,
      customer_name: "Cross Owner RLS Test",
      customer_phone: "+15550000004",
      customer_email: "crossownertest@example.com",
      starts_at: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000).toISOString(),
      ends_at: new Date(Date.now() + 6 * 24 * 60 * 60 * 1000 + 30 * 60 * 1000).toISOString(),
      status: "booked",
      source: "phone",
      notes: "Cross-owner appointment INSERT RLS test"
    });

  if (error) {
    setRlsTestMessage(
      `SUCCESS: Cross-owner appointment INSERT blocked by RLS: ${error.message}`
    );
  } else {
    setRlsTestMessage(
      "WARNING: Cross-owner appointment INSERT succeeded. Check RLS policies!"
    );
  }

  setTestingRls(false);
}

async function testOwnAppointmentUpdate() {
  setTestingRls(true);
  setRlsTestMessage("Testing own-business appointment UPDATE...");

  const supabase = createClient();

  const { data, error } = await supabase
    .from("appointments")
    .update({
      notes: "Own-business appointment UPDATE RLS test completed"
    })
    .eq("id", "f5ee4713-bbdc-45dc-bdd4-891065f38586")
    .select("id, notes");

  if (error) {
    setRlsTestMessage(
      `Own-business appointment UPDATE failed: ${error.message}`
    );
  } else if (!data || data.length === 0) {
    setRlsTestMessage(
      "UPDATE affected no rows. Check appointment visibility and RLS."
    );
  } else {
    setRlsTestMessage(
      `SUCCESS: Own-business appointment UPDATE allowed. Appointment ID: ${data[0].id}`
    );
  }

  setTestingRls(false);
}

async function testCrossOwnerAppointmentUpdate() {
  setTestingRls(true);
  setRlsTestMessage("Testing cross-owner appointment UPDATE...");

  const supabase = createClient();

  const { data, error } = await supabase
    .from("appointments")
    .update({
      notes: "Cross-owner UPDATE test attempt"
    })
    .eq("id", "ad71fc65-cf20-451e-bba9-a6dd5f7a1194")
    .select("id, notes");

  if (error) {
    setRlsTestMessage(
      `SUCCESS: Cross-owner appointment UPDATE blocked by RLS: ${error.message}`
    );
  } else if (!data || data.length === 0) {
    setRlsTestMessage(
      "SUCCESS: Cross-owner appointment UPDATE blocked by RLS. No rows were updated."
    );
  } else {
    setRlsTestMessage(
      "WARNING: Cross-owner appointment UPDATE succeeded. Check RLS policies!"
    );
  }

  setTestingRls(false);
}

async function testOwnAppointmentDelete() {
  setTestingRls(true);
  setRlsTestMessage("Testing own-business appointment DELETE...");

  const supabase = createClient();

  const { data, error } = await supabase
    .from("appointments")
    .delete()
    .eq("id", "f5ee4713-bbdc-45dc-bdd4-891065f38586")
    .select("id");

  if (error) {
    setRlsTestMessage(
      `Own-business appointment DELETE failed: ${error.message}`
    );
  } else if (!data || data.length === 0) {
    setRlsTestMessage(
      "DELETE affected no rows. Check appointment visibility and RLS."
    );
  } else {
    setRlsTestMessage(
      `SUCCESS: Own-business appointment DELETE allowed. Deleted ID: ${data[0].id}`
    );
  }

  setTestingRls(false);
}

async function testCrossOwnerAppointmentDelete() {
  setTestingRls(true);
  setRlsTestMessage("Testing cross-owner appointment DELETE...");

  const supabase = createClient();

  const { data, error } = await supabase
    .from("appointments")
    .delete()
    .eq("id", "ad71fc65-cf20-451e-bba9-a6dd5f7a1194")
    .select("id");

  if (error) {
    setRlsTestMessage(
      `SUCCESS: Cross-owner appointment DELETE blocked by RLS: ${error.message}`
    );
  } else if (!data || data.length === 0) {
    setRlsTestMessage(
      "SUCCESS: Cross-owner appointment DELETE blocked by RLS. No rows were deleted."
    );
  } else {
    setRlsTestMessage(
      "WARNING: Cross-owner appointment DELETE succeeded. Check RLS policies!"
    );
  }

  setTestingRls(false);
}







async function testOwnBusinessUpdate() {
  setTestingRls(true);
  setRlsTestMessage("Testing own-business UPDATE...");

  const supabase = createClient();

  const { data, error } = await supabase
    .from("business_hours")
    .update({
      open_time: "10:00",
      close_time: "18:00",
    })
    .eq("id", "490b6ef8-924d-46b9-9054-534c3984354d")
    .select();

  if (error) {
    setRlsTestMessage(`Own-business UPDATE failed: ${error.message}`);
  } else if (!data || data.length === 0) {
    setRlsTestMessage(
      "UPDATE affected no rows. Check record visibility and RLS."
    );
  } else {
    setRlsTestMessage(
      `SUCCESS: Own-business UPDATE allowed. New opening time: ${data[0].open_time}`
    );
  }

  setTestingRls(false);
}
async function testOwnBusinessDelete() {
  setTestingRls(true);
  setRlsTestMessage("Testing own-business DELETE...");

  const supabase = createClient();

  const { data, error } = await supabase
    .from("business_hours")
    .delete()
    .eq("id", "490b6ef8-924d-46b9-9054-534c3984354d")
    .select();

  if (error) {
    setRlsTestMessage(`Own-business DELETE failed: ${error.message}`);
  } else if (!data || data.length === 0) {
    setRlsTestMessage(
      "DELETE affected no rows. Check record visibility and RLS."
    );
  } else {
    setRlsTestMessage(
      `SUCCESS: Own-business DELETE allowed. Deleted record ID: ${data[0].id}`
    );
  }

  setTestingRls(false);
}
async function testCrossOwnerUpdate() {
  setTestingRls(true);
  setRlsTestMessage("Testing cross-owner UPDATE...");

  const supabase = createClient();

  const { data, error } = await supabase
    .from("business_hours")
    .update({
      open_time: "11:00",
      close_time: "19:00",
    })
    .eq("business_id", "efbf8996-ea37-40f1-86a4-38c148b76c0a")
    .select();

  if (error) {
    setRlsTestMessage(
      `Cross-owner UPDATE blocked: ${error.message}`
    );
  } else if (!data || data.length === 0) {
    setRlsTestMessage(
      "SUCCESS: Cross-owner UPDATE blocked by RLS. No rows were modified."
    );
  } else {
    setRlsTestMessage(
      "WARNING: Cross-owner UPDATE succeeded. Check RLS policies!"
    );
  }

  setTestingRls(false);
}
async function testCrossOwnerDelete() {
  setTestingRls(true);
  setRlsTestMessage("Testing cross-owner DELETE...");

  const supabase = createClient();

  const { data, error } = await supabase
    .from("business_hours")
    .delete()
    .eq("business_id", "efbf8996-ea37-40f1-86a4-38c148b76c0a")
    .select();

  if (error) {
    setRlsTestMessage(
      `Cross-owner DELETE blocked: ${error.message}`
    );
  } else if (!data || data.length === 0) {
    setRlsTestMessage(
      "SUCCESS: Cross-owner DELETE blocked by RLS. No rows were deleted."
    );
  } else {
    setRlsTestMessage(
      "WARNING: Cross-owner DELETE succeeded. Check RLS policies!"
    );
  }

  setTestingRls(false);
}
  async function handleSignOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = "/login";
  }

  return (
    <main className="min-h-screen bg-slate-950 p-8 text-white">
      <div className="mx-auto max-w-2xl">
        <h1 className="mb-4 text-3xl font-bold">
          AI FrontDesk - RLS Test
        </h1>

        <button
          onClick={handleSignOut}
          className="mb-6 rounded-lg bg-red-600 px-4 py-2 text-white"
        >
          Sign Out
        </button>

        <p className="mb-6 text-slate-300">{message}</p>

        {loading ? (
          <p>Loading test data...</p>
        ) : (
          <div className="space-y-8">
            <section>
              <h2 className="mb-3 text-2xl font-semibold">Businesses</h2>

              {businesses.map((business) => (
                <div
                  key={business.id}
                  className="mb-3 rounded-xl border border-slate-700 p-4"
                >
                  <h3 className="text-xl font-semibold">{business.name}</h3>
                  <p className="text-sm text-slate-400">
                    Business ID: {business.id}
                  </p>
                  <p className="text-sm text-slate-400">
                    Owner ID: {business.owner_id}
                  </p>
                </div>
              ))}

              {businesses.length === 0 && (
                <p>No businesses are visible to this account.</p>
              )}
            </section>

            <section>
              <h2 className="mb-3 text-2xl font-semibold">Services</h2>

              {serviceMessage && (
                <p className="text-red-400">{serviceMessage}</p>
              )}

              {services.map((service) => (
                <div
                  key={service.id}
                  className="mb-3 rounded-xl border border-slate-700 p-4"
                >
                  <h3 className="text-xl font-semibold">{service.name}</h3>
                  <p className="text-sm text-slate-400">
                    Business ID: {service.business_id}
                  </p>
                  <p className="text-sm text-slate-400">
                    Duration: {service.duration_min} minutes
                  </p>
                  <p className="text-sm text-slate-400">
                    Price: {service.price ?? "Not set"}
                  </p>
                </div>
              ))}

              {services.length === 0 && !serviceMessage && (
                <p>No services are visible to this account.</p>
              )}
                        </section>

            {/* Staff Section */}
            <section>
              <h2 className="mb-3 text-2xl font-semibold">Staff</h2>

              {staffMessage && (
                <p className="text-red-400">{staffMessage}</p>
              )}

              {staff.map((member) => (
                <div
                  key={member.id}
                  className="mb-3 rounded-xl border border-slate-700 p-4"
                >
                  <h3 className="text-xl font-semibold">{member.name}</h3>
                  <p className="text-sm text-slate-400">
                    Business ID: {member.business_id}
                  </p>
                  <p className="text-sm text-slate-400">
                    Role: {member.role ?? "Not set"}
                  </p>
                  <p className="text-sm text-slate-400">
                    Status: {member.active ? "Active" : "Inactive"}
                  </p>
                </div>
              ))}

              {staff.length === 0 && !staffMessage && (
                <p>No staff members are visible to this account.</p>
              )}
            </section>

            {/* Business Hours Section */}
            <section>
              <h2 className="mb-3 text-2xl font-semibold">
                Business Hours
              </h2>

              {businessHoursMessage && (
                <p className="text-red-400">
                  {businessHoursMessage}
                </p>
              )}

              {businessHours.map((hour) => (
                <div
                  key={hour.id}
                  className="mb-3 rounded-xl border border-slate-700 p-4"
                >
                  <h3 className="text-lg font-semibold">
                    Business Hours Record
                  </h3>

                  <p className="text-sm text-slate-400">
                    Business ID: {hour.business_id}
                  </p>

                  <p className="text-sm text-slate-400">
                    Staff ID: {hour.staff_id ?? "All staff"}
                  </p>

                  <p className="text-sm text-slate-400">
                    Day of Week: {hour.day_of_week}
                  </p>

                  <p className="text-sm text-slate-400">
                    Opening Time: {hour.open_time}
                  </p>

                  <p className="text-sm text-slate-400">
                    Closing Time: {hour.close_time}
                  </p>
                </div>
              ))}

              {businessHours.length === 0 &&
                !businessHoursMessage && (
                  <p>No business hours are visible to this account.</p>
                )}
            </section>
            {/* Appointments Section */}
<section>
  <h2 className="mb-3 text-2xl font-semibold">
    Appointments
  </h2>

  {appointmentsMessage && (
    <p className="text-red-400">
      {appointmentsMessage}
    </p>
  )}

  {appointments.map((appointment) => (
    <div
      key={appointment.id}
      className="mb-3 rounded-xl border border-slate-700 p-4"
    >
      <h3 className="text-lg font-semibold">
        Appointment Record
      </h3>

      <p className="text-sm text-slate-400">
        Appointment ID: {appointment.id}
      </p>

      <p className="text-sm text-slate-400">
        Business ID: {appointment.business_id}
      </p>

      <p className="text-sm text-slate-400">
        Status: {appointment.status}
      </p>

      <p className="text-sm text-slate-400">
        Starts: {appointment.starts_at}
      </p>

      <p className="text-sm text-slate-400">
        Ends: {appointment.ends_at}
      </p>
    </div>
  ))}

  {appointments.length === 0 && !appointmentsMessage && (
    <p>No appointments are visible to this account.</p>
  )}
</section>

{/* Own-Business Appointment INSERT Test */}
<section>
  <h2 className="mb-3 text-2xl font-semibold">
    Own-Business Appointment INSERT Test
  </h2>

  <p className="mb-3 text-sm text-slate-400">
    This attempts to insert an appointment into Owner A's own business.
    The operation should be allowed by RLS.
  </p>

  <button
    onClick={testOwnAppointmentInsert}
    disabled={testingRls}
    className="rounded-lg bg-green-600 px-4 py-2 text-white disabled:opacity-50"
  >
    {testingRls ? "Testing..." : "Test Own-Business Appointment INSERT"}
  </button>

  {rlsTestMessage && (
    <p className="mt-4 rounded-lg border border-slate-700 p-3 text-sm">
      {rlsTestMessage}
    </p>
  )}
</section>

{/* Cross-Owner Appointment INSERT Test */}
<section>
  <h2 className="mb-3 text-2xl font-semibold">
    Cross-Owner Appointment INSERT Test
  </h2>

  <p className="mb-3 text-sm text-slate-400">
    This attempts to insert an appointment into Owner B's business.
    The operation should be rejected by RLS.
  </p>

  <button
    onClick={testCrossOwnerAppointmentInsert}
    disabled={testingRls}
    className="rounded-lg bg-purple-600 px-4 py-2 text-white disabled:opacity-50"
  >
    {testingRls ? "Testing..." : "Test Cross-Owner Appointment INSERT"}
  </button>
</section>

{/* Own-Business Appointment UPDATE Test */}
<section>
  <h2 className="mb-3 text-2xl font-semibold">
    Own-Business Appointment UPDATE Test
  </h2>

  <p className="mb-3 text-sm text-slate-400">
    This updates the notes of Owner A's test appointment.
    The operation should be allowed by RLS.
  </p>

  <button
    onClick={testOwnAppointmentUpdate}
    disabled={testingRls}
    className="rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
  >
    {testingRls
      ? "Testing..."
      : "Test Own-Business Appointment UPDATE"}
  </button>
</section>

{/* Cross-Owner Appointment UPDATE Test */}
<section>
  <h2 className="mb-3 text-2xl font-semibold">
    Cross-Owner Appointment UPDATE Test
  </h2>

  <p className="mb-3 text-sm text-slate-400">
    This attempts to update Owner B's test appointment.
    RLS should block the operation.
  </p>

  <button
    onClick={testCrossOwnerAppointmentUpdate}
    disabled={testingRls}
    className="rounded-lg bg-purple-600 px-4 py-2 text-white disabled:opacity-50"
  >
    {testingRls
      ? "Testing..."
      : "Test Cross-Owner Appointment UPDATE"}
  </button>
</section>

{/* Own-Business Appointment DELETE Test */}
<section>
  <h2 className="mb-3 text-2xl font-semibold">
    Own-Business Appointment DELETE Test
  </h2>

  <p className="mb-3 text-sm text-slate-400">
    This permanently deletes Owner A's dedicated test appointment.
    The operation should be allowed by RLS.
  </p>

  <button
    onClick={testOwnAppointmentDelete}
    disabled={testingRls}
    className="rounded-lg bg-red-600 px-4 py-2 text-white disabled:opacity-50"
  >
    {testingRls
      ? "Testing..."
      : "Test Own-Business Appointment DELETE"}
  </button>
</section>

{/* Cross-Owner Appointment DELETE Test */}
<section>
  <h2 className="mb-3 text-2xl font-semibold">
    Cross-Owner Appointment DELETE Test
  </h2>

  <p className="mb-3 text-sm text-slate-400">
    This attempts to delete Owner B's dedicated test appointment.
    RLS should block the operation.
  </p>

  <button
    onClick={testCrossOwnerAppointmentDelete}
    disabled={testingRls}
    className="rounded-lg bg-purple-600 px-4 py-2 text-white disabled:opacity-50"
  >
    {testingRls
      ? "Testing..."
      : "Test Cross-Owner Appointment DELETE"}
  </button>
</section>




            {/* Cross-owner RLS Test */}
<section>
  <h2 className="mb-3 text-2xl font-semibold">
    Cross-Owner INSERT Test
  </h2>

  <p className="mb-3 text-sm text-slate-400">
    This attempts to insert business hours into Owner B's business.
    The operation should be rejected by RLS.
  </p>

  <button
    onClick={testCrossOwnerInsert}
    disabled={testingRls}
    className="rounded-lg bg-purple-600 px-4 py-2 text-white disabled:opacity-50"
  >
    {testingRls ? "Testing..." : "Test Cross-Owner INSERT"}
  </button>

  {rlsTestMessage && (
    <p className="mt-4 rounded-lg border border-slate-700 p-3 text-sm">
      {rlsTestMessage}
    </p>
  )}
</section>
{/* Own-Business DELETE Test */}
<section>
  <h2 className="mb-3 text-2xl font-semibold">
    Own-Business DELETE Test
  </h2>

  <p className="mb-3 text-sm text-slate-400">
    This permanently deletes only the test business-hours record.
  </p>

  <button
    onClick={testOwnBusinessDelete}
    disabled={testingRls}
    className="rounded-lg bg-red-600 px-4 py-2 text-white disabled:opacity-50"
  >
    {testingRls ? "Testing..." : "Test Own-Business DELETE"}
  </button>
</section>
{/* Own-Business RLS Test */}
<section>
  <h2 className="mb-3 text-2xl font-semibold">
    Own-Business INSERT Test
  </h2>

  <p className="mb-3 text-sm text-slate-400">
    This attempts to insert business hours into Owner A's own business.
    The operation should be allowed by RLS.
  </p>

  <button
    onClick={testOwnBusinessInsert}
    disabled={testingRls}
    className="rounded-lg bg-green-600 px-4 py-2 text-white disabled:opacity-50"
  >
    {testingRls ? "Testing..." : "Test Own-Business INSERT"}
  </button>
</section>
{/* Own-Business UPDATE Test */}
<section>
  <h2 className="mb-3 text-2xl font-semibold">
    Own-Business UPDATE Test
  </h2>

  <p className="mb-3 text-sm text-slate-400">
    This updates the test business hours record from 09:00–17:00
    to 10:00–18:00.
  </p>

  <button
    onClick={testOwnBusinessUpdate}
    disabled={testingRls}
    className="rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
  >
    {testingRls ? "Testing..." : "Test Own-Business UPDATE"}
  </button>
</section>
{/* Cross-Owner UPDATE Test */}
<section>
  <h2 className="mb-3 text-2xl font-semibold">
    Cross-Owner UPDATE Test
  </h2>

  <p className="mb-3 text-sm text-slate-400">
    This attempts to update Owner B's business hours.
    RLS should block the operation.
  </p>

  <button
    onClick={testCrossOwnerUpdate}
    disabled={testingRls}
    className="rounded-lg bg-purple-600 px-4 py-2 text-white disabled:opacity-50"
  >
    {testingRls ? "Testing..." : "Test Cross-Owner UPDATE"}
  </button>
</section>
{/* Cross-Owner DELETE Test */}
<section>
  <h2 className="mb-3 text-2xl font-semibold">
    Cross-Owner DELETE Test
  </h2>

  <p className="mb-3 text-sm text-slate-400">
    This attempts to delete Owner B's business hours.
    RLS should block the operation.
  </p>

  <button
    onClick={testCrossOwnerDelete}
    disabled={testingRls}
    className="rounded-lg bg-red-600 px-4 py-2 text-white disabled:opacity-50"
  >
    {testingRls ? "Testing..." : "Test Cross-Owner DELETE"}
  </button>
</section>
          </div>
        )}
      </div>
    </main>
  );
}
