import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { cartApi, orderApi, productApi } from '@/api';
import type { Cart, Product } from '@/types';

import ImagePlaceholder from '@/components/ui/ImagePlaceholder';
import Footer from '@/components/layout/Footer';

interface EnrichedItem {
  id: string;
  productId: string;
  quantity: number;
  product: Product | null;
}

const inputCls =
  'w-full bg-transparent border-b border-[#1f1b18]/20 py-2 text-sm placeholder:text-[#1f1b18]/30 focus:outline-none focus:border-[#b45f3c] transition-colors';
const labelCls =
  'block text-[10px] uppercase tracking-[0.25em] text-[#1f1b18]/50 mb-2';

export default function CartPage() {
  const navigate = useNavigate();

  const [items, setItems] = useState<EnrichedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [shippingAddress, setShippingAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [note, setNote] = useState('');

  const syncCart = useCallback(async (cart: Cart) => {
    const products = await Promise.all(
      cart.items.map((item) => productApi.getById(item.productId))
    );
    setItems(
      cart.items.map((item, idx) => ({
        id: item.id,
        productId: item.productId,
        quantity: item.quantity,
        product: products[idx] ?? null,
      }))
    );
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const cart = await cartApi.get();
        if (!cancelled) await syncCart(cart);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [syncCart]);

  const handleQty = async (item: EnrichedItem, nextQty: number) => {
    if (nextQty < 1) return;
    setBusyId(item.id);
    setError(null);
    try {
      const updated = await cartApi.updateItem(item.id, { quantity: nextQty });
      await syncCart(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không cập nhật được số lượng.');
    } finally {
      setBusyId(null);
    }
  };

  const handleRemove = async (itemId: string) => {
    setBusyId(itemId);
    setError(null);
    try {
      const updated = await cartApi.deleteItem(itemId);
      await syncCart(updated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không xóa được sản phẩm.');
    } finally {
      setBusyId(null);
    }
  };

  const handleClear = async () => {
    setError(null);
    try {
      await cartApi.clear();
      setItems([]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không làm trống được giỏ hàng.');
    }
  };

  const totalAmount = items.reduce(
    (sum, item) => sum + (item.product?.price ?? 0) * item.quantity,
    0
  );

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!shippingAddress.trim()) {
      setError('Vui lòng nhập địa chỉ giao hàng.');
      return;
    }

    setSubmitting(true);
    try {
      await orderApi.create({
        shippingAddress: shippingAddress.trim(),
        paymentMethod,
        note: note.trim() || undefined,
      });
      navigate('/orders', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Đặt hàng thất bại.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="bg-[#f6f1ea] text-[#1f1b18] min-h-screen">
      <section className="max-w-6xl mx-auto px-6 pt-24 md:pt-32 pb-8">
        <p className="text-[11px] uppercase tracking-[0.3em] text-[#b45f3c] mb-4">
          Mua sắm trực tiếp
        </p>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="font-serif text-[clamp(2.4rem,5vw,4rem)] leading-[0.95] tracking-tight">
            Giỏ <em className="italic text-[#b45f3c]">hàng</em>.
          </h1>
          <Link
            to="/orders"
            className="text-[11px] uppercase tracking-[0.2em] text-[#1f1b18]/60 hover:text-[#b45f3c] transition-colors"
          >
            Xem đơn hàng của tôi →
          </Link>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 py-8 pb-24">
        {error && (
          <div className="mb-6 border border-red-600/30 bg-red-600/5 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-28 border border-[#1f1b18]/10 bg-[#1f1b18]/[0.03] animate-pulse"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="border border-[#1f1b18]/10 p-12 text-center">
            <p className="font-serif text-2xl mb-3">Giỏ hàng đang trống.</p>
            <p className="text-sm text-[#1f1b18]/50 mb-6">
              Khám phá bộ sưu tập gốm Bát Tràng để thêm sản phẩm yêu thích.
            </p>
            <Link
              to="/products"
              className="inline-block bg-[#1f1b18] text-[#f6f1ea] rounded-full px-6 py-2.5 text-[11px] uppercase tracking-widest hover:bg-[#b45f3c] transition-colors"
            >
              Xem sản phẩm →
            </Link>
          </div>
        ) : (
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-[#1f1b18]/10">
                <span className="text-[11px] uppercase tracking-widest text-[#1f1b18]/50">
                  {items.length} sản phẩm
                </span>
                <button
                  type="button"
                  onClick={handleClear}
                  className="text-[10px] uppercase tracking-widest text-red-700 hover:underline"
                >
                  Xoá tất cả
                </button>
              </div>

              {items.map((item) => {
                const product = item.product;
                const img = product?.images?.[0] ?? null;
                const maxStock = product?.stock ?? 99;
                const busy = busyId === item.id;

                return (
                  <div
                    key={item.id}
                    className="flex gap-4 border border-[#1f1b18]/10 p-4 items-center"
                  >
                    <Link to={`/products/${item.productId}`} className="w-20 h-20 shrink-0 overflow-hidden">
                      {img ? (
                        <img
                          src={img}
                          alt={product?.name ?? ''}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ImagePlaceholder
                          label={product?.name ?? 'SP'}
                          aspect="aspect-square"
                          tone="sand"
                        />
                      )}
                    </Link>

                    <div className="flex-1 min-w-0">
                      <Link
                        to={`/products/${item.productId}`}
                        className="font-serif text-lg hover:text-[#b45f3c] transition-colors line-clamp-1"
                      >
                        {product?.name ?? `Sản phẩm #${item.productId.slice(0, 8)}`}
                      </Link>
                      <p className="text-sm text-[#1f1b18]/65 tabular-nums mt-0.5">
                        {(product?.price ?? 0).toLocaleString('vi-VN')} ₫
                      </p>

                      <div className="mt-3 flex items-center gap-4">
                        <div className="inline-flex items-center border border-[#1f1b18]/15 rounded-full">
                          <button
                            type="button"
                            disabled={busy || item.quantity <= 1}
                            onClick={() => handleQty(item, item.quantity - 1)}
                            className="w-7 h-7 text-sm disabled:opacity-30"
                          >
                            −
                          </button>
                          <span className="w-8 text-center text-xs tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={busy || item.quantity >= maxStock}
                            onClick={() => handleQty(item, item.quantity + 1)}
                            className="w-7 h-7 text-sm disabled:opacity-30"
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleRemove(item.id)}
                          className="text-[10px] uppercase tracking-widest text-red-700 hover:underline disabled:opacity-40"
                        >
                          Xoá
                        </button>
                      </div>
                    </div>

                    <div className="text-right shrink-0 font-serif text-lg tabular-nums">
                      {((product?.price ?? 0) * item.quantity).toLocaleString('vi-VN')} ₫
                    </div>
                  </div>
                );
              })}
            </div>

            <form
              onSubmit={handleCheckout}
              className="lg:col-span-5 border border-[#1f1b18]/15 p-6 self-start space-y-5"
            >
              <p className="font-serif text-2xl">Thông tin đặt hàng</p>

              <div className="flex items-baseline justify-between py-3 border-y border-[#1f1b18]/10">
                <span className="text-xs uppercase tracking-widest text-[#1f1b18]/50">
                  Tạm tính
                </span>
                <span className="font-serif text-2xl tabular-nums text-[#b45f3c]">
                  {totalAmount.toLocaleString('vi-VN')} ₫
                </span>
              </div>

              <div>
                <label className={labelCls}>Địa chỉ giao hàng *</label>
                <input
                  type="text"
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="Số nhà, đường, quận/huyện, tỉnh/thành phố"
                  className={inputCls}
                  disabled={submitting}
                />
              </div>

              <div>
                <label className={labelCls}>Phương thức thanh toán</label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className={`${inputCls} cursor-pointer`}
                  disabled={submitting}
                >
                  <option value="COD">Thanh toán khi nhận hàng (COD)</option>
                  <option value="BANK_TRANSFER">Chuyển khoản ngân hàng</option>
                </select>
              </div>

              <div>
                <label className={labelCls}>Ghi chú</label>
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Yêu cầu đóng gói quà tặng, giờ nhận hàng…"
                  className={inputCls}
                  disabled={submitting}
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#1f1b18] text-[#f6f1ea] rounded-full py-3 text-[11px] uppercase tracking-widest hover:bg-[#b45f3c] disabled:opacity-50 transition-colors"
              >
                {submitting ? 'Đang tạo đơn…' : 'Đặt hàng ngay →'}
              </button>
            </form>
          </div>
        )}
      </section>

      <Footer />
    </main>
  );
}
