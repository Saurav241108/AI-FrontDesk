
import { connection } from "next/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/utils/supabase/server";
import DashboardMobileSidebar from "@/components/dashboard-mobile-sidebar";

export const instant = false;

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();

  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login");
  }

  const displayName =
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    user.email?.split("@")[0] ||
    "Business Owner";

  const initials = displayName
    .split(" ")
    .map((part: string) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  async function handleLogout() {
    "use server";

    const supabase = await createClient();
    await supabase.auth.signOut();

    redirect("/login");
  }

  return (
    <main className="min-h-screen bg-[#F8F7FC] text-[#17152F]">
      <div className="flex min-h-screen">

        {/* Desktop Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-gray-100 bg-white px-5 py-7 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:overflow-y-auto">

          <Link
            href="/dashboard"
            className="mb-10 text-2xl font-bold tracking-tight text-[#17152F]"
          >
            AI FrontDesk<span className="text-[#7547C8]">.</span>
          </Link>

          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Workspace
          </p>

          <nav className="space-y-2">
            <Link
              href="/dashboard"
              className="flex items-center gap-3 rounded-xl px-4 py-3 font-medium text-gray-600 transition hover:bg-[#F3EDFF] hover:text-[#7547C8]"
            >
              <span>▦</span>
              Overview
            </Link>

            <Link
              href="/dashboard/appointments"
              className="flex items-center gap-3 rounded-xl px-4 py-3 font-medium text-gray-600 transition hover:bg-[#F3EDFF] hover:text-[#7547C8]"
            >
              <span>▣</span>
              Appointments
            </Link>

            <Link
              href="/dashboard#calls"
              className="flex items-center gap-3 rounded-xl px-4 py-3 font-medium text-gray-600 transition hover:bg-[#F3EDFF] hover:text-[#7547C8]"
            >
              <span>☎</span>
              Call Logs
            </Link>

            <Link
              href="/dashboard#activity"
              className="flex items-center gap-3 rounded-xl px-4 py-3 font-medium text-gray-600 transition hover:bg-[#F3EDFF] hover:text-[#7547C8]"
            >
              <span>✦</span>
              AI Activity
            </Link>
          </nav>

          <p className="mb-3 mt-9 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Management
          </p>

          <nav className="space-y-2">
            <Link
              href="/dashboard#services"
              className="flex items-center gap-3 rounded-xl px-4 py-3 font-medium text-gray-600 transition hover:bg-[#F3EDFF] hover:text-[#7547C8]"
            >
              <span>◇</span>
              Services & Staff
            </Link>

            <Link
              href="/dashboard#settings"
              className="flex items-center gap-3 rounded-xl px-4 py-3 font-medium text-gray-600 transition hover:bg-[#F3EDFF] hover:text-[#7547C8]"
            >
              <span>⚙</span>
              Settings
            </Link>
          </nav>

          {/* AI Status */}
          <div className="mt-auto rounded-2xl bg-[#F7F3FF] p-4">
            <div className="mb-2 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-green-500" />
              <p className="text-sm font-semibold text-gray-800">
                AI Receptionist Active
              </p>
            </div>

            <p className="text-xs leading-5 text-gray-600">
              Your AI assistant is ready to handle incoming calls.
            </p>
          </div>

          {/* Logout */}
          <form action={handleLogout} className="mt-5">
            <button
              type="submit"
              className="flex w-full items-center gap-3 rounded-xl border border-red-100 px-4 py-3 font-semibold text-red-600 transition hover:bg-red-50"
            >
              <span>↪</span>
              Logout
            </button>
          </form>
        </aside>

        {/* Main Area */}
        <div className="min-w-0 flex-1">

          {/* Shared Header */}
          <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-gray-100 bg-white px-4 sm:px-5 md:px-8">

            <div className="flex min-w-0 items-center gap-3">

              <DashboardMobileSidebar
                handleLogout={handleLogout}
              />

              <div>
                <p className="text-xs text-gray-500">
                  AI FrontDesk / Workspace
                </p>

                <h1 className="text-lg font-bold text-[#17152F]">
                  Business Dashboard
                </h1>
              </div>
            </div>

            {/* Owner Profile */}
            <div className="flex items-center gap-3 border-l border-gray-200 pl-4">

              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F0E8FF] font-bold text-[#7547C8]">
                {initials}
              </div>

              <div className="hidden sm:block">
                <p className="text-sm font-semibold text-[#17152F]">
                  {displayName}
                </p>

                <p className="text-xs text-gray-500">
                  Business Owner
                </p>
              </div>
            </div>
          </header>

          {/* Individual Dashboard Pages */}
          <div className="min-h-[calc(100vh-80px)]">
            {children}
          </div>

        </div>
      </div>
    </main>
  );
}
