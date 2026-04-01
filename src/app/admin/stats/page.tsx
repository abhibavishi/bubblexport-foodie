'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';
import {
  DollarSign,
  ShoppingBag,
  TrendingUp,
  Users,
  Star,
  Calendar,
} from 'lucide-react';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { createClient } from '@/lib/supabase/client';
import { formatPrice } from '@/lib/utils';

interface DailyStats {
  date: string;
  revenue: number;
  orders: number;
}

interface TopItem {
  name: string;
  count: number;
  revenue: number;
}

export default function AdminStatsPage() {
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState('7');
  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalOrders: 0,
    avgOrderValue: 0,
    completedOrders: 0,
  });
  const [dailyStats, setDailyStats] = useState<DailyStats[]>([]);
  const [topItems, setTopItems] = useState<TopItem[]>([]);
  const [statusBreakdown, setStatusBreakdown] = useState<{ status: string; count: number }[]>([]);

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      const supabase = createClient();
      const days = parseInt(period);
      const startDate = startOfDay(subDays(new Date(), days - 1));
      const endDate = endOfDay(new Date());

      // Fetch orders for the period
      const { data: orders } = await supabase
        .from('orders')
        .select('*')
        .gte('created_at', startDate.toISOString())
        .lte('created_at', endDate.toISOString());

      if (orders) {
        const totalRevenue = orders.reduce((sum, o) => sum + Number(o.total), 0);
        const completedOrders = orders.filter((o) => o.status === 'delivered').length;

        setStats({
          totalRevenue,
          totalOrders: orders.length,
          avgOrderValue: orders.length > 0 ? totalRevenue / orders.length : 0,
          completedOrders,
        });

        // Calculate daily stats
        const dailyMap = new Map<string, { revenue: number; orders: number }>();
        for (let i = 0; i < days; i++) {
          const date = format(subDays(new Date(), days - 1 - i), 'yyyy-MM-dd');
          dailyMap.set(date, { revenue: 0, orders: 0 });
        }

        orders.forEach((order) => {
          const date = format(new Date(order.created_at), 'yyyy-MM-dd');
          const existing = dailyMap.get(date);
          if (existing) {
            existing.revenue += Number(order.total);
            existing.orders += 1;
          }
        });

        setDailyStats(
          Array.from(dailyMap.entries()).map(([date, data]) => ({
            date,
            ...data,
          }))
        );

        // Status breakdown
        const statusMap = new Map<string, number>();
        orders.forEach((order) => {
          statusMap.set(order.status, (statusMap.get(order.status) || 0) + 1);
        });
        setStatusBreakdown(
          Array.from(statusMap.entries()).map(([status, count]) => ({ status, count }))
        );
      }

      // Fetch top items
      const { data: orderItems } = await supabase
        .from('order_items')
        .select('name, quantity, total_price, order_id')
        .gte('created_at', startDate.toISOString());

      if (orderItems) {
        const itemMap = new Map<string, { count: number; revenue: number }>();
        orderItems.forEach((item) => {
          const existing = itemMap.get(item.name) || { count: 0, revenue: 0 };
          existing.count += item.quantity;
          existing.revenue += Number(item.total_price);
          itemMap.set(item.name, existing);
        });

        setTopItems(
          Array.from(itemMap.entries())
            .map(([name, data]) => ({ name, ...data }))
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 5)
        );
      }

      setLoading(false);
    };

    fetchStats();
  }, [period]);

  const maxDailyRevenue = Math.max(...dailyStats.map((d) => d.revenue), 1);
  const maxDailyOrders = Math.max(...dailyStats.map((d) => d.orders), 1);

  const getStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      placed: 'Placed',
      preparing: 'Preparing',
      on_the_way: 'On the Way',
      delivered: 'Delivered',
      cancelled: 'Cancelled',
    };
    return labels[status] || status;
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      placed: 'bg-blue-500',
      preparing: 'bg-yellow-500',
      on_the_way: 'bg-purple-500',
      delivered: 'bg-green-500',
      cancelled: 'bg-red-500',
    };
    return colors[status] || 'bg-gray-500';
  };

  return (
    <div className="space-y-6">
      {/* Period Selector */}
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Analytics Overview</h2>
        <Select value={period} onValueChange={setPeriod}>
          <SelectTrigger className="w-[180px]">
            <Calendar className="h-4 w-4 mr-2" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="7">Last 7 days</SelectItem>
            <SelectItem value="14">Last 14 days</SelectItem>
            <SelectItem value="30">Last 30 days</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {[
          {
            title: 'Total Revenue',
            value: formatPrice(stats.totalRevenue),
            icon: DollarSign,
            description: `Last ${period} days`,
          },
          {
            title: 'Total Orders',
            value: stats.totalOrders.toString(),
            icon: ShoppingBag,
            description: `Last ${period} days`,
          },
          {
            title: 'Avg. Order Value',
            value: formatPrice(stats.avgOrderValue),
            icon: TrendingUp,
            description: 'Per order',
          },
          {
            title: 'Completed Orders',
            value: stats.completedOrders.toString(),
            icon: Users,
            description: `${Math.round((stats.completedOrders / (stats.totalOrders || 1)) * 100)}% completion rate`,
          },
        ].map((card, i) => (
          <motion.div
            key={card.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
                <card.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                {loading ? (
                  <Skeleton className="h-8 w-24" />
                ) : (
                  <>
                    <div className="text-2xl font-bold">{card.value}</div>
                    <p className="text-xs text-muted-foreground">{card.description}</p>
                  </>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Daily Revenue Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Daily Revenue</CardTitle>
            <CardDescription>Revenue breakdown by day</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-2">
                {Array.from({ length: 7 }).map((_, i) => (
                  <Skeleton key={i} className="h-8 w-full" />
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {dailyStats.map((day) => (
                  <div key={day.date} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        {format(new Date(day.date), 'MMM d')}
                      </span>
                      <span className="font-medium">{formatPrice(day.revenue)}</span>
                    </div>
                    <Progress
                      value={(day.revenue / maxDailyRevenue) * 100}
                      className="h-2"
                    />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Daily Orders Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Daily Orders</CardTitle>
            <CardDescription>Order count by day</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-2">
                {Array.from({ length: 7 }).map((_, i) => (
                  <Skeleton key={i} className="h-8 w-full" />
                ))}
              </div>
            ) : (
              <div className="space-y-3">
                {dailyStats.map((day) => (
                  <div key={day.date} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        {format(new Date(day.date), 'MMM d')}
                      </span>
                      <span className="font-medium">{day.orders} orders</span>
                    </div>
                    <Progress
                      value={(day.orders / maxDailyOrders) * 100}
                      className="h-2"
                    />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Items */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-orange-500" />
              Top Selling Items
            </CardTitle>
            <CardDescription>Best performers by revenue</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))}
              </div>
            ) : topItems.length === 0 ? (
              <p className="text-center text-muted-foreground py-4">No data yet</p>
            ) : (
              <div className="space-y-4">
                {topItems.map((item, index) => (
                  <div
                    key={item.name}
                    className="flex items-center justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-lg font-bold text-muted-foreground">
                        #{index + 1}
                      </span>
                      <div>
                        <p className="font-medium">{item.name}</p>
                        <p className="text-sm text-muted-foreground">
                          {item.count} sold
                        </p>
                      </div>
                    </div>
                    <span className="font-semibold text-orange-500">
                      {formatPrice(item.revenue)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Order Status Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>Order Status Breakdown</CardTitle>
            <CardDescription>Distribution of order statuses</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="space-y-4">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-8 w-full" />
                ))}
              </div>
            ) : statusBreakdown.length === 0 ? (
              <p className="text-center text-muted-foreground py-4">No orders yet</p>
            ) : (
              <div className="space-y-4">
                {statusBreakdown.map((item) => {
                  const percentage = Math.round(
                    (item.count / stats.totalOrders) * 100
                  );
                  return (
                    <div key={item.status} className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-3 h-3 rounded-full ${getStatusColor(
                              item.status
                            )}`}
                          />
                          <span>{getStatusLabel(item.status)}</span>
                        </div>
                        <span className="font-medium">
                          {item.count} ({percentage}%)
                        </span>
                      </div>
                      <Progress value={percentage} className="h-2" />
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
