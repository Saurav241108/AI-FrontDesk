
"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/utils/supabase/client";
const supabase = createClient();

type Business = {
  id: string;
  name: string;
};

type Service = {
  id: string;
  business_id: string;
  name: string;
  description: string | null;
  duration_min: number;
  price: number | null;
  active: boolean;
};

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#7547C8] focus:ring-2 focus:ring-[#7547C8]/10";

const labelClass = "mb-2 block text-sm font-semibold text-gray-700";

const emptyForm = {
  name: "",
  description: "",
  duration_min: "30",
  price: "",
};

export default function ServicesPage() {
  const [business, setBusiness] = useState<Business | null>(null);
  const [services, setServices] = useState<Service[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

 

  const loadServices = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        throw new Error("Please log in again.");
      }

      const { data: businessData, error: businessError } = await supabase
        .from("businesses")
        .select("id, name")
        .eq("owner_id", user.id)
        .maybeSingle();

      if (businessError) throw businessError;

      if (!businessData) {
        setBusiness(null);
        setServices([]);
        return;
      }

      setBusiness(businessData);

      const { data, error: serviceError } = await supabase
        .from("services")
        .select("*")
        .eq("business_id", businessData.id)
        .order("created_at", { ascending: false });

      if (serviceError) throw serviceError;

      setServices(data || []);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load services."
      );
    } finally {
      setLoading(false);
    }
  }, [supabase]);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  function resetForm() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(false);
  }

  function handleEdit(service: Service) {
    setEditingId(service.id);
    setForm({
      name: service.name,
      description: service.description || "",
      duration_min: String(service.duration_min),
      price: service.price === null ? "" : String(service.price),
    });
    setShowForm(true);
    setMessage("");
    setError("");
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!business) return;

    const duration = Number(form.duration_min);
    const price = form.price === "" ? null : Number(form.price);

    if (!form.name.trim()) {
      setError("Please enter a service name.");
      return;
    }

    if (!Number.isInteger(duration) || duration <= 0) {
      setError("Duration must be a positive whole number.");
      return;
    }

    if (price !== null && (!Number.isFinite(price) || price < 0)) {
      setError("Please enter a valid price.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const payload = {
        business_id: business.id,
        name: form.name.trim(),
        description: form.description.trim() || null,
        duration_min: duration,
        price,
      };

      const result = editingId
        ? await supabase
            .from("services")
            .update(payload)
            .eq("id", editingId)
            .eq("business_id", business.id)
        : await supabase.from("services").insert(payload);

      if (result.error) throw result.error;

      setMessage(
        editingId
          ? "Service updated successfully."
          : "Service added successfully."
      );

      resetForm();
      await loadServices();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save service."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(service: Service) {
    setError("");
    setMessage("");

    const { error } = await supabase
      .from("services")
      .update({ active: !service.active })
      .eq("id", service.id)
      .eq("business_id", service.business_id);

    if (error) {
      setError(error.message);
      return;
    }

    setMessage(
      service.active
        ? "Service deactivated."
        : "Service activated."
    );

    await loadServices();
  }

  async function handleDelete(service: Service) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${service.name}"?`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    const { error } = await supabase
      .from("services")
      .delete()
      .eq("id", service.id)
      .eq("business_id", service.business_id);

    if (error) {
      setError(error.message);
      return;
    }

    setMessage("Service deleted successfully.");
    await loadServices();
  }

  const filteredServices = services.filter((service) =>
    service.name.toLowerCase().includes(search.toLowerCase())
  );

  const activeCount = services.filter((service) => service.active).length;

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto mb-3 h-9 w-9 animate-spin rounded-full border-4 border-[#E8DFFF] border-t-[#7547C8]" />
          <p className="text-sm font-medium text-gray-500">
            Loading services...
          </p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#F8F7FC] text-[#17152F]">
      <div className="mx-auto max-w-[1500px] space-y-8 p-5 md:p-8">
        <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-medium text-[#7547C8]">
              Workspace / Services
            </p>
            <h1 className="text-3xl font-bold tracking-tight">
              Services
            </h1>
            <p className="mt-2 text-sm text-gray-500">
              Manage the services offered by your business.
            </p>
          </div>

          <button
            onClick={() => {
              resetForm();
              setShowForm(true);
              setMessage("");
              setError("");
            }}
            className="rounded-xl bg-[#7547C8] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#6036AD]"
          >
            + Add Service
          </button>
        </section>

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

        {!business ? (
          <div className="rounded-2xl border border-gray-100 bg-white p-10 text-center shadow-sm">
            <h2 className="text-lg font-semibold">No business found</h2>
            <p className="mt-2 text-sm text-gray-500">
              Create or connect a business before adding services.
            </p>
          </div>
        ) : (
          <>
            <section className="grid grid-cols-1 gap-5 sm:grid-cols-3">
              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <p className="text-sm font-medium text-gray-500">
                  Total Services
                </p>
                <p className="mt-3 text-3xl font-bold">{services.length}</p>
              </div>

              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <p className="text-sm font-medium text-gray-500">
                  Active Services
                </p>
                <p className="mt-3 text-3xl font-bold text-green-600">
                  {activeCount}
                </p>
              </div>

              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <p className="text-sm font-medium text-gray-500">
                  Inactive Services
                </p>
                <p className="mt-3 text-3xl font-bold text-gray-500">
                  {services.length - activeCount}
                </p>
              </div>
            </section>

            {showForm && (
              <form
                onSubmit={handleSubmit}
                className="space-y-6 rounded-2xl border border-gray-100 bg-white p-6 shadow-sm md:p-8"
              >
                <div>
                  <h2 className="text-xl font-bold">
                    {editingId ? "Edit Service" : "Add New Service"}
                  </h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Enter the service details below.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  <div>
                    <label className={labelClass}>Service Name *</label>
                    <input
                      required
                      maxLength={100}
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                      className={inputClass}
                      placeholder="e.g. Haircut"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Duration (minutes) *</label>
                    <input
                      required
                      type="number"
                      min="1"
                      step="1"
                      value={form.duration_min}
                      onChange={(e) =>
                        setForm({ ...form, duration_min: e.target.value })
                      }
                      className={inputClass}
                      placeholder="30"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Price</label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.price}
                      onChange={(e) =>
                        setForm({ ...form, price: e.target.value })
                      }
                      className={inputClass}
                      placeholder="500"
                    />
                  </div>

                  <div>
                    <label className={labelClass}>Description</label>
                    <textarea
                      rows={3}
                      maxLength={500}
                      value={form.description}
                      onChange={(e) =>
                        setForm({ ...form, description: e.target.value })
                      }
                      className={inputClass}
                      placeholder="Describe your service..."
                    />
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 border-t border-gray-100 pt-5">
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded-xl bg-[#7547C8] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#6036AD] disabled:opacity-50"
                  >
                    {saving
                      ? "Saving..."
                      : editingId
                        ? "Update Service"
                        : "Save Service"}
                  </button>

                  <button
                    type="button"
                    onClick={resetForm}
                    className="rounded-xl border border-gray-200 px-6 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            <section className="flex flex-col gap-3 sm:flex-row">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search services..."
                className={inputClass}
              />
            </section>

            <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
              <div className="border-b border-gray-100 p-6">
                <h2 className="text-lg font-bold">Service List</h2>
                <p className="mt-1 text-sm text-gray-500">
                  Manage your business services.
                </p>
              </div>

              {filteredServices.length === 0 ? (
                <div className="p-12 text-center">
                  <p className="font-medium text-gray-700">
                    No services found
                  </p>
                  <p className="mt-1 text-sm text-gray-400">
                    Add your first service to get started.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[750px] text-left text-sm">
                    <thead className="bg-[#F9F8FC] text-xs uppercase tracking-wide text-gray-500">
                      <tr>
                        <th className="px-6 py-4">Service</th>
                        <th className="px-6 py-4">Duration</th>
                        <th className="px-6 py-4">Price</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4">Actions</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">
                      {filteredServices.map((service) => (
                        <tr key={service.id} className="hover:bg-[#FBFAFE]">
                          <td className="px-6 py-5">
                            <p className="font-semibold text-gray-900">
                              {service.name}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
                              {service.description || "No description"}
                            </p>
                          </td>

                          <td className="px-6 py-5 text-gray-600">
                            {service.duration_min} min
                          </td>

                          <td className="px-6 py-5 text-gray-600">
                            {service.price === null
                              ? "Not set"
                              : `₹${Number(service.price).toFixed(2)}`}
                          </td>

                          <td className="px-6 py-5">
                            <span
                              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                service.active
                                  ? "bg-green-50 text-green-700"
                                  : "bg-gray-100 text-gray-600"
                              }`}
                            >
                              {service.active ? "Active" : "Inactive"}
                            </span>
                          </td>

                          <td className="px-6 py-5">
                            <div className="flex flex-wrap gap-3">
                              <button
                                onClick={() => handleEdit(service)}
                                className="font-semibold text-[#7547C8] hover:text-[#6036AD]"
                              >
                                Edit
                              </button>

                              <button
                                onClick={() => handleToggle(service)}
                                className="font-semibold text-blue-600 hover:text-blue-800"
                              >
                                {service.active ? "Deactivate" : "Activate"}
                              </button>

                              <button
                                onClick={() => handleDelete(service)}
                                className="font-semibold text-red-600 hover:text-red-800"
                              >
                                Delete
                              </button>
                            </div>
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
