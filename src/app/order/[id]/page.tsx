'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ClipboardList,
  ChefHat,
  Bike,
  CheckCircle2,
  XCircle,
  Clock,
  MapPin,
  ShoppingBag,
  Phone,
  Mail,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { createClient } from '@/lib/supabase/client';
import { formatPrice, formatDate, getOrderStatusColor, getOrderStatusLabel } from '@/lib/utils';
import { Order, OrderItem, OrderStatus } from '@/types';

const statusSteps: { status: OrderStatus; label: string; icon: typeof ClipboardList }[] = [
  { status: 'placed', label: 'Order Placed', icon: ClipboardList },
  { status: 'preparing', label: 'Preparing', icon: ChefHat },
  { status: 'on_the_way', label: 'On the Way', icon: Bike },
  { status: 'delivered', label: 'Delivered', icon: CheckCircle2 },
];

export default function OrderTrackingPage() {
  const params = useParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = createClient();

    const fetchOrder = async () => {
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .select('*')
        .eq('id', params.id)
        .single();

      if (orderError) {
        console.error('Error fetching order:', orderError);
        setLoading(false);
        return;
      }

      setOrder(orderData);

      const { data: itemsData } = await supabase
        .from('order_items')
        .select('*')
        .eq('order_id', params.id);

      if (itemsData) setOrderItems(itemsData);
      setLoading(false);
    };

    fetchOrder();

    // Subscribe to realtime updates
    const channel = supabase
      .channel(`order-${params.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
          filter: `id=eq.${params.id}`,
        },
        (payload) => {
          setOrder(payload.new as Order);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [params.id]);

  const getStatusProgress = () => {
    if (!order) return 0;
    if (order.status === 'cancelled') return 0;
    const stepIndex = statusSteps.findIndex((s) => s.status === order.status);
    return ((stepIndex + 1) / statusSteps.length) * 100;
  };

  const getCurrentStepIndex = () => {
    if (!order) return -1;
    return statusSteps.findIndex((s) => s.status === order.status);
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <Skeleton className="h-10 w-64 mb-8" />
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardContent className="p-6">
                <Skeleton className="h-4 w-full mb-4" />
                <div className="flex justify-between">
                  {Array.from({ length: 4 }).map((_, i) => (
                    <Skeleton key={i} className="h-20 w-20 rounded-full" />
                  ))}
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6 space-y-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full" />
                ))}
              </CardContent>
            </Card>
          </div>
          <Card>
            <CardContent className="p-6">
              <Skeleton className="h-48 w-full" />
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <XCircle className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
        <h1 className="text-2xl font-bold mb-2">Order Not Found</h1>
        <p className="text-muted-foreground mb-6">
          We couldn&apos;t find this order. It may have been removed or the link is incorrect.
        </p>
        <Button asChild>
          <Link href="/menu">Browse Menu</Link>
        </Button>
      </div>
    );
  }

  const currentStepIndex = getCurrentStepIndex();

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-wrap items-center gap-4 mb-2">
          <h1 className="text-3xl font-bold">Order #{order.id.slice(0, 8)}</h1>
          <Badge className={getOrderStatusColor(order.status)}>
            {getOrderStatusLabel(order.status)}
          </Badge>
        </div>
        <p className="text-muted-foreground">Placed on {formatDate(order.created_at)}</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Status Tracker */}
          {order.status !== 'cancelled' && (
            <Card>
              <CardHeader>
                <CardTitle>Order Status</CardTitle>
              </CardHeader>
              <CardContent>
                <Progress value={getStatusProgress()} className="mb-8 h-2" />

                <div className="flex justify-between relative">
                  {statusSteps.map((step, index) => {
                    const isCompleted = index <= currentStepIndex;
                    const isCurrent = index === currentStepIndex;

                    return (
                      <div
                        key={step.status}
                        className="flex flex-col items-center relative z-10"
                      >
                        <motion.div
                          initial={false}
                          animate={{
                            scale: isCurrent ? 1.1 : 1,
                            backgroundColor: isCompleted
                              ? 'rgb(249 115 22)'
                              : 'rgb(229 231 235)',
                          }}
                          className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 ${
                            isCurrent ? 'ring-4 ring-orange-200' : ''
                          }`}
                        >
                          <step.icon
                            className={`h-6 w-6 ${
                              isCompleted ? 'text-white' : 'text-gray-400'
                            }`}
                          />
                        </motion.div>
                        <span
                          className={`text-xs font-medium text-center ${
                            isCompleted ? 'text-orange-500' : 'text-muted-foreground'
                          }`}
                        >
                          {step.label}
                        </span>
                        {isCurrent && (
                          <motion.span
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="absolute -bottom-6 text-xs text-orange-500"
                          >
                            Current
                          </motion.span>
                        )}
                      </div>
                    );
                  })}
                </div>

                {order.estimated_delivery && order.status !== 'delivered' && (
                  <div className="mt-8 text-center">
                    <p className="text-sm text-muted-foreground">Estimated Delivery</p>
                    <p className="text-lg font-semibold">
                      {formatDate(order.estimated_delivery)}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Cancelled Status */}
          {order.status === 'cancelled' && (
            <Card className="border-red-200 bg-red-50 dark:bg-red-950/20">
              <CardContent className="p-6 text-center">
                <XCircle className="h-12 w-12 mx-auto text-red-500 mb-4" />
                <h3 className="text-lg font-semibold text-red-700 dark:text-red-400 mb-2">
                  Order Cancelled
                </h3>
                <p className="text-red-600/80 dark:text-red-300/80">
                  This order has been cancelled. If you have any questions, please contact us.
                </p>
              </CardContent>
            </Card>
          )}

          {/* Order Items */}
          <Card>
            <CardHeader>
              <CardTitle>Order Items</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <AnimatePresence>
                  {orderItems.map((item, index) => (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex gap-4"
                    >
                      <div className="relative h-16 w-16 flex-shrink-0 rounded-lg overflow-hidden bg-muted">
                        <div className="flex h-full w-full items-center justify-center">
                          <ShoppingBag className="h-6 w-6 text-muted-foreground" />
                        </div>
                      </div>
                      <div className="flex-1">
                        <div className="flex justify-between">
                          <h4 className="font-medium">{item.name}</h4>
                          <span className="font-medium">{formatPrice(item.total_price)}</span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Qty: {item.quantity} x {formatPrice(item.unit_price)}
                        </p>
                        {item.options && item.options.length > 0 && (
                          <p className="text-xs text-muted-foreground">
                            {item.options.map((o) => o.valueName).join(', ')}
                          </p>
                        )}
                        {item.special_instructions && (
                          <p className="text-xs text-muted-foreground italic mt-1">
                            &quot;{item.special_instructions}&quot;
                          </p>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Order Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Tax</span>
                <span>{formatPrice(order.tax)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Delivery</span>
                <span className={order.delivery_fee === 0 ? 'text-green-600' : ''}>
                  {order.delivery_fee === 0 ? 'FREE' : formatPrice(order.delivery_fee)}
                </span>
              </div>
              <Separator />
              <div className="flex justify-between font-semibold">
                <span>Total</span>
                <span>{formatPrice(order.total)}</span>
              </div>
            </CardContent>
          </Card>

          {/* Delivery Info */}
          <Card>
            <CardHeader>
              <CardTitle>Delivery Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div>
                  <p className="font-medium">{order.customer_name}</p>
                  <p className="text-sm text-muted-foreground">{order.delivery_address}</p>
                  <p className="text-sm text-muted-foreground">
                    {order.delivery_city}, {order.delivery_zip}
                  </p>
                </div>
              </div>
              {order.delivery_instructions && (
                <div className="flex items-start gap-3">
                  <Clock className="h-5 w-5 text-muted-foreground mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Instructions</p>
                    <p className="text-sm text-muted-foreground">
                      {order.delivery_instructions}
                    </p>
                  </div>
                </div>
              )}
              <Separator />
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm">{order.customer_email}</span>
                </div>
                {order.customer_phone && (
                  <div className="flex items-center gap-3">
                    <Phone className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">{order.customer_phone}</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex flex-col gap-2">
            <Button asChild variant="outline">
              <Link href="/menu">Order Again</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
