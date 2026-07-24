"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function DashboardHomePage() {
  const router = useRouter();

  useEffect(() => {
    const userRaw = localStorage.getItem("user");
    if (!userRaw) {
      router.push("/login");
      return;
    }
    try {
      const user = JSON.parse(userRaw);
      switch (user.role) {
        case "REQUESTER":
          router.push("/dashboard/requests");
          break;
        case "MANAGER":
          router.push("/dashboard/approvals");
          break;
        case "FINANCE":
          router.push("/dashboard/finance");
          break;
        case "ADMIN":
          router.push("/dashboard/admin/users");
          break;
        default:
          router.push("/dashboard/requests");
      }
    } catch {
      router.push("/login");
    }
  }, [router]);

  return (
    <div className="flex items-center justify-center h-full text-slate-500">
      Redirecting...
    </div>
  );
}
