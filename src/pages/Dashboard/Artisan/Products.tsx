import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { artisanApi, productApi } from '@/api';
import type { ArtisanProfile, Product } from '@/types';

import DashboardNav from './sections/DashboardNav';
import ImagePlaceholder from '@/components/ui/ImagePlaceholder';
import Footer from '@/components/layout/Footer';

const inputCls =
  'w-full bg-transparent border-b border-[#1f1b18]/20 py-1.5 text-sm focus:outline-none focus:border-[#b45f3c]';
const labelCls =
  'block text-[10px] uppercase tracking-[0.22em] text-[#1f1b18]/45 mb-1';

export default function ArtisanMyProducts() {
  const [artisan, setArtisan] = useState<ArtisanProfile | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '',
    description: '',
    price: 0,
    stock: 0,
  });
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const art = await artisanApi.getMe();
      setArtisan(art);
      if (art) {
        const prodRes = await productApi.list({ artisanId: art.id, limit: 100 });
        setProducts(prodRes.data);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không tải được sản phẩm.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const startEdit = (p: Product) => {
    setEditingId(p.id);
    setForm({
      name: p.name,
      description: p.description ?? '',
      price: p.price,
      stock: p.stock,
    });
  };

  const handleSave = async (id: string) => {
    setSaving(true);
    setError(null);
    try {
      const updated = await productApi.update(id, {
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        stock: Number(form.stock),
      });
      setProducts((prev) => prev.map((p) => (p.id === id ? updated : p)));
      setEditingId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không cập nhật được sản phẩm.');
    } finally {
      setSaving(false);
    }
  };

  const handleUploadMore = async (id: string, files: FileList | null) => {
    if (!files || files.length === 0) return;
    setSaving(true);
    setError(null);
    try {
      const urls = await productApi.uploadImages(id, Array.from(files));
      setProducts((prev) =>
        prev.map((p) =>
          p.id === id ? { ...p, images: [...(p.images ?? []), ...urls] } : p
        )
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không upload được ảnh.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);
    try {
      await productApi.delete(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không xoá được sản phẩm.');
    }
  };

  return (
    <main className="bg-[#f6f1ea] text-[#1f1b18] min-h-screen">
      <section className="max-w-6xl mx-auto px-6 pt-24 md:pt-32 pb-8">
        <p className="text-[11px] uppercase tracking-[0.3em] text-[#b45f3c] mb-4">
          Xưởng của bạn
        </p>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h1 className="font-serif text-[clamp(2.2rem,4.5vw,3.5rem)] leading-[0.95] tracking-tight">
            Sản phẩm <em className="italic text-[#b45f3c]">của tôi</em>.
          </h1>
          <Link
            to="/dashboard/artisan/products/new"
            className="bg-[#1f1b18] text-[#f6f1ea] rounded-full px-5 py-2 text-[10px] uppercase tracking-widest hover:bg-[#b45f3c] transition-colors"
          >
            + Đăng sản phẩm mới
          </Link>
        </div>
      </section>

      <DashboardNav />

      <section className="max-w-6xl mx-auto px-6 py-10 pb-24 space-y-5">
        {artisan && artisan.status !== 'APPROVED' && (
          <div className="border border-amber-700/30 bg-amber-600/10 px-4 py-3 text-sm text-amber-900">
            Hồ sơ xưởng đang ở trạng thái <strong>{artisan.status}</strong>. Bạn
            cần được Ban quản lý phê duyệt trước khi đăng bán hoặc chỉnh sửa sản phẩm.
          </div>
        )}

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
                className="h-32 border border-[#1f1b18]/10 bg-[#1f1b18]/[0.03] animate-pulse"
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="border border-[#1f1b18]/10 p-12 text-center">
            <p className="font-serif text-2xl mb-2">Chưa có sản phẩm nào.</p>
            <p className="text-sm text-[#1f1b18]/50 mb-5">
              Đăng sản phẩm đầu tiên gắn kèm lô sản xuất để khách quét QR truy xuất nguồn gốc.
            </p>
            <Link
              to="/dashboard/artisan/products/new"
              className="inline-block border border-[#1f1b18]/20 rounded-full px-5 py-2 text-[10px] uppercase tracking-widest hover:border-[#b45f3c] hover:text-[#b45f3c]"
            >
              Đăng sản phẩm →
            </Link>
          </div>
        ) : (
          products.map((p) => {
            const editing = editingId === p.id;
            const img = p.images?.[0] ?? null;

            return (
              <div key={p.id} className="border border-[#1f1b18]/15 p-5">
                {!editing ? (
                  <div className="flex flex-col sm:flex-row gap-5 items-start">
                    <div className="w-24 h-24 shrink-0 overflow-hidden">
                      {img ? (
                        <img
                          src={img}
                          alt={p.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ImagePlaceholder label={p.name} aspect="aspect-square" tone="sand" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <Link
                        to={`/products/${p.id}`}
                        className="font-serif text-2xl hover:text-[#b45f3c] transition-colors"
                      >
                        {p.name}
                      </Link>
                      <p className="text-sm text-[#1f1b18]/65 mt-1">
                        {p.price.toLocaleString('vi-VN')} ₫ · Tồn kho: {p.stock}
                        {p.batchId ? ' · Đã gắn lô QR' : ''}
                      </p>
                      {p.description && (
                        <p className="text-xs text-[#1f1b18]/55 mt-1 line-clamp-2">
                          {p.description}
                        </p>
                      )}

                      <div className="mt-4 flex flex-wrap items-center gap-4 text-[10px] uppercase tracking-widest">
                        <button
                          type="button"
                          onClick={() => startEdit(p)}
                          className="text-[#1f1b18]/75 hover:text-[#b45f3c]"
                        >
                          Sửa
                        </button>
                        <label className="text-[#1f1b18]/75 hover:text-[#b45f3c] cursor-pointer">
                          + Thêm ảnh
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            className="hidden"
                            onChange={(e) => handleUploadMore(p.id, e.target.files)}
                          />
                        </label>
                        {p.batchId && (
                          <Link
                            to={`/trace/${p.batchId}`}
                            className="text-[#b45f3c] hover:underline"
                          >
                            Xem trang QR
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDelete(p.id)}
                          className="text-red-700 hover:underline"
                        >
                          Xoá
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className={labelCls}>Tên sản phẩm</label>
                        <input
                          type="text"
                          value={form.name}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                          className={inputCls}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className={labelCls}>Giá (VNĐ)</label>
                          <input
                            type="number"
                            min={1}
                            value={form.price}
                            onChange={(e) =>
                              setForm({ ...form, price: Number(e.target.value) })
                            }
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Tồn kho</label>
                          <input
                            type="number"
                            min={0}
                            value={form.stock}
                            onChange={(e) =>
                              setForm({ ...form, stock: Number(e.target.value) })
                            }
                            className={inputCls}
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className={labelCls}>Mô tả</label>
                      <textarea
                        rows={2}
                        value={form.description}
                        onChange={(e) =>
                          setForm({ ...form, description: e.target.value })
                        }
                        className={inputCls}
                      />
                    </div>

                    <div className="flex gap-3">
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => handleSave(p.id)}
                        className="bg-[#1f1b18] text-[#f6f1ea] rounded-full px-5 py-1.5 text-[10px] uppercase tracking-widest hover:bg-[#b45f3c] disabled:opacity-50"
                      >
                        {saving ? 'Đang lưu…' : 'Lưu thay đổi'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="border border-[#1f1b18]/20 rounded-full px-5 py-1.5 text-[10px] uppercase tracking-widest"
                      >
                        Huỷ
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </section>

      <Footer />
    </main>
  );
}
