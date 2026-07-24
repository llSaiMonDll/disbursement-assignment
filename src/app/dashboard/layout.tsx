"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";

interface User {
  userId: string;
  username: string;
  displayName: string;
  role: string;
}

const roleLabels: Record<string, string> = {
  REQUESTER: "Requester",
  MANAGER: "Manager",
  FINANCE: "Finance",
  ADMIN: "Admin",
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [pendingCount, setPendingCount] = useState(0);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const userRaw = localStorage.getItem("user");
    if (!token) {
      router.push("/login");
      return;
    }
    if (userRaw) {
      try {
        setUser(JSON.parse(userRaw));
      } catch {
        router.push("/login");
      }
    }
  }, [router]);

  useEffect(() => {
    if (user?.role === "MANAGER") {
      fetch("/api/requests/pending-approval", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
        },
      })
        .then((r) => r.json())
        .then((data) => {
          if (Array.isArray(data)) setPendingCount(data.length);
        })
        .catch(() => {});
    }
  }, [user]);

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  }

  const isActive = (path: string) =>
    pathname?.startsWith(path) ? "bg-slate-700 text-white" : "text-slate-300 hover:bg-slate-700 hover:text-white";

  return (
    <div className="flex h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-800 flex flex-col flex-shrink-0">
        <div className="p-6">
          <h2 className="text-xl font-bold text-white">Disbursement</h2>
        </div>
        <nav className="flex-1 px-3 space-y-1">
          <Link
            href="/dashboard/requests"
            className={`block px-4 py-2 rounded-lg text-sm font-medium transition ${isActive("/dashboard/requests")}`}
          >
            My Requests
          </Link>
          {user?.role === "MANAGER" && (
            <Link
              href="/dashboard/approvals"
              className={`flex items-center justify-between px-4 py-2 rounded-lg text-sm font-medium transition ${isActive("/dashboard/approvals")}`}
            >
              <span>Pending Approvals</span>
              {pendingCount > 0 && (
                <span className="bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                  {pendingCount}
                </span>
              )}
            </Link>
          )}
          {user?.role === "FINANCE" && (
            <Link
              href="/dashboard/finance"
              className={`block px-4 py-2 rounded-lg text-sm font-medium transition ${isActive("/dashboard/finance")}`}
            >
              Finance Queue
            </Link>
          )}
          {user?.role === "ADMIN" && (
            <>
              <Link
                href="/dashboard/admin/users"
                className={`block px-4 py-2 rounded-lg text-sm font-medium transition ${isActive("/dashboard/admin/users")}`}
              >
                Users
              </Link>
              <Link
                href="/dashboard/admin/settings"
                className={`block px-4 py-2 rounded-lg text-sm font-medium transition ${isActive("/dashboard/admin/settings")}`}
              >
                Settings
              </Link>
              <Link
                href="/dashboard/admin/audit"
                className={`block px-4 py-2 rounded-lg text-sm font-medium transition ${isActive("/dashboard/admin/audit")}`}
              >
                Audit Log
              </Link>
            </>
          )}
        </nav>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <header className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between flex-shrink-0">
          <div className="text-sm text-slate-500">
            {user && (
              <span>
                <span className="font-medium text-slate-900">{user.displayName}</span>
                <span className="mx-2 text-slate-300">|</span>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800">
                  {roleLabels[user.role] || user.role}
                </span>
              </span>
            )}
          </div>
          <button
            onClick={handleLogout}
            className="text-sm text-slate-600 hover:text-red-600 font-medium transition"
          >
            Logout
          </button>
        </header>
        {/* Page content */}
        <main className="flex-1 overflow-auto p-6">{children}</main>
      </div>
    </div>
  );
}
