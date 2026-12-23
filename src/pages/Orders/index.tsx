import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { artisanApi, orderApi } from '@/api';
import { useAuth } from '@/context/AuthContext';
import type { Order, OrderStatus } from '@/types';

import Footer from '@/components/layout/Footer';

const STATUS_LABEL: Record<OrderStatus, string> = {
  PENDING: 'Chờ xác nhận',
  CONFIRMED: 'Đã xác nhận',
  SHIPPING: 'Đang giao',
  DELIVERED: 'Đã giao',
  CANCELLED: 'Đã huỷ',
};

const NEXT_STATUS: Partial<Record<OrderStatus, { next: OrderStatus; label: string }>> = {
  PENDING: { next: 'CONFIRMED', label: 'Xác nhận đơn' },
  CONFIRMED: { next: 'SHIPPING', label: 'Giao vận chuyển' },
  SHIPPING: { next: 'DELIVERED', label: 'Hoàn tất giao hàng' },
};

export default function OrdersPage() {
  const { user } = useAuth();
  const isArtisan = user?.role === 'ARTISAN';

  const [tab, setTab] = useState<'buyer' | 'artisan'>(
    isArtisan ? 'artisan' : 'buyer'
  );
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'ALL'>('ALL');
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    setError(null);
    const statusParam = statusFilter === 'ALL' ? undefined : statusFilter;
    try {
      const res =
        tab === 'artisan' && isArtisan
          ? await artisanApi.listMyOrders({ page: 1, limit: 50, status: statusParam })
          : await orderApi.listMine({ page: 1, limit: 50, status: statusParam });
      setOrders(res.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không tải được đơn hàng.');
    } finally {
      setLoading(false);
    }
  }, [tab, isArtisan, statusFilter]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  const handleCancel = async (orderId: string) => {
    setBusyId(orderId);
    setError(null);
    try {
      const updated = await orderApi.cancel(orderId, {
        reason: 'Người mua huỷ đơn',
      });
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không huỷ được đơn hàng.');
    } finally {
      setBusyId(null);
    }
  };

  const handleUpdateStatus = async (orderId: string, status: OrderStatus) => {
    setBusyId(orderId);
    setError(null);
    try {
      const updated = await orderApi.updateStatus(orderId, { status });
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated : o)));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Không cập nhật được trạng thái.'
      );
    } finally {
      setBusyId(null);
    }
  };

  return (
    <main className="bg-[#f6f1ea] text-[#1f1b18] min-h-screen">
      <section className="max-w-6xl mx-auto px-6 pt-24 md:pt-32 pb-8">
        <p className="text-[11px] uppercase tracking-[0.3em] text-[#b45f3c] mb-4">
          Theo dõi giao dịch
        </p>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="font-serif text-[clamp(2.4rem,5vw,4rem)] leading-[0.95] tracking-tight">
            Đơn <em className="italic text-[#b45f3c]">hàng</em>.
          </h1>
          <Link
            to="/cart"
            className="text-[11px] uppercase tracking-[0.2em] text-[#1f1b18]/60 hover:text-[#b45f3c] transition-colors"
          >
            ← Quay lại giỏ hàng
          </Link>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 pb-24 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#1f1b18]/10 pb-4">
          {isArtisan ? (
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setTab('artisan')}
                className={`px-4 py-2 rounded-full text-[10px] uppercase tracking-widest transition-colors ${
                  tab === 'artisan'
                    ? 'bg-[#1f1b18] text-[#f6f1ea]'
                    : 'border border-[#1f1b18]/15 text-[#1f1b18]/60 hover:border-[#b45f3c]'
                }`}
              >
                Đơn khách đặt xưởng
              </button>
              <button
                type="button"
                onClick={() => setTab('buyer')}
                className={`px-4 py-2 rounded-full text-[10px] uppercase tracking-widest transition-colors ${
                  tab === 'buyer'
                    ? 'bg-[#1f1b18] text-[#f6f1ea]'
                    : 'border border-[#1f1b18]/15 text-[#1f1b18]/60 hover:border-[#b45f3c]'
                }`}
              >
                Đơn tôi đã mua
              </button>
            </div>
          ) : (
            <span className="text-[11px] uppercase tracking-widest text-[#1f1b18]/45">
              Lịch sử đơn hàng
            </span>
          )}

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as OrderStatus | 'ALL')}
            className="bg-transparent border-b border-[#1f1b18]/20 py-1.5 text-xs uppercase tracking-widest focus:outline-none focus:border-[#b45f3c]"
          >
            <option value="ALL">Tất cả trạng thái</option>
            {(Object.keys(STATUS_LABEL) as OrderStatus[]).map((st) => (
              <option key={st} value={st}>
                {STATUS_LABEL[st]}
              </option>
            ))}
          </select>
        </div>

        {error && (
          <div className="border border-red-600/30 bg-red-600/5 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-36 border border-[#1f1b18]/10 bg-[#1f1b18]/[0.03] animate-pulse"
              />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="border border-[#1f1b18]/10 p-12 text-center">
            <p className="font-serif text-2xl mb-2">Chưa có đơn hàng nào.</p>
            <p className="text-sm text-[#1f1b18]/50">
              Các đơn hàng phát sinh sẽ xuất hiện tại đây.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => {
              const nextStep = NEXT_STATUS[order.status];
              const busy = busyId === order.id;

              return (
                <div
                  key={order.id}
                  className="border border-[#1f1b18]/15 p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#1f1b18]/10 pb-3">
                    <div>
                      <p className="text-[10px] font-mono uppercase tracking-widest text-[#1f1b18]/45">
                        Đơn #{order.id.slice(0, 8)} ·{' '}
                        {new Date(order.createdAt).toLocaleString('vi-VN')}
                      </p>
                      <p className="text-sm text-[#1f1b18]/75 mt-1">
                        Giao tới: {order.shippingAddress} ({order.paymentMethod})
                      </p>
                      {order.note && (
                        <p className="text-xs text-[#1f1b18]/50 mt-0.5">
                          Ghi chú: {order.note}
                        </p>
                      )}
                    </div>

                    <div className="text-right">
                      <span className="inline-block px-3 py-1 rounded-full text-[10px] uppercase tracking-widest bg-[#b45f3c]/10 text-[#b45f3c]">
                        {STATUS_LABEL[order.status] ?? order.status}
                      </span>
                      <p className="font-serif text-xl tabular-nums mt-2">
                        {order.totalAmount.toLocaleString('vi-VN')} ₫
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {order.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex justify-between text-sm text-[#1f1b18]/80"
                      >
                        <Link
                          to={`/products/${item.productId}`}
                          className="hover:text-[#b45f3c] transition-colors"
                        >
                          {item.productName} × {item.quantity}
                        </Link>
                        <span className="tabular-nums">
                          {(item.price * item.quantity).toLocaleString('vi-VN')} ₫
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-3 pt-2">
                    {tab === 'buyer' && order.status === 'PENDING' && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleCancel(order.id)}
                        className="border border-red-700/40 text-red-700 rounded-full px-4 py-1.5 text-[10px] uppercase tracking-widest hover:bg-red-700 hover:text-white disabled:opacity-40 transition-colors"
                      >
                        Huỷ đơn
                      </button>
                    )}

                    {tab === 'artisan' && isArtisan && nextStep && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => handleUpdateStatus(order.id, nextStep.next)}
                        className="bg-[#1f1b18] text-[#f6f1ea] rounded-full px-5 py-1.5 text-[10px] uppercase tracking-widest hover:bg-[#b45f3c] disabled:opacity-40 transition-colors"
                      >
                        {busy ? 'Đang cập nhật…' : nextStep.label}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <Footer />
    </main>
  );
}
