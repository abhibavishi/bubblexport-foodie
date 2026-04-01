'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  DollarSign,
  ShoppingBag,
  TrendingUp,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { createClient } from '@/lib/supabase/client';
import { formatPrice, formatDate, getOrderStatusColor, getOrderStatusLabel } from '@/lib/utils';
import { Order } from '@/types';

interface Stats {
  todayRevenue: number;
  todayOrders: number;
  pendingOrders: number;
  avgOrderValue: number;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      const supabase = createClient();
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      // Fetch today's orders for stats
      const { data: todayOrdersData } = await supabase
        .from('orders')
        .select('*')
        .gte('created_at', today.toISOString());

      // Fetch pending orders count
      const { count: pendingCount } = await supabase
        .from('orders')
        .select('*', { count: 'exact', head: true })
        .in('status', ['placed', 'preparing']);

      // Fetch recent orders
      const { data: recentOrdersData } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(5);

      if (todayOrdersData) {
        const todayRevenue = todayOrdersData.reduce((sum, order) => sum + Number(order.total), 0);
        const avgOrderValue = todayOrdersData.length > 0 ? todayRevenue / todayOrdersData.length : 0;

        setStats({
          todayRevenue,
          todayOrders: todayOrdersData.length,
          pendingOrders: pendingCount || 0,
          avgOrderValue,
        });
      }

      if (recentOrdersData) {
        setRecentOrders(recentOrdersData);
      }

      setLoading(false);
    };

    fetchData();

    // Subscribe to new orders
    const supabase = createClient();
    const channel = supabase
      .channel('admin-orders')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
        },
        () => {
          fetchData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const statsCards = [
    {
      title: "Today's Revenue",
      value: stats ? formatPrice(stats.todayRevenue) : '-',
      description: 'Total revenue today',
      icon: DollarSign,
      trend: '+12.5%',
      trendUp: true,
    },
    {
      title: "Today's Orders",
      value: stats?.todayOrders.toString() || '-',
      description: 'Orders placed today',
      icon: ShoppingBag,
      trend: '+8.2%',
      trendUp: true,
    },
    {
      title: 'Pending Orders',
      value: stats?.pendingOrders.toString() || '-',
      description: 'Orders to fulfill',
      icon: Clock,
      trend: '-3',
      trendUp: false,
    },
    {
      title: 'Avg. Order Value',
      value: stats ? formatPrice(stats.avgOrderValue) : '-',
      description: 'Average order today',
      icon: TrendingUp,
      trend: '+5.1%',
      trendUp: true,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statsCards.map((stat, index) => (
          <motion.div
            key={stat.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
                <stat.icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                {loading ? (
                  <Skeleton className="h-8 w-24" />
                ) : (
                  <>
                    <div className="text-2xl font-bold">{stat.value}</div>
                    <p className="text-xs text-muted-foreground flex items-center gap-1">
                      {stat.trendUp ? (
                        <ArrowUpRight className="h-3 w-3 text-green-500" />
                      ) : (
                        <ArrowDownRight className="h-3 w-3 text-red-500" />
                      )}
                      <span className={stat.trendUp ? 'text-green-500' : 'text-red-500'}>
                        {stat.trend}
                      </span>{' '}
                      {stat.description}
                    </p>
                  </>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Recent Orders */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Recent Orders</CardTitle>
            <CardDescription>Latest orders from customers</CardDescription>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/orders">View All</Link>
          </Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center justify-between">
                  <Skeleton className="h-12 w-full" />
                </div>
              ))}
            </div>
          ) : recentOrders.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No orders yet</p>
          ) : (
            <div className="space-y-4">
              {recentOrders.map((order) => (
                <Link
                  key={order.id}
                  href={`/admin/orders?order=${order.id}`}
                  className="flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <span className="font-medium">#{order.id.slice(0, 8)}</span>
                      <Badge className={getOrderStatusColor(order.status)}>
                        {getOrderStatusLabel(order.status)}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {order.customer_name} &bull; {formatDate(order.created_at)}
                    </p>
                  </div>
                  <span className="font-semibold">{formatPrice(order.total)}</span>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
