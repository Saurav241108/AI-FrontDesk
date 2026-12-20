
"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";

type DashboardMobileSidebarProps = {
  handleLogout: () => Promise<void>;
};

export default function DashboardMobileSidebar({
  handleLogout,
}: DashboardMobileSidebarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const menu = (
    <div
      className="fixed inset-0 z-[9999] lg:hidden"
      aria-label="Mobile navigation"
    >
      {/* Background overlay */}
      <button
        type="button"
        aria-label="Close navigation menu"
        onClick={() => setIsOpen(false)}
        className="absolute inset-0 h-full w-full bg-black/50"
      />

      {/* Sidebar drawer */}
      <aside
        id="dashboard-mobile-navigation"
        role="dialog"
        aria-modal="true"
        aria-label="Dashboard navigation"
        className="absolute inset-y-0 left-0 flex h-[100dvh] w-[min(300px,85vw)] flex-col overflow-y-auto overscroll-contain bg-white px-5 py-6 shadow-2xl"
      >
        {/* Logo and close button */}
        <div className="mb-10 flex shrink-0 items-center justify-between">
          <Link
            href="/dashboard"
            onClick={() => setIsOpen(false)}
            className="text-2xl font-bold tracking-tight text-[#17152F]"
          >
            AI FrontDesk<span className="text-[#7547C8]">.</span>
          </Link>

          <button
            type="button"
            onClick={() => setIsOpen(false)}
            aria-label="Close navigation menu"
            className="rounded-lg px-3 py-2 text-2xl text-gray-500 hover:bg-gray-100"
          >
            ×
          </button>
        </div>

        {/* Workspace */}
        <p className="mb-3 shrink-0 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
          Workspace
        </p>

        <nav className="shrink-0 space-y-2">
          <Link
            href="/dashboard"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 rounded-xl bg-[#F3EDFF] px-4 py-3 font-semibold text-[#7547C8]"
          >
            <span>▦</span>
            Overview
          </Link>

          <a
            href="/dashboard#appointments"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-gray-600 transition hover:bg-gray-50"
          >
            <span>▣</span>
            Appointments
          </a>

          <a
            href="/dashboard#calls"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-gray-600 transition hover:bg-gray-50"
          >
            <span>☎</span>
            Call Logs
          </a>

          <a
            href="/dashboard#activity"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-gray-600 transition hover:bg-gray-50"
          >
            <span>✦</span>
            AI Activity
          </a>
        </nav>

        {/* Management */}
        <p className="mb-3 mt-9 shrink-0 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
          Management
        </p>

        <nav className="shrink-0 space-y-2">
          <a
            href="/dashboard#services"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-gray-600 transition hover:bg-gray-50"
          >
            <span>◇</span>
            Services & Staff
          </a>

          <a
            href="/dashboard#settings"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-gray-600 transition hover:bg-gray-50"
          >
            <span>⚙</span>
            Settings
          </a>
        </nav>

        {/* AI status */}
        <div className="mt-9 rounded-2xl bg-[#F7F3FF] p-4">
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
        <div className="mt-auto border-t border-gray-100 pt-6">
          <form action={handleLogout}>
            <button
              type="submit"
              className="flex w-full items-center gap-3 rounded-xl border border-red-100 px-4 py-3 font-semibold text-red-600 transition hover:bg-red-50"
            >
              <span>↪</span>
              Logout
            </button>
          </form>
        </div>
      </aside>
    </div>
  );

  return (
    <>
      {/* Hamburger button */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label="Open navigation menu"
        aria-expanded={isOpen}
        aria-controls="dashboard-mobile-navigation"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-200 text-xl text-[#7547C8] transition hover:bg-purple-50 lg:hidden"
      >
        ☰
      </button>

      {/* Render menu outside the sticky header */}
      {mounted && isOpen && createPortal(menu, document.body)}
    </>
  );
}
