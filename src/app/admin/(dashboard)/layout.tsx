import React from "react";
import { getSession } from "@/lib/auth";
import { connectDB } from "@/lib/db";
import { Order } from "@/models/Order";
import { Notification } from "@/models/Notification";
import { logoutAction } from "@/actions/auth";
import { markAllAdminNotificationsReadAction } from "@/actions/notification";
import { AdminThemeProvider } from "@/components/admin/AdminThemeProvider";
import { AdminShell } from "@/components/admin/AdminShell";
import { redirect } from "next/navigation";

async function handleLogout() {
  "use server";
  await logoutAction();
  redirect("/admin/login");
}

async function handleMarkAllNotificationsRead() {
  "use server";
  await markAllAdminNotificationsReadAction();
}

export default async function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    redirect("/admin/login");
  }

  await connectDB();

  // Fetch real-time sidebar badge counts
  const [totalOrdersCount, pendingOrdersCount, processingOrdersCount, unreadNotifsCount, recentNotifications] =
    await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ orderStatus: "PENDING" }),
      Order.countDocuments({ orderStatus: "PROCESSING" }),
      Notification.countDocuments({ target: "ADMIN", read: false }),
      Notification.find({ target: "ADMIN" }).sort({ createdAt: -1 }).limit(10).lean(),
    ]);

  const serializedNotifications = recentNotifications.map((n) => ({
    ...n,
    _id: (n._id as any).toString(),
  }));

  return (
    <AdminThemeProvider>
      <AdminShell
        session={{
          name: session.name,
          email: session.email,
          role: session.role,
        }}
        orderCounts={{
          all: totalOrdersCount,
          pending: pendingOrdersCount,
          processing: processingOrdersCount,
        }}
        unreadNotificationsCount={unreadNotifsCount}
        recentNotifications={JSON.parse(JSON.stringify(serializedNotifications))}
        logoutAction={handleLogout}
        markAllNotificationsReadAction={handleMarkAllNotificationsRead}
      >
        {children}
      </AdminShell>
    </AdminThemeProvider>
  );
}
