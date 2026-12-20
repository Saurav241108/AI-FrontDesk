
"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";

type Business = {
  id: string;
  name: string;
  timezone?: string | null;
};

type Appointment = {
  id: string;
  business_id: string;
  service_id: string | null;
  staff_id: string | null;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  starts_at: string;
  ends_at: string;
  status: string;
  notes: string | null;
  service: { name: string } | { name: string }[] | null;
  staff: { name: string } | { name: string }[] | null;
};

type Service = {
  id: string;
  name: string;
  duration_min: number;
  price: number | null;
};

type Staff = {
  id: string;
  name: string;
};

function getRelationName(
  relation: Appointment["service"] | Appointment["staff"]
) {
  if (Array.isArray(relation)) return relation[0]?.name ?? "Not assigned";
  return relation?.name ?? "Not assigned";
}

// Converts business-local date/time into UTC.
function businessTimeToUTC(value: string, timeZone: string) {
  const [datePart, timePart] = value.split("T");
  const [year, month, day] = datePart.split("-").map(Number);
  const [hour, minute] = timePart.split(":").map(Number);

  const desired = Date.UTC(year, month - 1, day, hour, minute);
  let guess = desired;

  for (let i = 0; i < 3; i++) {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).formatToParts(new Date(guess));

    const get = (type: string) =>
      Number(parts.find((part) => part.type === type)?.value);

    const represented = Date.UTC(
      get("year"),
      get("month") - 1,
      get("day"),
      get("hour"),
      get("minute")
    );

    guess += desired - represented;
  }

  return new Date(guess).toISOString();
}

function formatDate(value: string, timezone: string) {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: timezone,
    }).format(new Date(value));
  } catch {
    return new Date(value).toLocaleString();
  }
}

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#7547C8] focus:ring-2 focus:ring-[#7547C8]/10";

const labelClass = "mb-2 block text-sm font-semibold text-gray-700";

export default function AppointmentsPage() {
  const supabase = createClient();

  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [businessId, setBusinessId] = useState("");
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [staff, setStaff] = useState<Staff[]>([]);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    customer_name: "",
    customer_phone: "",
    customer_email: "",
    service_id: "",
    staff_id: "",
    starts_at: "",
    notes: "",
  });

  const selectedBusiness = businesses.find(
    (business) => business.id === businessId
  );

  const timezone =
    selectedBusiness?.timezone || "America/New_York";

  const loadAppointments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch("/api/appointments");
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to load appointments.");
      }

      setBusinesses(data.businesses || []);
      setAppointments(data.appointments || []);

      if (data.businesses?.length > 0) {
        setBusinessId((current: string) => {
          if (
            current &&
            data.businesses.some((b: Business) => b.id === current)
          ) {
            return current;
          }

          return data.businesses[0].id;
        });
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAppointments();
  }, [loadAppointments]);

  useEffect(() => {
    async function loadOptions() {
      if (!businessId) {
        setServices([]);
        setStaff([]);
        return;
      }

      const [serviceResult, staffResult] = await Promise.all([
        supabase
          .from("services")
          .select("id, name, duration_min, price")
          .eq("business_id", businessId)
          .eq("active", true)
          .order("name"),

        supabase
          .from("staff")
          .select("id, name")
          .eq("business_id", businessId)
          .eq("active", true)
          .order("name"),
      ]);

      if (serviceResult.error) {
        setError("Could not load services.");
        return;
      }

      if (staffResult.error) {
        setError("Could not load staff members.");
        return;
      }

      setServices(serviceResult.data || []);
      setStaff(staffResult.data || []);
    }

    loadOptions();
  }, [businessId, supabase]);

  const filteredAppointments = appointments.filter((appointment) => {
    const matchesBusiness = appointment.business_id === businessId;

    const matchesSearch =
      appointment.customer_name
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      appointment.customer_phone.includes(search);

    const matchesStatus =
      filter === "all" || appointment.status === filter;

    return matchesBusiness && matchesSearch && matchesStatus;
  });

  async function handleBooking(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      if (!businessId) {
        throw new Error("Please select a business.");
      }

      if (!form.service_id) {
        throw new Error("Please select a service.");
      }

      if (!form.starts_at) {
        throw new Error("Please select an appointment date and time.");
      }

      const startsAt = businessTimeToUTC(form.starts_at, timezone);

      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          business_id: businessId,
          service_id: form.service_id,
          staff_id: form.staff_id || null,
          customer_name: form.customer_name,
          customer_phone: form.customer_phone,
          customer_email: form.customer_email || null,
          starts_at: startsAt,
          notes: form.notes || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not book appointment.");
      }

      setMessage("Appointment booked successfully!");

      setForm({
        customer_name: "",
        customer_phone: "",
        customer_email: "",
        service_id: "",
        staff_id: "",
        starts_at: "",
        notes: "",
      });

      setShowForm(false);
      await loadAppointments();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Booking failed."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleCancel(appointmentId: string) {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this appointment?"
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      const response = await fetch("/api/appointments", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          appointment_id: appointmentId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not cancel appointment.");
      }

      setMessage("Appointment cancelled successfully.");
      await loadAppointments();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Cancellation failed."
      );
    }
  }

  const bookedCount = appointments.filter(
    (a) => a.business_id === businessId && a.status === "booked"
  ).length;

  const cancelledCount = appointments.filter(
    (a) => a.business_id === businessId && a.status === "cancelled"
  ).length;

  const completedCount = appointments.filter(
    (a) => a.business_id === businessId && a.status === "completed"
  ).length;

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#F8F7FC]">
        <div className="text-center">
          <div className="mx-auto mb-3 h-9 w-9 animate-spin rounded-full border-4 border-[#E8DFFF] border-t-[#7547C8]" />
          <p className="text-sm font-medium text-gray-500">
            Loading appointments...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#F8F7FC] text-[#17152F]">
      <div className="mx-auto max-w-[1500px] space-y-8 p-5 md:p-8">

        {/* Page Header */}
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-medium text-[#7547C8]">
              Workspace / Appointments
            </p>

            <h1 className="text-3xl font-bold tracking-tight text-[#17152F]">
              Appointments
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Manage your customer bookings and appointments.
            </p>
          </div>

          <button
            onClick={() => setShowForm(!showForm)}
            className="rounded-xl bg-[#7547C8] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#6036AD]"
          >
            {showForm ? "Close Form" : "+ New Appointment"}
          </button>
        </section>

        {/* Alerts */}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {message}
          </div>
        )}

        {businesses.length === 0 ? (
          <div className="rounded-2xl border border-gray-100 bg-white p-10 text-center shadow-sm">
            <h2 className="text-lg font-semibold text-[#17152F]">
              No business found
            </h2>
            <p className="mt-2 text-sm text-gray-500">
              Create or connect a business before managing appointments.
            </p>
          </div>
        ) : (
          <>
            {/* Business Selector */}
            <section className="max-w-sm">
              <label className={labelClass}>
                Select Business
              </label>

              <select
                value={businessId}
                onChange={(e) => setBusinessId(e.target.value)}
                className={inputClass}
              >
                {businesses.map((business) => (
                  <option key={business.id} value={business.id}>
                    {business.name}
                  </option>
                ))}
              </select>
            </section>

            {/* Statistics */}
            <section className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-500">
                    Booked
                  </p>
                  <span className="rounded-lg bg-blue-50 px-3 py-2 text-blue-600">
                    ◷
                  </span>
                </div>
                <p className="text-3xl font-bold text-[#17152F]">
                  {bookedCount}
                </p>
                <p className="mt-1 text-xs text-gray-400">
                  Active appointments
                </p>
              </div>

              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-500">
                    Completed
                  </p>
                  <span className="rounded-lg bg-green-50 px-3 py-2 text-green-600">
                    ✓
                  </span>
                </div>
                <p className="text-3xl font-bold text-[#17152F]">
                  {completedCount}
                </p>
                <p className="mt-1 text-xs text-gray-400">
                  Finished appointments
                </p>
              </div>

              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-500">
                    Cancelled
                  </p>
                  <span className="rounded-lg bg-red-50 px-3 py-2 text-red-600">
                    ×
                  </span>
                </div>
                <p className="text-3xl font-bold text-[#17152F]">
                  {cancelledCount}
                </p>
                <p className="mt-1 text-xs text-gray-400">
                  Cancelled appointments
                </p>
              </div>
            </section>

            {/* New Appointment Form */}
            {showForm && (
              <form
                onSubmit={handleBooking}
                className="space-y-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm md:p-8"
              >
                <div>
                  <h2 className="text-xl font-bold text-[#17152F]">
                    Create New Appointment
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Enter customer details to create a booking.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div>
                    <label className={labelClass}>
                      Customer Name *
                    </label>
                    <input
                      required
                      value={form.customer_name}
                      onChange={(e) =>
                        setForm({ ...form, customer_name: e.target.value })
                      }
                      className={inputClass}
                      placeholder="Enter customer name"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Customer Phone *
                    </label>
                    <input
                      required
                      value={form.customer_phone}
                      onChange={(e) =>
                        setForm({ ...form, customer_phone: e.target.value })
                      }
                      className={inputClass}
                      placeholder="Enter phone number"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Customer Email
                    </label>
                    <input
                      type="email"
                      value={form.customer_email}
                      onChange={(e) =>
                        setForm({ ...form, customer_email: e.target.value })
                      }
                      className={inputClass}
                      placeholder="Enter email"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>
                      Service *
                    </label>
                    <select
                      required
                      value={form.service_id}
                      onChange={(e) =>
                        setForm({ ...form, service_id: e.target.value })
                      }
                      className={inputClass}
                    >
                      <option value="">Select service</option>
                      {services.map((service) => (
                        <option key={service.id} value={service.id}>
                          {service.name} ({service.duration_min} min)
                        </option>
                      ))}
                    </select>

                    {services.length === 0 && (
                      <p className="mt-2 text-xs text-amber-600">
                        No active services found for this business.
                      </p>
                    )}
                  </div>

                  <div>
                    <label className={labelClass}>
                      Staff Member
                    </label>
                    <select
                      value={form.staff_id}
                      onChange={(e) =>
                        setForm({ ...form, staff_id: e.target.value })
                      }
                      className={inputClass}
                    >
                      <option value="">Any available staff</option>
                      {staff.map((member) => (
                        <option key={member.id} value={member.id}>
                          {member.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Appointment Date & Time *
                    </label>
                    <input
                      required
                      type="datetime-local"
                      value={form.starts_at}
                      onChange={(e) =>
                        setForm({ ...form, starts_at: e.target.value })
                      }
                      className={inputClass}
                    />
                    <p className="mt-2 text-xs text-gray-500">
                      Business timezone: {timezone}
                    </p>
                  </div>
                </div>

                <div>
                  <label className={labelClass}>
                    Notes
                  </label>
                  <textarea
                    value={form.notes}
                    onChange={(e) =>
                      setForm({ ...form, notes: e.target.value })
                    }
                    className={inputClass}
                    rows={3}
                    placeholder="Additional information..."
                  />
                </div>

                <div className="flex flex-wrap gap-3 border-t border-gray-100 pt-5">
                  <button
                    type="submit"
                    disabled={saving || services.length === 0}
                    className="rounded-xl bg-[#7547C8] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#6036AD] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {saving ? "Booking..." : "Book Appointment"}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="rounded-xl border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {/* Search and Filter */}
            <section className="flex flex-col gap-3 sm:flex-row">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search customer name or phone..."
                className={`${inputClass} flex-1`}
              />

              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className={`${inputClass} sm:w-52`}
              >
                <option value="all">All Statuses</option>
                <option value="booked">Booked</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
                <option value="no_show">No Show</option>
              </select>
            </section>

            {/* Appointment Table */}
            <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
              <div className="border-b border-gray-100 p-6">
                <h2 className="text-lg font-bold text-[#17152F]">
                  Appointment List
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  View and manage your customer bookings.
                </p>
              </div>

              {filteredAppointments.length === 0 ? (
                <div className="p-12 text-center">
                  <div className="mb-3 text-3xl text-gray-300">▣</div>
                  <p className="font-medium text-gray-700">
                    No appointments found
                  </p>
                  <p className="mt-1 text-sm text-gray-400">
                    Try changing your search or status filter.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[850px] text-left text-sm">
                    <thead className="bg-[#F9F8FC] text-xs uppercase tracking-wide text-gray-500">
                      <tr>
                        <th className="px-6 py-4 font-semibold">Customer</th>
                        <th className="px-6 py-4 font-semibold">Service</th>
                        <th className="px-6 py-4 font-semibold">Staff</th>
                        <th className="px-6 py-4 font-semibold">Date & Time</th>
                        <th className="px-6 py-4 font-semibold">Status</th>
                        <th className="px-6 py-4 font-semibold">Action</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">
                      {filteredAppointments.map((appointment) => (
                        <tr
                          key={appointment.id}
                          className="transition hover:bg-[#FBFAFE]"
                        >
                          <td className="px-6 py-5">
                            <p className="font-semibold text-gray-900">
                              {appointment.customer_name}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                              {appointment.customer_phone}
                            </p>
                          </td>

                          <td className="px-6 py-5 text-gray-600">
                            {getRelationName(appointment.service)}
                          </td>

                          <td className="px-6 py-5 text-gray-600">
                            {getRelationName(appointment.staff)}
                          </td>

                          <td className="whitespace-nowrap px-6 py-5 text-gray-600">
                            {formatDate(appointment.starts_at, timezone)}
                          </td>

                          <td className="px-6 py-5">
                            <span
                              className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                                appointment.status === "booked"
                                  ? "bg-blue-50 text-blue-700"
                                  : appointment.status === "completed"
                                    ? "bg-green-50 text-green-700"
                                    : appointment.status === "cancelled"
                                      ? "bg-red-50 text-red-700"
                                      : "bg-gray-100 text-gray-700"
                              }`}
                            >
                              {appointment.status.replace("_", " ")}
                            </span>
                          </td>

                          <td className="px-6 py-5">
                            {appointment.status === "booked" && (
                              <button
                                onClick={() => handleCancel(appointment.id)}
                                className="font-semibold text-red-600 transition hover:text-red-800"
                              >
                                Cancel
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}
