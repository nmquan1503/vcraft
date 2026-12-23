import { useCallback, useEffect, useState } from 'react';
import { adminApi } from '@/api';
import type { ArtisanProfile } from '@/types';

import AdminNav from './sections/AdminNav';
import ArtisanReviewCard from './sections/ArtisanReviewCard';
import Footer from '@/components/layout/Footer';

export default function AdminArtisans() {
  const [artisans, setArtisans] = useState<ArtisanProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  const loadPending = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.listPendingArtisans({ page: 1, limit: 50 });
      setArtisans(res.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Không thể tải danh sách hồ sơ.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPending();
  }, [loadPending]);

  const handleApprove = async (id: string) => {
    setProcessingId(id);
    setError(null);
    try {
      await adminApi.approveArtisan(id);
      setArtisans((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không duyệt được hồ sơ.');
    } finally {
      setProcessingId(null);
    }
  };

  const handleRejectConfirm = async () => {
    if (!rejectingId) return;
    setProcessingId(rejectingId);
    setError(null);
    try {
      await adminApi.rejectArtisan(rejectingId, rejectReason.trim() || undefined);
      setArtisans((prev) => prev.filter((a) => a.id !== rejectingId));
      setRejectingId(null);
      setRejectReason('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không từ chối được hồ sơ.');
    } finally {
      setProcessingId(null);
    }
  };

  return (
    <main className="bg-[#f6f1ea] text-[#1f1b18] min-h-screen">
      <section className="max-w-6xl mx-auto px-6 pt-24 md:pt-32 pb-8">
        <p className="text-[11px] uppercase tracking-[0.3em] text-[#b45f3c] mb-4">
          Ban quản lý làng nghề
        </p>
        <h1 className="font-serif text-[clamp(2.2rem,4.5vw,3.5rem)] leading-[0.95] tracking-tight">
          Kiểm duyệt <em className="italic text-[#b45f3c]">xưởng gốm</em>.
        </h1>
        <p className="mt-4 text-sm text-[#1f1b18]/50 max-w-lg">
          Xem xét hồ sơ nghệ nhân đăng ký mới để kích hoạt quyền đăng bán sản phẩm
          và tham gia báo giá sỉ.
        </p>
      </section>

      <AdminNav />

      <section className="max-w-6xl mx-auto px-6 py-12 pb-24">
        {error && (
          <div className="mb-6 border border-red-600/30 bg-red-600/5 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {rejectingId && (
          <div className="mb-8 border border-[#1f1b18]/15 bg-white/40 p-6">
            <p className="text-[10px] uppercase tracking-[0.25em] text-[#b45f3c] mb-2">
              Lý do từ chối hồ sơ
            </p>
            <textarea
              rows={2}
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="Nhập lý do để nghệ nhân biết và bổ sung hồ sơ (tuỳ chọn)…"
              className="w-full bg-transparent border-b border-[#1f1b18]/20 py-2 text-sm focus:outline-none focus:border-[#b45f3c]"
            />
            <div className="mt-4 flex gap-3">
              <button
                type="button"
                onClick={handleRejectConfirm}
                disabled={processingId === rejectingId}
                className="bg-red-700 text-white rounded-full px-5 py-2 text-[10px] uppercase tracking-widest hover:bg-red-800 disabled:opacity-50"
              >
                Xác nhận từ chối
              </button>
              <button
                type="button"
                onClick={() => {
                  setRejectingId(null);
                  setRejectReason('');
                }}
                className="border border-[#1f1b18]/20 rounded-full px-5 py-2 text-[10px] uppercase tracking-widest hover:border-[#1f1b18]"
              >
                Huỷ
              </button>
            </div>
          </div>
        )}

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((i) => (
              <div
                key={i}
                className="h-44 border border-[#1f1b18]/10 bg-[#1f1b18]/[0.03] animate-pulse"
              />
            ))}
          </div>
        ) : artisans.length === 0 ? (
          <div className="border border-[#1f1b18]/10 p-12 text-center">
            <p className="font-serif text-2xl mb-2">Không có hồ sơ chờ duyệt.</p>
            <p className="text-sm text-[#1f1b18]/50">
              Tất cả hồ sơ đăng ký nghệ nhân hiện đã được xử lý.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {artisans.map((artisan) => (
              <ArtisanReviewCard
                key={artisan.id}
                artisan={artisan}
                onApprove={handleApprove}
                onReject={(id) => {
                  setRejectingId(id);
                  setRejectReason('');
                }}
                processing={processingId === artisan.id}
              />
            ))}
          </div>
        )}
      </section>

      <Footer />
    </main>
  );
}
