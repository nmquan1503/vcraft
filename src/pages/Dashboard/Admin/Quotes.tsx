import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminApi } from '@/api';
import type { QuoteRequest, QuoteStatus } from '@/types';

import AdminNav from './sections/AdminNav';
import QuoteStatusBadge from '@/pages/Quote/sections/QuoteStatusBadge';
import Footer from '@/components/layout/Footer';

const STATUS_OPTIONS: Array<{ value: QuoteStatus | 'ALL'; label: string }> = [
  { value: 'ALL', label: 'Tất cả trạng thái' },
  { value: 'DRAFT', label: 'Bản nháp' },
  { value: 'SENT', label: 'Đã gửi xưởng' },
  { value: 'BIDDING', label: 'Đang chào giá' },
  { value: 'ACCEPTED', label: 'Đã chấp thuận' },
  { value: 'IN_PRODUCTION', label: 'Đang sản xuất' },
  { value: 'DELIVERED', label: 'Đã giao hàng' },
  { value: 'CLOSED', label: 'Hoàn tất' },
];

export default function AdminQuotes() {
  const [quotes, setQuotes] = useState<QuoteRequest[]>([]);
  const [status, setStatus] = useState<QuoteStatus | 'ALL'>('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadQuotes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminApi.listAllQuotes({
        page: 1,
        limit: 50,
        status: status === 'ALL' ? undefined : status,
      });
      setQuotes(res.data);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Không tải được danh sách báo giá.'
      );
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => {
    loadQuotes();
  }, [loadQuotes]);

  return (
    <main className="bg-[#f6f1ea] text-[#1f1b18] min-h-screen">
      <section className="max-w-6xl mx-auto px-6 pt-24 md:pt-32 pb-8">
        <p className="text-[11px] uppercase tracking-[0.3em] text-[#b45f3c] mb-4">
          Ban quản lý làng nghề
        </p>
        <h1 className="font-serif text-[clamp(2.2rem,4.5vw,3.5rem)] leading-[0.95] tracking-tight">
          Điều phối <em className="italic text-[#b45f3c]">báo giá sỉ</em>.
        </h1>
      </section>

      <AdminNav />

      <section className="max-w-6xl mx-auto px-6 py-10 pb-24 space-y-6">
        <div className="flex items-center justify-between gap-4 border-b border-[#1f1b18]/10 pb-4">
          <span className="text-[11px] uppercase tracking-widest text-[#1f1b18]/45">
            {quotes.length} yêu cầu báo giá
          </span>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as QuoteStatus | 'ALL')}
            className="bg-transparent border-b border-[#1f1b18]/20 py-1.5 text-xs uppercase tracking-widest focus:outline-none focus:border-[#b45f3c]"
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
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
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-24 border border-[#1f1b18]/10 bg-[#1f1b18]/[0.03] animate-pulse"
              />
            ))}
          </div>
        ) : quotes.length === 0 ? (
          <div className="border border-[#1f1b18]/10 p-10 text-center text-sm text-[#1f1b18]/50">
            Chưa có yêu cầu báo giá nào ở trạng thái này.
          </div>
        ) : (
          <div className="space-y-4">
            {quotes.map((q) => (
              <Link
                key={q.id}
                to={`/quote/${q.id}`}
                className="block border border-[#1f1b18]/10 p-5 hover:border-[#b45f3c] transition-colors"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-serif text-xl">{q.title}</h3>
                    <p className="text-xs text-[#1f1b18]/55 mt-1">
                      Số lượng: {q.quantity} {q.unit} · Hạn chót:{' '}
                      {new Date(q.deadline).toLocaleDateString('vi-VN')}
                    </p>
                  </div>
                  <QuoteStatusBadge status={q.status} />
                </div>
                <p className="mt-2 text-sm text-[#1f1b18]/65 line-clamp-2">
                  {q.description}
                </p>
              </Link>
            ))}
          </div>
        )}
      </section>

      <Footer />
    </main>
  );
}
