
const stats = [
  {
    title: "Total Calls",
    value: "248",
    change: "+12.5%",
    description: "Compared to last month",
    icon: "☎",
  },
  {
    title: "Appointments",
    value: "86",
    change: "+8.2%",
    description: "Compared to last month",
    icon: "▣",
  },
  {
    title: "Missed Calls",
    value: "12",
    change: "-4.3%",
    description: "Compared to last month",
    icon: "↗",
  },
  {
    title: "AI Answer Rate",
    value: "96.8%",
    change: "+2.4%",
    description: "Compared to last month",
    icon: "✦",
  },
];

const appointments = [
  {
    name: "James Wilson",
    service: "Haircut",
    date: "Dec 12, 2026",
    time: "10:00 AM",
    staff: "Alex Morgan",
    status: "Confirmed",
  },
  {
    name: "Sophia Miller",
    service: "Hair Coloring",
    date: "Dec 12, 2026",
    time: "11:30 AM",
    staff: "Emma Davis",
    status: "Confirmed",
  },
  {
    name: "Daniel Brown",
    service: "Beard Trim",
    date: "Dec 12, 2026",
    time: "01:00 PM",
    staff: "Alex Morgan",
    status: "Pending",
  },
  {
    name: "Olivia Taylor",
    service: "Hair Spa",
    date: "Dec 13, 2026",
    time: "02:30 PM",
    staff: "Emma Davis",
    status: "Confirmed",
  },
];

const calls = [
  {
    name: "James Wilson",
    type: "Appointment booked",
    time: "10:42 AM",
    duration: "2m 34s",
    result: "Successful",
  },
  {
    name: "Sophia Miller",
    type: "Service inquiry",
    time: "10:18 AM",
    duration: "1m 52s",
    result: "Successful",
  },
  {
    name: "Unknown Caller",
    type: "Call transferred",
    time: "09:56 AM",
    duration: "3m 12s",
    result: "Transferred",
  },
];

const weeklyCalls = [
  { day: "Mon", value: 45 },
  { day: "Tue", value: 65 },
  { day: "Wed", value: 52 },
  { day: "Thu", value: 82 },
  { day: "Fri", value: 70 },
  { day: "Sat", value: 95 },
  { day: "Sun", value: 58 },
];

function SectionTitle({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div>
      <h2 className="text-lg font-bold text-[#17152F]">{title}</h2>
      {subtitle && (
        <p className="mt-1 text-sm text-gray-500">{subtitle}</p>
      )}
    </div>
  );
}

export default function DashboardPage() {
  return (
    <main className="min-h-screen bg-[#F8F7FC] text-[#17152F]">
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-gray-100 bg-white px-5 py-7 lg:flex lg:flex-col">
          <a href="/" className="mb-10 text-2xl font-bold tracking-tight">
            AI FrontDesk<span className="text-[#7547C8]">.</span>
          </a>

          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Workspace
          </p>

          <nav className="space-y-2">
            <a
              href="/dashboard"
              className="flex items-center gap-3 rounded-xl bg-[#F3EDFF] px-4 py-3 font-semibold text-[#7547C8]"
            >
              <span>▦</span> Overview
            </a>

            <a
              href="#appointments"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-gray-600 transition hover:bg-gray-50"
            >
              <span>▣</span> Appointments
            </a>

            <a
              href="#calls"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-gray-600 transition hover:bg-gray-50"
            >
              <span>☎</span> Call Logs
            </a>

            <a
              href="#activity"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-gray-600 transition hover:bg-gray-50"
            >
              <span>✦</span> AI Activity
            </a>
          </nav>

          <p className="mb-3 mt-9 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Management
          </p>

          <nav className="space-y-2">
            <a
              href="#services"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-gray-600 transition hover:bg-gray-50"
            >
              <span>◇</span> Services & Staff
            </a>

            <a
              href="#settings"
              className="flex items-center gap-3 rounded-xl px-4 py-3 text-gray-600 transition hover:bg-gray-50"
            >
              <span>⚙</span> Settings
            </a>
          </nav>

          <div className="mt-auto rounded-2xl bg-[#F7F3FF] p-4">
            <div className="mb-2 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-green-500" />
              <p className="text-sm font-semibold">AI Receptionist Active</p>
            </div>
            <p className="text-xs leading-5 text-gray-500">
              Your AI assistant is ready to handle incoming calls.
            </p>
            <a
              href="#activity"
              className="mt-3 inline-block text-sm font-semibold text-[#7547C8]"
            >
              View activity →
            </a>
          </div>
        </aside>

        {/* Main content */}
        <div className="min-w-0 flex-1">
          {/* Topbar */}
          <header className="sticky top-0 z-10 flex h-20 items-center justify-between border-b border-gray-100 bg-white/95 px-5 backdrop-blur md:px-8">
            <div>
              <p className="text-sm text-gray-500">Workspace / Overview</p>
              <h1 className="text-xl font-bold">Dashboard</h1>
            </div>

            <div className="flex items-center gap-3">
              <button
                aria-label="Notifications"
                className="relative rounded-xl border border-gray-200 p-3 text-gray-600 hover:bg-gray-50"
              >
                ♧
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
              </button>

              <div className="flex items-center gap-3 border-l border-gray-200 pl-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F0E8FF] font-bold text-[#7547C8]">
                  JD
                </div>
                <div className="hidden sm:block">
                  <p className="text-sm font-semibold">John Davis</p>
                  <p className="text-xs text-gray-500">Business Owner</p>
                </div>
              </div>
            </div>
          </header>

          {/* Dashboard body */}
          <div className="mx-auto max-w-[1500px] space-y-8 p-5 md:p-8">
            {/* Welcome */}
            <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-2xl font-bold">
                  Welcome back, John 👋
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Here&apos;s what&apos;s happening with your business today.
                </p>
              </div>

              <button className="rounded-xl bg-[#7547C8] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#6036AD]">
                + New Appointment
              </button>
            </section>

            {/* AI status */}
            <section className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E8DFFF] bg-gradient-to-r from-[#F5EFFF] to-white p-5 sm:flex-row sm:items-center">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-2xl text-[#7547C8] shadow-sm">
                  ✦
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-bold">Your AI Receptionist</h3>
                    <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">
                      ● Active
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-gray-500">
                    Your assistant is available to answer incoming calls.
                  </p>
                </div>
              </div>

              <a
                href="#activity"
                className="text-sm font-semibold text-[#7547C8]"
              >
                View AI activity →
              </a>
            </section>

            {/* Stats */}
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((stat) => (
                <div
                  key={stat.title}
                  className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-gray-500">
                      {stat.title}
                    </p>
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F5F0FF] text-xl text-[#7547C8]">
                      {stat.icon}
                    </span>
                  </div>

                  <div className="mt-4 flex items-end gap-3">
                    <p className="text-3xl font-bold">{stat.value}</p>
                    <span className="mb-1 text-xs font-semibold text-green-600">
                      {stat.change}
                    </span>
                  </div>

                  <p className="mt-2 text-xs text-gray-400">
                    {stat.description}
                  </p>
                </div>
              ))}
            </section>

            {/* Chart and summary */}
            <section className="grid gap-6 xl:grid-cols-3">
              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm xl:col-span-2">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <SectionTitle
                    title="Call Overview"
                    subtitle="Your incoming call activity this week"
                  />
                  <select className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-600 outline-none">
                    <option>This week</option>
                    <option>This month</option>
                  </select>
                </div>

                <div className="mt-8 flex h-56 items-end justify-between gap-3 border-b border-gray-100 pb-2">
                  {weeklyCalls.map((item) => (
                    <div
                      key={item.day}
                      className="flex h-full flex-1 flex-col items-center justify-end gap-3"
                    >
                      <div className="flex h-full w-full items-end justify-center">
                        <div
                          className="w-full max-w-12 rounded-t-lg bg-[#DCCBFA] transition hover:bg-[#7547C8]"
                          style={{ height: `${item.value}%` }}
                          title={`${item.value} calls`}
                        />
                      </div>
                      <span className="text-xs text-gray-400">
                        {item.day}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-5 flex items-center gap-2 text-sm text-gray-500">
                  <span className="h-3 w-3 rounded-sm bg-[#DCCBFA]" />
                  Incoming calls
                </div>
              </div>

              <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
                <SectionTitle
                  title="Appointment Summary"
                  subtitle="Your booking performance"
                />

                <div className="mt-7 space-y-6">
                  <div>
                    <div className="mb-2 flex justify-between text-sm">
                      <span className="text-gray-500">Confirmed</span>
                      <span className="font-semibold">68</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                      <div className="h-full w-[79%] rounded-full bg-[#7547C8]" />
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 flex justify-between text-sm">
                      <span className="text-gray-500">Pending</span>
                      <span className="font-semibold">12</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                      <div className="h-full w-[35%] rounded-full bg-amber-400" />
                    </div>
                  </div>

                  <div>
                    <div className="mb-2 flex justify-between text-sm">
                      <span className="text-gray-500">Cancelled</span>
                      <span className="font-semibold">6</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                      <div className="h-full w-[18%] rounded-full bg-red-400" />
                    </div>
                  </div>
                </div>

                <a
                  href="#appointments"
                  className="mt-8 inline-block text-sm font-semibold text-[#7547C8]"
                >
                  View appointments →
                </a>
              </div>
            </section>

            {/* Appointments */}
            <section
              id="appointments"
              className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 p-6">
                <SectionTitle
                  title="Upcoming Appointments"
                  subtitle="Keep track of your latest bookings"
                />
                <a
                  href="#appointments"
                  className="text-sm font-semibold text-[#7547C8]"
                >
                  View all →
                </a>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full min-w-[750px] text-left text-sm">
                  <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-400">
                    <tr>
                      <th className="px-6 py-4 font-semibold">Customer</th>
                      <th className="px-6 py-4 font-semibold">Service</th>
                      <th className="px-6 py-4 font-semibold">Date & Time</th>
                      <th className="px-6 py-4 font-semibold">Staff</th>
                      <th className="px-6 py-4 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {appointments.map((appointment) => (
                      <tr key={`${appointment.name}-${appointment.time}`}>
                        <td className="px-6 py-4 font-semibold">
                          {appointment.name}
                        </td>
                        <td className="px-6 py-4 text-gray-500">
                          {appointment.service}
                        </td>
                        <td className="px-6 py-4 text-gray-500">
                          {appointment.date}
                          <br />
                          <span className="text-xs">{appointment.time}</span>
                        </td>
                        <td className="px-6 py-4 text-gray-500">
                          {appointment.staff}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${
                              appointment.status === "Confirmed"
                                ? "bg-green-50 text-green-700"
                                : "bg-amber-50 text-amber-700"
                            }`}
                          >
                            {appointment.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Recent calls */}
            <section
              id="calls"
              className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 p-6">
                <SectionTitle
                  title="Recent Calls"
                  subtitle="Latest conversations handled by your AI receptionist"
                />
                <a
                  href="#calls"
                  className="text-sm font-semibold text-[#7547C8]"
                >
                  View all calls →
                </a>
              </div>

              <div className="divide-y divide-gray-100">
                {calls.map((call) => (
                  <div
                    key={`${call.name}-${call.time}`}
                    className="flex flex-wrap items-center justify-between gap-4 px-6 py-4"
                  >
                    <div>
                      <p className="font-semibold">{call.name}</p>
                      <p className="mt-1 text-xs text-gray-500">
                        {call.type}
                      </p>
                    </div>

                    <p className="text-sm text-gray-500">{call.time}</p>
                    <p className="text-sm text-gray-500">{call.duration}</p>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        call.result === "Successful"
                          ? "bg-green-50 text-green-700"
                          : "bg-blue-50 text-blue-700"
                      }`}
                    >
                      {call.result}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* Footer */}
            <footer className="flex flex-col justify-between gap-2 border-t border-gray-200 py-5 text-xs text-gray-400 sm:flex-row">
              <p>© 2026 AI FrontDesk. All rights reserved.</p>
              <p>Intelligent reception. Better business.</p>
            </footer>
          </div>
        </div>
      </div>
    </main>
  );
}
