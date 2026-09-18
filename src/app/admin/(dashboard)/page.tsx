import React from "react";
import { getDashboardStatsAction } from "@/actions/admin";
import { DashboardClient } from "@/components/admin/dashboard/DashboardClient";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ range?: string }>;
}) {
  const resolvedParams = await searchParams;
  const currentRange = resolvedParams.range || "7d";

  const res = await getDashboardStatsAction(currentRange);
  const stats = res.data || {
    totalRevenue: 0,
    revenueGrowth: "+0.0%",
    totalOrders: 0,
    ordersGrowth: "+0.0%",
    totalProducts: 0,
    productsGrowth: "+0.0%",
    totalCustomers: 0,
    customersGrowth: "+0.0%",
    salesOverview: [],
    topSellingProducts: [],
    recentOrders: [],
    lowStockVariants: [],
    recentCustomers: [],
    activityFeed: [],
  };

  return (
    <DashboardClient
      initialStats={JSON.parse(JSON.stringify(stats))}
      initialRange={currentRange}
    />
  );
}
