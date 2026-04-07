import {
  TrendingUp,
  Package,
  ShoppingCart,
  DollarSign,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import SalesTrendChart from "@/components/admin/SalesTrendChart";
import TopProductsChart from "@/components/admin/TopProductsChart";
import type { MonthlyRevenue, TopProduct } from "@/types";

async function getDashboardData() {
  const supabase = await createClient();

  // Limit sales fetch to last 6 months to avoid full table scan (A1)
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

  const [
    { count: totalProducts },
    { count: activeProducts },
    { count: totalSalesCount, data: totalRevenueData },
    { data: salesData },
  ] = await Promise.all([
    supabase
      .from("products")
      .select("*", { count: "exact", head: true }),
    supabase
      .from("products")
      .select("*", { count: "exact", head: true })
      .eq("active", true),
    // All-time aggregates (count + sum) without loading full rows
    supabase
      .from("sales")
      .select("total_price", { count: "exact" }),
    // Last 6 months only — for charts
    supabase
      .from("sales")
      .select("total_price, sold_at, product_name")
      .gte("sold_at", sixMonthsAgo.toISOString())
      .order("sold_at", { ascending: true }),
  ]);

  const totalRevenue =
    totalRevenueData?.reduce((sum, s) => sum + Number(s.total_price), 0) ?? 0;
  const totalSales = totalSalesCount ?? 0;

  // Monthly revenue for chart (last 6 months)
  const monthlyMap: Record<string, { revenue: number; sales: number }> = {};
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = d.toLocaleDateString("pt-BR", { month: "short", year: "2-digit" });
    monthlyMap[key] = { revenue: 0, sales: 0 };
  }

  salesData?.forEach((sale) => {
    const d = new Date(sale.sold_at);
    const key = d.toLocaleDateString("pt-BR", { month: "short", year: "2-digit" });
    if (monthlyMap[key]) {
      monthlyMap[key].revenue += Number(sale.total_price);
      monthlyMap[key].sales += 1;
    }
  });

  const monthlyRevenue: MonthlyRevenue[] = Object.entries(monthlyMap).map(
    ([month, v]) => ({ month, ...v })
  );

  // Top products
  const productMap: Record<string, { total_sold: number; total_revenue: number }> = {};
  salesData?.forEach((sale) => {
    if (!productMap[sale.product_name]) {
      productMap[sale.product_name] = { total_sold: 0, total_revenue: 0 };
    }
    productMap[sale.product_name].total_sold += 1;
    productMap[sale.product_name].total_revenue += Number(sale.total_price);
  });

  const topProducts: TopProduct[] = Object.entries(productMap)
    .map(([product_name, v]) => ({ product_name, ...v }))
    .sort((a, b) => b.total_revenue - a.total_revenue)
    .slice(0, 5);

  return {
    totalRevenue,
    totalSales,
    totalProducts: totalProducts ?? 0,
    activeProducts: activeProducts ?? 0,
    monthlyRevenue,
    topProducts,
  };
}

export default async function DashboardPage() {
  const data = await getDashboardData();

  const stats = [
    {
      label: "Receita Total",
      value: new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
      }).format(data.totalRevenue),
      icon: DollarSign,
      sub: "todas as vendas",
    },
    {
      label: "Total de Vendas",
      value: data.totalSales.toString(),
      icon: ShoppingCart,
      sub: "todas as vendas",
    },
    {
      label: "Produtos Ativos",
      value: data.activeProducts.toString(),
      icon: Package,
      sub: `de ${data.totalProducts} cadastrados`,
    },
    {
      label: "Ticket Médio",
      value:
        data.totalSales > 0
          ? new Intl.NumberFormat("pt-BR", {
              style: "currency",
              currency: "BRL",
            }).format(data.totalRevenue / data.totalSales)
          : "R$ 0,00",
      icon: TrendingUp,
      sub: "por venda",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground">Visão geral das vendas</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, sub }) => (
          <Card key={label}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {label}
              </CardTitle>
              <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{value}</p>
              <p className="text-xs text-muted-foreground mt-1">{sub}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <SalesTrendChart data={data.monthlyRevenue} />
        <TopProductsChart data={data.topProducts} />
      </div>
    </div>
  );
}
